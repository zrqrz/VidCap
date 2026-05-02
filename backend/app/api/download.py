from typing import Any, Dict, Optional, Tuple
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.api.info import cache
from app.core.config import settings
from app.services import ytdlp_client
from app.services.streamer import (
    head_content_length,
    stream_merged,
    stream_single_url,
)

router = APIRouter()
limiter = Limiter(key_func=get_remote_address)


def _find_format(info: Dict[str, Any], format_id: str) -> Optional[Dict[str, Any]]:
    for f in info.get("formats") or []:
        if f.get("format_id") == format_id:
            return f
    return None


def _resolve(info: Dict[str, Any], format_id: str) -> Tuple[Dict[str, Any], Optional[Dict[str, Any]]]:
    """Return (video_format, audio_format_or_None) for a possibly merged id."""
    if "+" in format_id:
        vid_id, aud_id = format_id.split("+", 1)
        vid = _find_format(info, vid_id)
        aud = _find_format(info, aud_id)
        if not vid or not aud:
            raise HTTPException(status_code=404, detail="Selected format is no longer available")
        return vid, aud
    fmt = _find_format(info, format_id)
    if not fmt:
        raise HTTPException(status_code=404, detail="Selected format is no longer available")
    return fmt, None


@router.get("/proxy")
@limiter.limit(settings.proxy_rate_limit)
async def proxy(request: Request, id: str, format_id: str) -> StreamingResponse:
    entry = cache.get(id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Session expired, please re-resolve the URL")

    info = entry["info"]
    title = entry["title"]
    vid_fmt, aud_fmt = _resolve(info, format_id)

    if aud_fmt is not None:
        ext = "mp4"
        vh = vid_fmt.get("http_headers") or {}
        ah = aud_fmt.get("http_headers") or {}
        media_iter = stream_merged(vid_fmt["url"], aud_fmt["url"], vh, ah)
        content_length = None
    else:
        ext = vid_fmt.get("ext") or "mp4"
        headers = vid_fmt.get("http_headers") or {}
        media_iter = stream_single_url(vid_fmt["url"], headers)
        content_length = (
            vid_fmt.get("filesize")
            or vid_fmt.get("filesize_approx")
            or await head_content_length(vid_fmt["url"], headers)
        )
        if content_length and content_length > settings.proxy_max_bytes:
            raise HTTPException(status_code=413, detail="File exceeds proxy size limit")

    response_headers = {
        "Content-Disposition": ytdlp_client.content_disposition_attachment(
            title, ext
        ),
        "Cache-Control": "no-store",
    }
    if content_length:
        response_headers["Content-Length"] = str(content_length)

    return StreamingResponse(
        media_iter,
        media_type="application/octet-stream",
        headers=response_headers,
    )

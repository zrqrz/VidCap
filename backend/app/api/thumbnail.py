from __future__ import annotations

from typing import Optional

import httpx
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import Response

from app.api import info as info_api
from app.core.config import settings
from app.services import ytdlp_client

router = APIRouter()


def _client_headers(info: dict) -> dict:
    """Reuse extractor headers (Referer, User-Agent, etc.) for hotlink-protected CDNs."""
    h = dict(info.get("http_headers") or {})
    page = info.get("webpage_url") or info.get("original_url") or info.get("url")
    if page and "Referer" not in h and "referer" not in h:
        h["Referer"] = page
    return h


@router.get("/thumbnail")
@info_api.limiter.limit(settings.proxy_rate_limit)
async def get_thumbnail(
    request: Request,
    id: str,
    entry_id: Optional[str] = None,
) -> Response:
    """Proxy the video thumbnail through our API so the browser does not need
    to satisfy per-CDN Referer / cookie rules (Bilibili, etc.).
    """
    entry = info_api.cache.get(id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Session expired")

    info = entry["info"]
    if entry_id:
        url = ytdlp_client.playlist_entry_thumbnail(info, entry_id)
    else:
        url = ytdlp_client.best_thumbnail(info)
    if not url:
        raise HTTPException(status_code=404, detail="No thumbnail for this media")

    headers = _client_headers(info)
    try:
        async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as client:
            r = await client.get(url, headers=headers)
            r.raise_for_status()
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Upstream thumbnail failed: {exc}",
        ) from exc

    content_type = r.headers.get("content-type", "").split(";")[0].strip()
    if not content_type.startswith("image/"):
        content_type = "image/jpeg"

    # Allow CDN caching; token is unguessable and TTL is short server-side.
    return Response(
        content=r.content,
        media_type=content_type,
        headers={
            "Cache-Control": "public, max-age=86400",
            "Vary": "Accept",
        },
    )

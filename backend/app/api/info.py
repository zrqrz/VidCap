import asyncio
from typing import Any, Dict, List

from fastapi import APIRouter, Body, HTTPException, Request
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.cache import TTLCache
from app.core.config import settings
from app.schemas import FormatItem, InfoRequest, InfoResponse, PlaylistEntry
from app.services import ytdlp_client
from app.services.direct_check import can_browser_direct_download

router = APIRouter()
limiter = Limiter(key_func=get_remote_address)


# Module-level cache, instantiated once and reused across requests.
cache = TTLCache(
    capacity=settings.cache_capacity,
    ttl_seconds=settings.cache_ttl_seconds,
)


@router.post("/info", response_model=InfoResponse)
@limiter.limit(settings.info_rate_limit)
async def post_info(
    request: Request,
    payload: InfoRequest = Body(...),
) -> InfoResponse:
    url = str(payload.url)

    # Run blocking yt-dlp work in a worker thread so we don't stall the event loop.
    try:
        info: Dict[str, Any] = await asyncio.to_thread(ytdlp_client.extract_info, url)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=f"Unable to extract video: {exc}")

    platform = ytdlp_client.detect_platform(info)
    token = ytdlp_client.make_token(url)

    is_playlist = (info.get("_type") in {"playlist", "multi_video"}) or bool(info.get("entries"))

    formats: List[FormatItem] = []
    entries: List[PlaylistEntry] = []

    if is_playlist:
        entries = [PlaylistEntry(**e) for e in ytdlp_client.shape_playlist_entries(info)]
    else:
        shaped = ytdlp_client.shape_formats(info, platform)
        # Probe direct-link reachability for eligible formats in parallel.
        async def _probe(item: Dict[str, Any]) -> None:
            if not item.get("_eligible_for_direct"):
                item["needs_proxy"] = True
                item["direct_url"] = None
                return
            ok = await can_browser_direct_download(item["_raw_url"], item["_raw_headers"])
            item["needs_proxy"] = not ok
            item["direct_url"] = item["_raw_url"] if ok else None

        await asyncio.gather(*(_probe(item) for item in shaped))

        for item in shaped:
            formats.append(FormatItem(
                format_id=item["format_id"],
                label=item["label"],
                ext=item["ext"],
                kind=item["kind"],
                resolution=item.get("resolution"),
                fps=item.get("fps"),
                filesize=item.get("filesize"),
                needs_proxy=item["needs_proxy"],
                direct_url=item["direct_url"],
            ))

    cache.set(token, {
        "url": url,
        "title": info.get("title") or "video",
        "platform": platform,
        "info": info,
    })

    return InfoResponse(
        id=token,
        title=info.get("title") or "video",
        uploader=info.get("uploader") or info.get("channel"),
        duration=info.get("duration"),
        thumbnail=ytdlp_client.best_thumbnail(info),
        platform=platform,
        is_playlist=is_playlist,
        entries=entries or None,
        formats=formats,
    )


@router.get("/health")
async def health() -> Dict[str, str]:
    import yt_dlp  # local import to avoid circulars at startup

    return {"status": "ok", "ytdlp_version": yt_dlp.version.__version__}

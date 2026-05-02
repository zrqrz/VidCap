from __future__ import annotations

import hashlib
import re
import unicodedata
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import quote

import yt_dlp

from app.core.config import settings


# yt-dlp options used for metadata extraction. We never download here; the
# resulting dict contains ready-to-use direct URLs and headers we forward later.
_YDL_BASE_OPTS: Dict[str, Any] = {
    "quiet": True,
    "no_warnings": True,
    "skip_download": True,
    "extract_flat": "in_playlist",
    "noplaylist": False,
    "socket_timeout": 15,
}


def make_token(url: str) -> str:
    return hashlib.sha1(url.encode("utf-8")).hexdigest()[:12]


def detect_platform(info: Dict[str, Any]) -> str:
    extractor = (info.get("extractor_key") or info.get("extractor") or "").lower()
    if not extractor:
        return "generic"
    return re.sub(r"[^a-z0-9]", "", extractor) or "generic"


def safe_filename(name: str, ext: str) -> str:
    cleaned = re.sub(r"[\\/:*?\"<>|\r\n\t]+", " ", name or "video").strip()
    cleaned = re.sub(r"\s+", " ", cleaned)[:120] or "video"
    return f"{cleaned}.{ext.lstrip('.')}"


def content_disposition_attachment(display_name: str, ext: str) -> str:
    """Build a Content-Disposition header value that survives Starlette's
    Latin-1 encoding while still exposing the original Unicode name to modern
    browsers via RFC 5987 ``filename*``.

    Bilibili / YouTube titles often contain CJK characters; putting them
    raw inside ``filename="..."`` raises ``UnicodeEncodeError`` on the wire.
    """
    ext_clean = (ext or "mp4").lstrip(".").lower() or "mp4"
    full = safe_filename(display_name, ext_clean)
    base = full.rsplit(".", 1)[0] if "." in full else full
    stem = unicodedata.normalize("NFKD", base).encode("ascii", "ignore").decode("ascii")
    stem = re.sub(r"[^A-Za-z0-9._-]+", "_", stem).strip("._") or "video"
    ascii_fn = f"{stem}.{ext_clean}"[:120]
    enc = quote(full, safe="")
    return f"attachment; filename=\"{ascii_fn}\"; filename*=UTF-8''{enc}"


def extract_info(url: str) -> Dict[str, Any]:
    """Resolve a URL into a yt-dlp info dict. Raises ValueError on failure."""
    try:
        with yt_dlp.YoutubeDL(_YDL_BASE_OPTS) as ydl:
            return ydl.extract_info(url, download=False)
    except yt_dlp.utils.DownloadError as exc:
        raise ValueError(str(exc)) from exc


def _label_for(fmt: Dict[str, Any], kind: str) -> str:
    ext = fmt.get("ext", "?")
    if kind == "audio":
        abr = fmt.get("abr") or fmt.get("tbr")
        bitrate = f" {int(abr)}kbps" if abr else ""
        return f"Audio only - {ext.upper()}{bitrate}"
    height = fmt.get("height") or 0
    fps = fmt.get("fps") or 0
    fps_part = f"{int(fps)}fps" if fps and fps > 30 else ""
    label = f"{height}p" if height else fmt.get("format_note") or fmt.get("format_id")
    container = ext.upper()
    parts = [label, container]
    if fps_part:
        parts.append(fps_part)
    if kind == "merged":
        parts.append("video+audio")
    return " - ".join(p for p in parts if p)


def _classify(fmt: Dict[str, Any]) -> str:
    vcodec = fmt.get("vcodec") or "none"
    acodec = fmt.get("acodec") or "none"
    if vcodec == "none" and acodec != "none":
        return "audio"
    if vcodec != "none" and acodec != "none":
        return "merged"
    return "video"


def _is_progressive_mp4(fmt: Dict[str, Any]) -> bool:
    return (
        fmt.get("ext") == "mp4"
        and (fmt.get("vcodec") or "none") != "none"
        and (fmt.get("acodec") or "none") != "none"
        and (fmt.get("protocol") or "").startswith("http")
    )


def shape_formats(info: Dict[str, Any], platform: str) -> List[Dict[str, Any]]:
    """Reduce yt-dlp's exhaustive formats list to a curated, user-friendly set.

    Strategy:
      * Always offer one "best progressive MP4" if available (single stream, no
        merge needed) so simple platforms work without ffmpeg.
      * For each common height (2160/1440/1080/720/480/360), pick the best
        DASH video stream and pair it with the best audio stream as a merged
        format. yt-dlp will resolve "vid+aud" using its native logic when we
        invoke download later.
      * Add a single best audio-only entry.
    """
    raw_formats: List[Dict[str, Any]] = info.get("formats") or []
    if not raw_formats:
        return []

    # Skip storyboard / m3u8 segment-only / unsupported.
    candidates = [
        f for f in raw_formats
        if f.get("vcodec") != "none" or f.get("acodec") != "none"
    ]

    # Best progressive video+audio (e.g. YouTube 360p mp4, TikTok mp4, etc.).
    progressive = [f for f in candidates if _is_progressive_mp4(f)]
    progressive.sort(key=lambda f: (f.get("height") or 0, f.get("tbr") or 0), reverse=True)

    # Video-only DASH per height.
    video_only = [
        f for f in candidates
        if (f.get("vcodec") or "none") != "none" and (f.get("acodec") or "none") == "none"
    ]

    # Best audio-only stream.
    audio_only = [
        f for f in candidates
        if (f.get("vcodec") or "none") == "none" and (f.get("acodec") or "none") != "none"
    ]
    audio_only.sort(key=lambda f: (f.get("abr") or f.get("tbr") or 0), reverse=True)
    best_audio = audio_only[0] if audio_only else None

    target_heights = [2160, 1440, 1080, 720, 480, 360]
    chosen: List[Tuple[str, Dict[str, Any], str]] = []

    # Track heights we've satisfied via progressive streams to avoid duplicates.
    progressive_heights = set()
    if progressive:
        top = progressive[0]
        progressive_heights.add(top.get("height"))
        chosen.append(("progressive", top, "merged"))

    for h in target_heights:
        if h in progressive_heights:
            continue
        matches = [f for f in video_only if f.get("height") == h]
        if not matches:
            continue
        matches.sort(key=lambda f: (f.get("tbr") or 0), reverse=True)
        chosen.append(("dash", matches[0], "merged"))

    if best_audio is not None:
        chosen.append(("audio", best_audio, "audio"))

    items: List[Dict[str, Any]] = []
    for source, fmt, kind in chosen:
        if kind == "merged" and source == "dash" and best_audio is not None:
            format_id = f"{fmt['format_id']}+{best_audio['format_id']}"
            ext = "mp4"
            filesize = (fmt.get("filesize") or fmt.get("filesize_approx") or 0) + (
                best_audio.get("filesize") or best_audio.get("filesize_approx") or 0
            ) or None
        else:
            format_id = fmt["format_id"]
            ext = fmt.get("ext") or "mp4"
            filesize = fmt.get("filesize") or fmt.get("filesize_approx")

        # A direct URL works in the browser only when the source is a single
        # progressive stream AND the platform doesn't require auth headers.
        eligible_for_direct = (
            kind != "audio"
            and source == "progressive"
            and platform not in settings.proxy_only_platforms
        )
        items.append({
            "format_id": format_id,
            "label": _label_for(fmt, kind),
            "ext": ext,
            "kind": kind,
            "resolution": (
                f"{fmt.get('width')}x{fmt.get('height')}"
                if fmt.get("width") and fmt.get("height")
                else None
            ),
            "fps": fmt.get("fps"),
            "filesize": filesize,
            "_raw_url": fmt.get("url"),
            "_raw_headers": fmt.get("http_headers") or {},
            "_eligible_for_direct": eligible_for_direct,
        })
    if best_audio is not None:
        items[-1]["_raw_url"] = best_audio.get("url")
        items[-1]["_raw_headers"] = best_audio.get("http_headers") or {}
        # Audio-only typically streams from the same CDN; allow direct on
        # whitelisted platforms.
        items[-1]["_eligible_for_direct"] = (
            platform not in settings.proxy_only_platforms
        )
    return items


def shape_playlist_entries(info: Dict[str, Any]) -> List[Dict[str, Any]]:
    entries = info.get("entries") or []
    out: List[Dict[str, Any]] = []
    for e in entries:
        if not e:
            continue
        out.append({
            "id": str(e.get("id") or ""),
            "url": e.get("url") or e.get("webpage_url") or "",
            "title": e.get("title") or "Untitled",
            "duration": e.get("duration"),
            "thumbnail": _pick_thumbnail_url(e.get("thumbnails"), e.get("thumbnail")),
        })
    return out


def _pick_thumbnail_url(
    thumbnails: Any,
    fallback: Optional[str],
) -> Optional[str]:
    """Pick a thumbnail URL that is likely to load in a browser.

    yt-dlp often sorts YouTube thumbnails with the largest last; that entry is
    frequently ``maxresdefault`` which returns 404 for many videos. We skip
    those and fall back to the next best resolution.
    """
    if not isinstance(thumbnails, list) or not thumbnails:
        return fallback
    usable = [t for t in thumbnails if isinstance(t, dict) and t.get("url")]
    if not usable:
        return fallback
    for t in reversed(usable):
        url = str(t["url"])
        lowered = url.lower()
        if "maxresdefault" in lowered:
            continue
        return url
    return str(usable[-1]["url"])


def best_thumbnail(info: Dict[str, Any]) -> Optional[str]:
    return _pick_thumbnail_url(info.get("thumbnails"), info.get("thumbnail"))


def playlist_entry_thumbnail(info: Dict[str, Any], entry_id: str) -> Optional[str]:
    """Resolve a playlist entry's thumbnail URL by its YouTube id / extractor id."""
    if not entry_id:
        return None
    for e in info.get("entries") or []:
        if not e:
            continue
        if str(e.get("id") or "") != entry_id:
            continue
        return _pick_thumbnail_url(e.get("thumbnails"), e.get("thumbnail"))
    return None

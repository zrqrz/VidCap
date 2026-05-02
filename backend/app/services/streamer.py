from __future__ import annotations

import asyncio
import shutil
from typing import AsyncIterator, Dict, Optional

import httpx


def _ffmpeg_header_block(headers: Dict[str, str]) -> Optional[str]:
    if not headers:
        return None
    lines = "\r\n".join(f"{k}: {v}" for k, v in headers.items())
    return lines + "\r\n" if lines else None


async def stream_single_url(
    url: str,
    headers: Dict[str, str],
    chunk_size: int = 64 * 1024,
) -> AsyncIterator[bytes]:
    """Proxy a single HTTP/HTTPS media URL byte-for-byte to the caller."""
    async with httpx.AsyncClient(timeout=None, follow_redirects=True) as client:
        async with client.stream("GET", url, headers=headers) as resp:
            resp.raise_for_status()
            async for chunk in resp.aiter_bytes(chunk_size):
                if chunk:
                    yield chunk


def has_ffmpeg() -> bool:
    return shutil.which("ffmpeg") is not None


async def stream_merged(
    video_url: str,
    audio_url: str,
    video_headers: Dict[str, str],
    audio_headers: Optional[Dict[str, str]] = None,
    chunk_size: int = 256 * 1024,
) -> AsyncIterator[bytes]:
    """Mux a separate DASH video stream and audio stream into a single
    fragmented MP4 that can be progressively delivered to the browser."""
    if not has_ffmpeg():
        raise RuntimeError(
            "ffmpeg is required for merged formats but is not installed on the server"
        )

    ah = audio_headers if audio_headers is not None else video_headers
    v_block = _ffmpeg_header_block(video_headers)
    a_block = _ffmpeg_header_block(ah)

    # Each input may need its own Referer / Cookie (Bilibili CDN differs per track).
    args: list[str] = [
        "ffmpeg",
        "-hide_banner",
        "-nostdin",
        "-loglevel",
        "error",
    ]
    if v_block:
        args.extend(["-headers", v_block])
    args.extend(["-i", video_url])
    if a_block:
        args.extend(["-headers", a_block])
    args.extend(
        [
            "-i",
            audio_url,
            "-c",
            "copy",
            "-map",
            "0:v:0",
            "-map",
            "1:a:0",
            "-movflags",
            "frag_keyframe+empty_moov+default_base_moof",
            "-f",
            "mp4",
            "pipe:1",
        ]
    )

    proc = await asyncio.create_subprocess_exec(
        *args,
        stdout=asyncio.subprocess.PIPE,
        # Never PIPE stderr without draining it: ffmpeg can fill the buffer on
        # long 1080p muxes and block forever, yielding a truncated download.
        stderr=asyncio.subprocess.DEVNULL,
    )
    try:
        assert proc.stdout is not None
        while True:
            chunk = await proc.stdout.read(chunk_size)
            if not chunk:
                break
            yield chunk
        await proc.wait()
        if proc.returncode and proc.returncode != 0:
            raise RuntimeError(f"ffmpeg mux failed with exit code {proc.returncode}")
    finally:
        if proc.returncode is None:
            proc.kill()
            await proc.wait()


async def head_content_length(url: str, headers: Dict[str, str]) -> Optional[int]:
    try:
        async with httpx.AsyncClient(timeout=5.0, follow_redirects=True) as client:
            r = await client.head(url, headers=headers)
            cl = r.headers.get("content-length")
            return int(cl) if cl else None
    except Exception:
        return None

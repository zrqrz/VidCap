from __future__ import annotations

from typing import Dict

import httpx

from app.core.config import settings


_DEFAULT_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0 Safari/537.36"
    )
}


async def can_browser_direct_download(url: str, extra_headers: Dict[str, str]) -> bool:
    """Best-effort check that a CDN URL is reachable from a vanilla browser.

    Returns True only when the upstream responds 200 to a HEAD request without
    requiring sensitive headers we cannot replicate from the browser side. Any
    network or upstream issue defaults to False so we fall back to the proxy
    endpoint conservatively.
    """
    if not url:
        return False
    if extra_headers:
        # Referer / Cookie / Authorization can never be replayed by a browser
        # navigating to a download URL on a different origin.
        sensitive = {"Referer", "Cookie", "Authorization"}
        if any(k for k in extra_headers if k in sensitive):
            return False
    try:
        async with httpx.AsyncClient(
            timeout=settings.direct_check_timeout, follow_redirects=True
        ) as client:
            r = await client.head(url, headers=_DEFAULT_HEADERS)
            if r.status_code == 200:
                return True
            if r.status_code in (301, 302, 303, 307, 308):
                return True
            return False
    except Exception:
        return False

from __future__ import annotations

import os
from typing import List


def _csv_env(name: str, default: str) -> List[str]:
    raw = os.getenv(name, default)
    return [item.strip() for item in raw.split(",") if item.strip()]


class Settings:
    """Runtime configuration loaded from environment variables."""

    allowed_origins: List[str] = _csv_env(
        "ALLOWED_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000",
    )

    cache_capacity: int = int(os.getenv("CACHE_CAPACITY", "100"))
    cache_ttl_seconds: int = int(os.getenv("CACHE_TTL_SECONDS", "600"))

    info_rate_limit: str = os.getenv("INFO_RATE_LIMIT", "10/minute")
    proxy_rate_limit: str = os.getenv("PROXY_RATE_LIMIT", "30/minute")

    proxy_max_bytes: int = int(os.getenv("PROXY_MAX_BYTES", str(2 * 1024 * 1024 * 1024)))

    direct_check_timeout: float = float(os.getenv("DIRECT_CHECK_TIMEOUT", "3.0"))

    # Platforms whose direct CDN URLs typically require Referer / cookies and
    # therefore should always be downloaded through our proxy endpoint.
    proxy_only_platforms: List[str] = _csv_env(
        "PROXY_ONLY_PLATFORMS",
        "bilibili,douyin,kuaishou,weibo,xiaohongshu,iqiyi,youku",
    )


settings = Settings()

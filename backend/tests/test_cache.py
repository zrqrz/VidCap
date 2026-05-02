from __future__ import annotations

import time

from app.core.cache import TTLCache


def test_set_get_roundtrip():
    cache = TTLCache(capacity=10, ttl_seconds=60)
    cache.set("a", {"value": 1})
    assert cache.get("a") == {"value": 1}


def test_lru_eviction():
    cache = TTLCache(capacity=2, ttl_seconds=60)
    cache.set("a", 1)
    cache.set("b", 2)
    cache.get("a")  # touch a
    cache.set("c", 3)  # should evict b
    assert cache.get("a") == 1
    assert cache.get("b") is None
    assert cache.get("c") == 3


def test_ttl_expiry():
    cache = TTLCache(capacity=10, ttl_seconds=0)
    cache.set("a", 1)
    time.sleep(0.01)
    assert cache.get("a") is None

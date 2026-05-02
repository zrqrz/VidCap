from __future__ import annotations

import threading
import time
from collections import OrderedDict
from typing import Any, Optional, Tuple


class TTLCache:
    """Thread-safe LRU cache with per-entry TTL.

    The cache stores arbitrary payload objects keyed by an opaque token. Entries
    expire after `ttl_seconds` from insertion and are evicted in LRU order once
    `capacity` is exceeded. No background thread is used; expiration is checked
    lazily on read.
    """

    def __init__(self, capacity: int, ttl_seconds: int) -> None:
        self._capacity = capacity
        self._ttl = ttl_seconds
        self._store: "OrderedDict[str, Tuple[float, Any]]" = OrderedDict()
        self._lock = threading.Lock()

    def get(self, key: str) -> Optional[Any]:
        with self._lock:
            entry = self._store.get(key)
            if entry is None:
                return None
            inserted_at, value = entry
            if time.time() - inserted_at > self._ttl:
                self._store.pop(key, None)
                return None
            self._store.move_to_end(key)
            return value

    def set(self, key: str, value: Any) -> None:
        with self._lock:
            if key in self._store:
                self._store.move_to_end(key)
            self._store[key] = (time.time(), value)
            while len(self._store) > self._capacity:
                self._store.popitem(last=False)

    def __len__(self) -> int:
        with self._lock:
            return len(self._store)

from __future__ import annotations

from typing import AsyncIterator, Dict

from fastapi.testclient import TestClient

from app.api import download as download_api
from app.api import info as info_api
from app.main import app


def _seed_cache():
    info_api.cache.set("tok123", {
        "url": "https://example.com/v",
        "title": "Hello World",
        "platform": "generic",
        "info": {
            "formats": [
                {
                    "format_id": "18",
                    "ext": "mp4",
                    "url": "https://cdn.example.com/360.mp4",
                    "http_headers": {"User-Agent": "x"},
                    "filesize": 11,
                },
            ],
        },
    })


def test_proxy_streams_bytes(monkeypatch):
    _seed_cache()

    async def fake_stream(_url: str, _headers: Dict[str, str], chunk_size: int = 0) -> AsyncIterator[bytes]:
        yield b"hello "
        yield b"world"

    monkeypatch.setattr(download_api, "stream_single_url", fake_stream)

    client = TestClient(app)
    r = client.get("/api/proxy", params={"id": "tok123", "format_id": "18"})
    assert r.status_code == 200
    assert r.content == b"hello world"
    cd = r.headers.get("content-disposition", "")
    assert cd.lower().startswith("attachment")
    assert "filename*=UTF-8''" in cd
    assert "Hello" in cd


def test_proxy_404_when_token_missing():
    client = TestClient(app)
    r = client.get("/api/proxy", params={"id": "missing", "format_id": "18"})
    assert r.status_code == 404

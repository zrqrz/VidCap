from __future__ import annotations

from typing import Any, Dict

from fastapi.testclient import TestClient

from app.api import info as info_api
from app.main import app


_FAKE_INFO: Dict[str, Any] = {
    "id": "abc",
    "title": "Sample Video",
    "uploader": "Tester",
    "duration": 123,
    "thumbnail": "https://example.com/thumb.jpg",
    "extractor_key": "Youtube",
    "webpage_url": "https://youtu.be/abc",
    "formats": [
        {  # Progressive 360p mp4 (single stream).
            "format_id": "18",
            "ext": "mp4",
            "vcodec": "avc1",
            "acodec": "mp4a",
            "height": 360,
            "width": 640,
            "fps": 30,
            "tbr": 600,
            "filesize": 5000000,
            "protocol": "https",
            "url": "https://cdn.example.com/360.mp4",
            "http_headers": {"User-Agent": "test"},
        },
        {  # DASH 1080p video-only.
            "format_id": "137",
            "ext": "mp4",
            "vcodec": "avc1",
            "acodec": "none",
            "height": 1080,
            "width": 1920,
            "fps": 30,
            "tbr": 4000,
            "filesize": 20000000,
            "protocol": "https",
            "url": "https://cdn.example.com/1080.mp4",
            "http_headers": {"User-Agent": "test"},
        },
        {  # Audio-only m4a.
            "format_id": "140",
            "ext": "m4a",
            "vcodec": "none",
            "acodec": "mp4a",
            "abr": 128,
            "filesize": 2000000,
            "protocol": "https",
            "url": "https://cdn.example.com/audio.m4a",
            "http_headers": {"User-Agent": "test"},
        },
    ],
}


def test_post_info_happy_path(monkeypatch):
    def fake_extract(_url: str) -> Dict[str, Any]:
        return _FAKE_INFO

    async def fake_can_direct(_url: str, _headers):
        return True

    monkeypatch.setattr(info_api.ytdlp_client, "extract_info", fake_extract)
    monkeypatch.setattr(info_api, "can_browser_direct_download", fake_can_direct)

    client = TestClient(app)
    r = client.post("/api/info", json={"url": "https://youtu.be/abc"})
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["title"] == "Sample Video"
    assert data["platform"] == "youtube"
    assert data["is_playlist"] is False
    labels = [f["label"] for f in data["formats"]]
    assert any("360p" in label for label in labels)
    assert any("1080p" in label for label in labels)
    assert any("Audio only" in label for label in labels)
    # Direct URL should be populated for the progressive 360p only.
    progressive = [f for f in data["formats"] if "360p" in f["label"]][0]
    assert progressive["direct_url"] == "https://cdn.example.com/360.mp4"
    assert progressive["needs_proxy"] is False
    merged = [f for f in data["formats"] if "1080p" in f["label"]][0]
    assert merged["needs_proxy"] is True
    assert merged["direct_url"] is None


def test_post_info_invalid_url():
    client = TestClient(app)
    r = client.post("/api/info", json={"url": "not-a-url"})
    assert r.status_code == 422

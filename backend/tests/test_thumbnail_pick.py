from app.services import ytdlp_client


def test_best_thumbnail_skips_youtube_maxres_when_smaller_exists():
    info = {
        "thumbnails": [
            {"url": "https://i.ytimg.com/vi/abc123/hqdefault.jpg"},
            {"url": "https://i.ytimg.com/vi/abc123/maxresdefault.jpg"},
        ],
    }
    assert ytdlp_client.best_thumbnail(info) == "https://i.ytimg.com/vi/abc123/hqdefault.jpg"


def test_best_thumbnail_falls_back_to_maxres_when_only_option():
    info = {
        "thumbnails": [
            {"url": "https://i.ytimg.com/vi/abc123/maxresdefault.jpg"},
        ],
    }
    assert ytdlp_client.best_thumbnail(info) == "https://i.ytimg.com/vi/abc123/maxresdefault.jpg"


def test_playlist_entry_thumbnail_by_id():
    info = {
        "entries": [
            {"id": "a", "thumbnails": [{"url": "https://x/1.jpg"}, {"url": "https://x/maxresdefault.jpg"}]},
            {"id": "b", "thumbnail": "https://y/z.jpg"},
        ],
    }
    assert ytdlp_client.playlist_entry_thumbnail(info, "a") == "https://x/1.jpg"
    assert ytdlp_client.playlist_entry_thumbnail(info, "b") == "https://y/z.jpg"

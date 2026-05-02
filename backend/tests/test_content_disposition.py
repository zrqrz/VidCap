from app.services import ytdlp_client


def test_content_disposition_latin1_safe_with_cjk_title():
    cd = ytdlp_client.content_disposition_attachment(
        "起步差距=终身差距？健身天赋有多重要",
        "mp4",
    )
    cd.encode("latin-1")
    assert cd.startswith("attachment")
    assert "filename*=UTF-8''" in cd
    assert "filename=\"video.mp4\"" in cd


def test_content_disposition_mixed_ascii_and_cjk():
    cd = ytdlp_client.content_disposition_attachment("DB Indexing 中文标题", "mp4")
    cd.encode("latin-1")
    assert "DB_Indexing" in cd
    assert "filename*=UTF-8''" in cd

from __future__ import annotations

from typing import List, Literal, Optional

from pydantic import BaseModel, Field, HttpUrl


FormatKind = Literal["video", "audio", "merged"]


class InfoRequest(BaseModel):
    url: HttpUrl = Field(..., description="Source video URL from any supported platform")


class FormatItem(BaseModel):
    format_id: str
    label: str
    ext: str
    kind: FormatKind
    resolution: Optional[str] = None
    fps: Optional[float] = None
    filesize: Optional[int] = None
    needs_proxy: bool
    direct_url: Optional[str] = None


class PlaylistEntry(BaseModel):
    id: str
    url: str
    title: str
    duration: Optional[float] = None
    thumbnail: Optional[str] = None


class InfoResponse(BaseModel):
    id: str
    title: str
    uploader: Optional[str] = None
    duration: Optional[float] = None
    thumbnail: Optional[str] = None
    platform: str
    is_playlist: bool
    entries: Optional[List[PlaylistEntry]] = None
    formats: List[FormatItem]

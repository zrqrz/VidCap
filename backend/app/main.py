from __future__ import annotations

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.api import download as download_api
from app.api import info as info_api
from app.api import thumbnail as thumbnail_api
from app.core.config import settings


def create_app() -> FastAPI:
    app = FastAPI(
        title="Vidcap API",
        description="Universal video downloader powered by yt-dlp",
        version="0.1.0",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
        expose_headers=["Content-Disposition", "Content-Length"],
    )

    # SlowAPI requires the limiter to be attached on app state and uses a
    # default exception handler for the RateLimitExceeded error.
    app.state.limiter = info_api.limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

    app.include_router(info_api.router, prefix="/api")
    app.include_router(download_api.router, prefix="/api")
    app.include_router(thumbnail_api.router, prefix="/api")

    @app.get("/")
    async def root(request: Request) -> JSONResponse:
        return JSONResponse({"name": "Vidcap API", "docs": "/docs"})

    return app


app = create_app()

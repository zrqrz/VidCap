# Vidcap

> **Save any video. From anywhere. Instantly.**
>
> A universal video downloader for 1000+ platforms (YouTube, TikTok, Instagram,
> X, Bilibili, Facebook, Vimeo, Twitch, ...). No signup. No watermark. Mobile
> friendly. Powered by [yt-dlp](https://github.com/yt-dlp/yt-dlp).

![status](https://img.shields.io/badge/status-MVP-5B4FFF) ![license](https://img.shields.io/badge/license-personal--use-blue) ![python](https://img.shields.io/badge/python-3.12-3776AB) ![next.js](https://img.shields.io/badge/next.js-14-000000)

---

## Quick start (Docker, recommended)

Requires Docker Desktop / Docker Engine 24+.

```bash
docker compose up --build
```

Then open http://localhost:3000 and paste any video URL.

The first build takes ~2 minutes (it bundles `ffmpeg` + the full `yt-dlp`
extractor catalog). Subsequent runs start in under 5 seconds.

**Note:** The frontend image bakes `/api/*` rewrites at **build** time. The
Dockerfile defaults `BACKEND_URL` to `http://backend:8000` so the Next.js server
inside the `frontend` container proxies to the `backend` service on the
Compose network (not `localhost`, which would point at the wrong container).
If you change the backend service name or port, rebuild the frontend with
`docker compose build --no-cache frontend`.

To stop:

```bash
docker compose down
```

## Local development (without Docker)

You will need:

- Python 3.10+
- Node.js 20+
- `ffmpeg` on your `PATH` (only required for downloading high resolutions
  that require muxing video and audio)

### Backend

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -U pip
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload --port 8000
```

The API is now live on http://localhost:8000 (interactive docs at `/docs`).

### Frontend

```bash
cd frontend
npm install
BACKEND_URL=http://localhost:8000 npm run dev
```

Open http://localhost:3000 - any `/api/*` request is rewritten to the
backend.

### Tests

```bash
cd backend
.venv/bin/pytest -q
```

## Architecture

```
Browser  ─POST /api/info─▶  FastAPI  ─extract_info()─▶  yt-dlp  ─▶  Source
       ◀──formats[]────────                                              │
       ─Download (direct CDN)──────────────────────────────────────────▶ │
       ─GET /api/proxy───▶  FastAPI  ─stream/ffmpeg─▶  yt-dlp  ─────────▶
       ◀── octet-stream ────────────────────────────────────────────────
```

- **Backend** (`backend/`): FastAPI + yt-dlp + ffmpeg. Resolves a URL into a
  curated list of formats and proxies the chosen format to the browser.
  Stateless. Stores nothing on disk.
- **Frontend** (`frontend/`): Next.js 14 (App Router) + Tailwind CSS. A
  single-page marketing-friendly experience inspired by the Vidyard design
  language.

See `docs/design.md` for the full design rationale.

## Project layout

```
.
├── backend/          # FastAPI service
├── frontend/         # Next.js site
├── docs/             # Internal requirements + design docs
├── docker-compose.yml
└── README.md
```

## Configuration

All settings are environment variables on the backend container:

| Variable | Default | Purpose |
|---|---|---|
| `ALLOWED_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | CORS allowlist |
| `CACHE_CAPACITY` | `100` | Resolved-URL cache size |
| `CACHE_TTL_SECONDS` | `600` | Cache entry lifetime |
| `INFO_RATE_LIMIT` | `10/minute` | `/api/info` per-IP limit |
| `PROXY_RATE_LIMIT` | `30/minute` | `/api/proxy` per-IP limit |
| `PROXY_MAX_BYTES` | `2147483648` (2 GB) | Largest file we will proxy |
| `DIRECT_CHECK_TIMEOUT` | `3.0` | Seconds to probe direct CDN URL |
| `PROXY_ONLY_PLATFORMS` | `bilibili,douyin,kuaishou,...` | Platforms always routed through proxy |

## Keeping yt-dlp fresh

Source platforms break extractors all the time. Whenever YouTube / TikTok /
etc. start failing, rebuild the backend:

```bash
docker compose build --no-cache backend
docker compose up -d backend
```

The backend `Dockerfile` always installs the latest `yt-dlp` from the pinned
range in `requirements.txt`.

## Disclaimer

Vidcap is provided **for personal, lawful use only**. You are responsible
for the content you download. Please respect the terms of service and the
copyright of the source platforms.

## Roadmap

See `docs/requirements.md` (sections 3.2 and 3.3) for the planned roadmap:
playlist auto-expansion is in V1; bulk URL paste, subtitle bundles, browser
extension and Pro tier are V2+.

## License

Personal use. The downloader engine ([yt-dlp](https://github.com/yt-dlp/yt-dlp))
is released under the Unlicense.

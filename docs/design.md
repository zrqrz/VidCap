# Vidcap 方案设计文档

> 配套需求文档 `docs/requirements.md` 阅读。本文档描述实现层面的所有关键决策、目录结构、接口契约、UI 规范、风险应对，便于后续 AI 在添加新功能时不破坏已有约束。

## 1. 总体架构

```
┌──────────────┐    POST /api/info     ┌─────────────────────┐
│              │ ───────────────────►  │                     │
│   Browser    │                       │  FastAPI Backend    │
│ (Vidyard UI) │                       │  Python 3.12        │
│              │ ◄───── formats[] ──── │  + yt-dlp + ffmpeg  │
└──────┬───────┘                       └──────────┬──────────┘
       │                                          │
       │ 4a. direct_url OK                        │ extract_info
       │ ───────────────────────────────────────► │
       │                                          ▼
       │                                  ┌──────────────┐
       │ 4b. needs_proxy:                 │ Source sites │
       │     GET /api/proxy?id=...        │ YT/TikTok/B  │
       └─────────────────────────────────►│ IG/X/Vimeo…  │
              StreamingResponse           └──────────────┘
```

数据流：

1. 用户粘贴 URL → 前端 `POST /api/info`
2. 后端用 `yt_dlp.YoutubeDL().extract_info(url, download=False)` 解析
3. 后端对每个 format 探测「直链是否可在浏览器直连」→ 标记 `needs_proxy`
4. 解析结果存入 in-memory LRU（10 分钟 TTL），返回 `id` + formats 给前端
5. 用户选清晰度，前端：
   - 直链可用 → `<a href={direct_url} download>` 直接下
   - 否则 → `GET /api/proxy?id=...&format_id=...`，后端拉流转发

## 2. 技术栈

| 层 | 选型 | 理由 |
|---|---|---|
| 后端 | Python 3.12 + FastAPI | 异步、Pydantic、OpenAPI 自动生成 |
| 下载核心 | yt-dlp（直接 import） | 1000+ 平台覆盖、Python API 友好 |
| 媒体处理 | ffmpeg | DASH 视频 + 音频流合并 |
| HTTP | httpx | 异步直链探测 |
| 限流 | slowapi | 简单 IP 限流 |
| 缓存 | dict + threading.Lock + TTL | 不引入 Redis |
| 前端 | Next.js 14 App Router + TypeScript | 现代框架、SSR、易部署 |
| 样式 | Tailwind CSS | 快速实现 Vidyard 风格、按需 |
| 图标 | lucide-react | 轻量、风格匹配 |
| 字体 | Inter（Google Fonts） | 接近 Vidyard 字体 |
| 部署 | docker-compose（双服务） | 本地 + 云端一致 |

明确不引入：

- 数据库（Postgres / SQLite / Mongo）
- 任务队列（Celery / RQ / Redis）
- 用户系统（Auth）
- ORM

## 3. 目录结构

```
Vidcap/
├── docs/                              # 中文文档（本目录）
│   ├── requirements.md
│   └── design.md
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI app + CORS + slowapi
│   │   ├── schemas.py                 # Pydantic 入参/出参
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── info.py                # POST /api/info
│   │   │   └── download.py            # GET /api/proxy
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── ytdlp_client.py        # yt-dlp 包装
│   │   │   ├── direct_check.py        # 直链可达性探测
│   │   │   └── streamer.py            # 代理流式下载（含 ffmpeg merge）
│   │   └── core/
│   │       ├── __init__.py
│   │       ├── cache.py               # in-memory LRU + TTL
│   │       └── config.py              # 环境变量、常量
│   ├── tests/
│   │   ├── test_info.py
│   │   ├── test_proxy.py
│   │   └── test_cache.py
│   ├── requirements.txt
│   └── Dockerfile                     # python:3.12-slim + ffmpeg
├── frontend/
│   ├── app/
│   │   ├── layout.tsx                 # Inter font + meta
│   │   ├── page.tsx                   # Hero + 营销区组合
│   │   └── globals.css
│   ├── components/
│   │   ├── Navbar.tsx
│   │   ├── Hero.tsx                   # 含 URL 输入框
│   │   ├── DownloadPanel.tsx          # 解析结果 + 格式选择
│   │   ├── PlatformWall.tsx
│   │   ├── FeatureGrid.tsx
│   │   ├── StatsBar.tsx
│   │   ├── Testimonials.tsx
│   │   ├── PricingTeaser.tsx
│   │   └── Footer.tsx
│   ├── lib/api.ts                     # fetch helpers
│   ├── tailwind.config.ts
│   ├── postcss.config.mjs
│   ├── next.config.js                 # rewrites /api/* → backend
│   ├── tsconfig.json
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## 4. 后端接口契约

### 4.1 `POST /api/info`

请求体：

```json
{ "url": "https://www.youtube.com/watch?v=xxxx" }
```

响应体：

```json
{
  "id": "8a2c4f1e",
  "title": "Big Buck Bunny",
  "uploader": "Blender Foundation",
  "duration": 596,
  "thumbnail": "https://...",
  "platform": "youtube",
  "is_playlist": false,
  "entries": null,
  "formats": [
    {
      "format_id": "137+140",
      "label": "1080p · MP4 · video+audio",
      "ext": "mp4",
      "filesize": 23541234,
      "kind": "merged",
      "resolution": "1920x1080",
      "fps": 30,
      "needs_proxy": true,
      "direct_url": null
    },
    {
      "format_id": "140",
      "label": "Audio only · M4A · 128kbps",
      "ext": "m4a",
      "filesize": 4123456,
      "kind": "audio",
      "resolution": null,
      "fps": null,
      "needs_proxy": false,
      "direct_url": "https://..."
    }
  ]
}
```

错误响应：

```json
{ "detail": "Unable to extract video information: ..." }
```

限流：每个 IP 10 req/min。

### 4.2 `GET /api/proxy`

Query：

- `id`: 解析时返回的缓存 token
- `format_id`: yt-dlp 的 format_id（可以是 `137+140` 这种合并格式）

行为：

- 从缓存取对应原始 url + headers（含 Referer / User-Agent / Cookie）
- 单流：用 httpx 拉流，`StreamingResponse` 转发
- 合并流：启动 `ffmpeg -i video.url -i audio.url -c copy -f mp4 pipe:1`，把 stdout pipe 给 StreamingResponse
- 设置响应头：
  - `Content-Type: application/octet-stream`
  - `Content-Disposition: attachment; filename="<safe_title>.mp4"`
  - `Content-Length`（已知时）
- 不缓存到磁盘

### 4.3 健康检查

`GET /api/health` → `{ "status": "ok", "ytdlp_version": "..." }`

## 5. yt-dlp 包装层关键约定

```python
# backend/app/services/ytdlp_client.py 概要
YDL_OPTS_INFO = {
    "quiet": True,
    "skip_download": True,
    "noplaylist": False,        # 允许 playlist 自动展开
    "extract_flat": "in_playlist",
    "no_warnings": True,
}
```

格式整形规则：

- 只暴露 5-7 个清晰度：4K / 1440p / 1080p / 720p / 480p / 360p / Audio Only
- 合并选择优先级：bestvideo[ext=mp4] + bestaudio[ext=m4a]
- 隐藏：HLS m3u8 分片、低于 240p 的低清流
- 文件大小估算：`filesize` 缺失时用 `filesize_approx`

## 6. 直链可达性探测

```python
# backend/app/services/direct_check.py 概要
async def can_browser_direct_download(url, headers):
    # 1. 黑名单平台（B 站、抖音、快手、微博等强制 Referer）→ False
    # 2. headers 中含敏感字段 → False
    # 3. httpx.head(url, follow_redirects=True, timeout=3) → status_code 200 即 True
    # 4. 任何异常 → False（保守降级到 proxy 模式）
```

## 7. 缓存设计

```python
# backend/app/core/cache.py 概要
class TTLCache:
    capacity: 100
    ttl_seconds: 600
    storage: OrderedDict[str, tuple[float, dict]]
    lock: threading.Lock
```

- key：URL 的 sha1[:8] 前 8 位
- value：完整 yt-dlp `info_dict` + 整形后的 `formats`
- 过期策略：访问时惰性过期 + 容量满 LRU 淘汰

## 8. 前端 UI 规范（Vidyard 风格）

### 8.1 设计 Tokens

| Token | 值 |
|---|---|
| 主色 | `#5B4FFF`（indigo） |
| 主色 hover | `#4940E0` |
| 渐变背景 | `bg-gradient-to-b from-white via-violet-50 to-indigo-50` |
| 卡片背景 | `bg-white` |
| 卡片边框 | `border border-slate-200/60 shadow-sm` |
| 标题字号 | `text-5xl md:text-7xl font-bold tracking-tight` |
| Eyebrow | `text-xs tracking-[0.2em] uppercase font-semibold text-indigo-600` |
| 正文 | `text-slate-600` |
| 圆角 | 卡片 `rounded-2xl`，按钮 `rounded-xl`，输入框 `rounded-2xl` |
| 字体 | Inter，weights: 400/500/600/700 |

### 8.2 胶囊标签配色

| 用途 | 配色 |
|---|---|
| 绿色（速度类） | `bg-emerald-100 text-emerald-700` |
| 橙色（流行类） | `bg-amber-100 text-amber-700` |
| 紫色（高级类） | `bg-violet-100 text-violet-700` |
| 蓝色（信任类） | `bg-sky-100 text-sky-700` |

### 8.3 页面分区

1. Navbar（粘性顶部，半透明白底 backdrop-blur）
2. Hero
   - eyebrow: `UNIVERSAL VIDEO DOWNLOADER`
   - h1: `Save any video. From anywhere. Instantly.`
   - sub: 价值描述
   - 大圆角输入框（嵌入 CTA 按钮）
   - 平台 logo 缩略行（trust indicator）
3. DownloadPanel（解析后展开）
4. PlatformWall（平台 logo 灰度墙）
5. FeatureGrid（3 列特性卡 + 彩色胶囊）
6. StatsBar（4 个大数字：1000+ / 4K / 0 注册 / 100% Free）
7. Testimonials（3 列证言 + 头像）
8. PricingTeaser（Free vs Pro 对比卡片）
9. Footer（链接 + 免责声明）

### 8.4 响应式

- 移动优先（base 样式）
- `md:` 断点 768px 起切换到桌面布局
- Hero 输入框移动端：输入框 + 下方独立按钮；桌面端：输入框右侧嵌入按钮

## 9. 部署

### 9.1 docker-compose.yml

```yaml
services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
    environment:
      - ALLOWED_ORIGINS=http://localhost:3000
  frontend:
    build: ./frontend
    ports: ["3000:3000"]
    environment:
      - BACKEND_URL=http://backend:8000
    depends_on: [backend]
```

### 9.2 前端 rewrite

`next.config.js` 把 `/api/*` rewrite 到 `BACKEND_URL/api/*`，前端代码统一调用同源 `/api/...`。

## 10. 测试策略

| 层 | 测试 |
|---|---|
| 单元 | `test_cache.py`：TTL + LRU |
| 集成 | `test_info.py`：mock yt-dlp 返回 fixture |
| 集成 | `test_proxy.py`：mock streamer 返回字节，断言 200 + headers |
| E2E（人工） | 桌面 + 移动浏览器实际下载 YouTube / Bilibili / TikTok |

## 11. 风险与对策

| 风险 | 对策 |
|---|---|
| yt-dlp 上游版本变更/失效快 | requirements 锁版本；README 写明定期升级；Dockerfile build 时 pip install -U yt-dlp |
| 大文件长连接占带宽 | 单文件 < 2GB 限制；超出引导用户使用 yt-dlp CLI |
| 平台风控 / IP 封禁 | 不做反风控；保持单 IP 低频率；slowapi 限流 |
| 法务风险 | 页脚显著免责声明；不绕过 DRM/付费内容 |
| 移动端 Safari 下载兼容 | Content-Disposition + application/octet-stream；测试 iOS Safari |

## 12. 后续扩展点（V2+）

- 多 URL 批量粘贴（按行分割，依次解析）
- 字幕下载（已有 yt-dlp 字段，UI 加按钮即可）
- 用户账号与历史（引入 SQLite + JWT）
- Pro 套餐（接入 Stripe）
- 浏览器插件（直接复用 `/api/info`）
- 自定义 yt-dlp 参数（高级模式）

## 13. 给后续 AI 的提示

如果你被要求扩展功能，请先：

1. 阅读本文件 + `docs/requirements.md`
2. 优先复用 `services/ytdlp_client.py` 的现有能力（不要再 spawn subprocess）
3. 遵守「无数据库、无中文、yt-dlp 直接 import」三大约束
4. 如果引入新依赖，先评估是否能用现有依赖搞定
5. UI 修改需保持 Vidyard 风格 tokens（见第 8 节）

# Vidcap 项目交付总结

> 本文档在「视频下载 MVP 已完成」节点撰写，用于团队回顾与后续给 AI / 新人快速对齐上下文。  
> 更细的需求与方案见：[requirements.md](./requirements.md)、[design.md](./design.md)。

---

## 1. 产品定位

**Vidcap**：面向英文用户的万能视频下载 Web 应用——粘贴链接 → 选清晰度 → 下载到本地；手机与桌面浏览器可用。  
技术核心：**Python + yt-dlp**（不自研解析器），无数据库、轻量部署。

---

## 2. 当前已实现能力（MVP）

| 能力 | 说明 |
|------|------|
| 解析 | `POST /api/info`：标题、时长、平台、多档清晰度（含合并 DASH）、纯音频 |
| 下载 | `GET /api/proxy?id=&format_id=`：流式代理，不落盘；音视频分离时用 **ffmpeg** 管道合并为分片 MP4 |
| 封面 | `GET /api/thumbnail?id=&entry_id=`：服务端带 Referer/UA 拉缩略图，解决 B 站等防盗链；避免 YouTube `maxresdefault` 易 404 |
| 混合策略 | 能直连 CDN 则返回 `direct_url`；否则走代理（与 `design.md` 一致） |
| 限流 | slowapi：info / proxy / thumbnail 等接口按 IP 限流 |
| 前端 | Next.js 14 + Tailwind（含 shadcn/ui、framer-motion 等），**Vidyard 系**营销与 `Demo` 内嵌 **`DownloadPanel`** 完成解析与下载 |
| 部署 | `docker-compose.yml`：前后端双容器；前端构建时注入 `BACKEND_URL=http://backend:8000` 避免容器内误连 `localhost` |

---

## 3. 仓库结构（摘要）

```
Vidcap/
├── docs/                    # 中文：需求、设计、本总结
├── backend/                 # FastAPI + yt-dlp + pytest
├── frontend/                # Next.js App Router
├── docker-compose.yml
├── README.md                # 英文：安装与运行
└── .gitignore
```

---

## 4. 迭代中修过的关键问题（便于排障）

1. **B 站下载 500**：`Content-Disposition` 含中文标题 → Starlette 要求 header 为 latin-1 → 改为 **ASCII `filename=` + RFC5987 `filename*=UTF-8''`**。  
2. **封面不显示 / 裂图**：直链防盗链 + maxres 404 → **缩略图代理** + 选图策略跳过 `maxresdefault`。  
3. **1080p 文件不完整**：ffmpeg **`stderr=PIPE` 未消费** 导致管道写满死锁 → 改为 **`stderr=DEVNULL`**；音视频 **分别传 `http_headers`** 给 ffmpeg。  
4. **封面区域「只放大一角」**：`DownloadPanel` 内 Grid 行高被右侧格式列表撑高 + `h-full object-cover` → **左侧 `self-start` + 固定 `aspect-video` + 图片 `absolute inset-0 object-cover`**。  
5. **Docker 前端连不上后端**：rewrite 在 **build 时**固化 → Dockerfile `ARG BACKEND_URL` + compose `build.args`。

---

## 5. 测试与质量

- 后端：`cd backend && .venv/bin/pytest -q`（缓存、info、proxy、缩略图策略、Content-Disposition 等）。  
- 前端：`cd frontend && npm run build`。  
- 端到端：本机 `docker compose up --build` 后浏览器实测（含 B 站、YouTube 等）；CI / 沙箱网络可能拦截部分外网。

---

## 6. 已知限制与后续方向

| 限制 | 说明 |
|------|------|
| 无持久化 | 解析会话仅内存 TTL，不存用户与历史 |
| CDN 时效 | 长视频下载中途直链过期需重新解析 |
| 合规 | 页脚免责声明；不绕过 DRM / 付费墙 |
| 后续 | 批量 URL、字幕、Pro 计费、浏览器插件等见 `requirements.md` V1/V2 |

---

## 7. 常用命令速查

```bash
# 启动
docker compose up -d

# 强制重编后端（例如升级 yt-dlp 依赖后）
docker compose build --no-cache backend && docker compose up -d

# 停止
docker compose down

# 本地开发（见 README.md）
```

---

## 8. 文档索引

| 文档 | 用途 |
|------|------|
| [requirements.md](./requirements.md) | 需求基线、MVP/V1/V2、验收标准 |
| [design.md](./design.md) | 架构、接口契约、UI Token、风险 |
| [project-summary.md](./project-summary.md) | 本文：交付总结与排障索引 |
| [../README.md](../README.md) | 面向使用者的英文运行说明 |

---

*文档版本：与当前代码库 MVP 完成状态同步。*

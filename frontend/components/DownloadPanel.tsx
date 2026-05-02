"use client";

import { useMemo, useState } from "react";
import {
  Clock,
  Download,
  ExternalLink,
  FileVideo,
  Music2,
  Tag,
  User,
  Zap,
} from "lucide-react";

import {
  buildProxyUrl,
  buildThumbnailUrl,
  formatBytes,
  formatDuration,
  type FormatItem,
  type InfoResponse,
} from "@/lib/api";

interface Props {
  loading: boolean;
  data: InfoResponse | null;
}

export function DownloadPanel({ loading, data }: Props) {
  if (loading && !data) {
    return <Skeleton />;
  }
  if (!data) return null;

  if (data.is_playlist) {
    return <PlaylistView data={data} />;
  }
  return <SingleVideoView data={data} />;
}

function Skeleton() {
  return (
    <div className="card overflow-hidden text-left">
      <div className="grid md:grid-cols-[minmax(0,360px)_1fr] md:items-start">
        <div className="relative aspect-video w-full shrink-0 skeleton" />
        <div className="p-6 space-y-3">
          <div className="h-5 w-3/4 rounded skeleton" />
          <div className="h-4 w-1/2 rounded skeleton" />
          <div className="h-10 w-full rounded skeleton mt-4" />
          <div className="h-10 w-full rounded skeleton" />
          <div className="h-10 w-full rounded skeleton" />
        </div>
      </div>
    </div>
  );
}

function SingleVideoView({ data }: { data: InfoResponse }) {
  const sortedFormats = useMemo(() => {
    const order: Record<string, number> = { merged: 0, video: 1, audio: 2 };
    return [...data.formats].sort((a, b) => {
      const k = (order[a.kind] ?? 9) - (order[b.kind] ?? 9);
      if (k !== 0) return k;
      const ah = parseInt(a.label.match(/(\d+)p/)?.[1] || "0", 10);
      const bh = parseInt(b.label.match(/(\d+)p/)?.[1] || "0", 10);
      return bh - ah;
    });
  }, [data.formats]);

  return (
    <div className="card overflow-hidden text-left">
      <div className="grid md:grid-cols-[minmax(0,360px)_1fr] md:items-start">
        {/* Keep a strict 16:9 box; do not stretch with the right column (that caused object-cover to zoom/crop). */}
        <div className="relative aspect-video w-full max-h-[60vh] shrink-0 self-start overflow-hidden bg-muted md:max-h-none">
          {data.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={buildThumbnailUrl(data.id)}
              alt=""
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-primary/5" />
          )}
          <span className="absolute top-3 left-3 z-10 pill-violet capitalize">
            <Tag className="h-3 w-3" />
            {data.platform}
          </span>
          {data.duration ? (
            <span className="pill absolute bottom-3 right-3 z-10 bg-foreground/85 text-white">
              <Clock className="h-3 w-3" />
              {formatDuration(data.duration)}
            </span>
          ) : null}
        </div>
        <div className="p-6 md:p-7">
          <h3 className="line-clamp-3 text-xl font-bold leading-snug text-foreground md:text-2xl">
            {data.title}
          </h3>
          {data.uploader && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <User className="h-3.5 w-3.5" />
              {data.uploader}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="pill-emerald">
              <Zap className="h-3 w-3" />
              Ready
            </span>
            <span className="pill-sky">No watermark</span>
            <span className="pill-amber">100% free</span>
          </div>

          <div className="mt-6 space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Choose a format
            </h4>
            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
              {sortedFormats.map((f) => (
                <FormatRow key={f.format_id} item={f} sessionId={data.id} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FormatRow({ item, sessionId }: { item: FormatItem; sessionId: string }) {
  const isAudio = item.kind === "audio";
  const Icon = isAudio ? Music2 : FileVideo;
  const [downloading, setDownloading] = useState(false);
  const proxyUrl = buildProxyUrl(sessionId, item.format_id);
  const downloadHref = item.direct_url ?? proxyUrl;
  const isProxy = item.needs_proxy || !item.direct_url;

  function handleClick() {
    setDownloading(true);
    setTimeout(() => setDownloading(false), 1500);
  }

  return (
    <div className="flex items-center gap-3 px-4 py-3.5 transition hover:bg-muted/80 sm:gap-4 sm:px-5">
      <span
        className={`inline-flex h-9 w-9 flex-none items-center justify-center rounded-lg ${
          isAudio ? "bg-amber-100 text-amber-700" : "bg-primary/15 text-primary"
        }`}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="flex-1 min-w-0">
        <div className="truncate text-sm font-semibold text-foreground">
          {item.label}
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          {item.filesize ? <span>{formatBytes(item.filesize)}</span> : null}
          {item.resolution && (
            <>
              {item.filesize && <span className="text-border">.</span>}
              <span>{item.resolution}</span>
            </>
          )}
          {!isProxy && (
            <>
              <span className="text-border">.</span>
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <Zap className="h-3 w-3" /> direct CDN
              </span>
            </>
          )}
          {isProxy && (
            <>
              <span className="text-border">.</span>
              <span className="text-primary">via fast proxy</span>
            </>
          )}
        </div>
      </div>
      <a
        href={downloadHref}
        download
        target={isProxy ? undefined : "_blank"}
        rel="noopener"
        onClick={handleClick}
        className="inline-flex flex-none items-center gap-1.5 rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
      >
        {downloading ? (
          <>
            <Download className="h-4 w-4 animate-pulse" /> Starting
          </>
        ) : (
          <>
            <Download className="h-4 w-4" /> Download
          </>
        )}
      </a>
    </div>
  );
}

function PlaylistView({ data }: { data: InfoResponse }) {
  const items = data.entries ?? [];
  return (
    <div className="card text-left p-6 md:p-8">
      <span className="pill-violet">Playlist</span>
      <h3 className="mt-3 font-heading text-xl font-bold text-foreground md:text-2xl">
        {data.title}
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        {items.length} videos detected. Click any item to resolve and
        download.
      </p>
      <ul className="mt-6 grid gap-3">
        {items.map((entry) => (
          <li
            key={entry.id || entry.url}
            className="flex items-center gap-3 rounded-2xl border border-border p-3"
          >
            {entry.thumbnail && entry.id ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={buildThumbnailUrl(data.id, entry.id)}
                alt=""
                decoding="async"
                className="h-14 w-24 flex-none rounded-lg bg-muted object-cover"
              />
            ) : entry.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={entry.thumbnail}
                alt=""
                decoding="async"
                className="h-14 w-24 flex-none rounded-lg bg-muted object-cover"
              />
            ) : (
              <div className="h-14 w-24 flex-none rounded-lg bg-primary/5" />
            )}
            <div className="flex-1 min-w-0">
              <div className="truncate text-sm font-semibold text-foreground">
                {entry.title}
              </div>
              {entry.duration ? (
                <div className="text-xs text-muted-foreground">
                  {formatDuration(entry.duration)}
                </div>
              ) : null}
            </div>
            <a
              href={entry.url}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary/80"
            >
              Open <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

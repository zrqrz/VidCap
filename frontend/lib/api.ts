export type FormatKind = "video" | "audio" | "merged";

export interface FormatItem {
  format_id: string;
  label: string;
  ext: string;
  kind: FormatKind;
  resolution: string | null;
  fps: number | null;
  filesize: number | null;
  needs_proxy: boolean;
  direct_url: string | null;
}

export interface PlaylistEntry {
  id: string;
  url: string;
  title: string;
  duration: number | null;
  thumbnail: string | null;
}

export interface InfoResponse {
  id: string;
  title: string;
  uploader: string | null;
  duration: number | null;
  thumbnail: string | null;
  platform: string;
  is_playlist: boolean;
  entries: PlaylistEntry[] | null;
  formats: FormatItem[];
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function resolveVideo(url: string): Promise<InfoResponse> {
  const res = await fetch("/api/info", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (typeof data?.detail === "string") detail = data.detail;
      else if (Array.isArray(data?.detail) && data.detail.length > 0) {
        detail = data.detail[0]?.msg || detail;
      }
    } catch {}
    throw new ApiError(detail, res.status);
  }
  return res.json();
}

export function buildProxyUrl(id: string, format_id: string): string {
  const params = new URLSearchParams({ id, format_id });
  return `/api/proxy?${params.toString()}`;
}

/** Same-origin thumbnail proxy (adds Referer / UA server-side for hotlink-safe loading). */
export function buildThumbnailUrl(id: string, entryId?: string | null): string {
  const params = new URLSearchParams({ id });
  if (entryId) params.set("entry_id", entryId);
  return `/api/thumbnail?${params.toString()}`;
}

export function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(n >= 100 ? 0 : 1)} ${units[i]}`;
}

export function formatDuration(seconds: number | null): string {
  if (!seconds || seconds <= 0) return "";
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

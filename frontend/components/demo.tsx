"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Play, ChevronRight, Loader2 } from "lucide-react";

import { DownloadPanel } from "@/components/DownloadPanel";
import { resolveVideo, type InfoResponse, ApiError } from "@/lib/api";

export function Demo() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<InfoResponse | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await resolveVideo(url.trim());
      setData(res);
      setTimeout(() => {
        document.getElementById("demo-result")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 50);
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Something went wrong";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  const showPanel = loading || data;

  return (
    <section
      className="relative scroll-mt-28 px-4 py-24 md:scroll-mt-32"
      id="demo"
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[200px]" />

      <div className="relative z-10 mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2">
            <Play className="h-4 w-4 text-primary" />
            <span className="text-sm text-muted-foreground">Live Demo</span>
          </div>
          <h2 className="mb-4 font-heading text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Paste a Link, Try It Now
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            No signup required. Paste any video link to experience the power
            instantly
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-2xl border border-border bg-card p-6 lg:p-8"
        >
          <form onSubmit={handleSubmit}>
            <div className="mb-8 flex flex-col gap-4 sm:flex-row">
              <div className="relative flex-1">
                <Input
                  type="url"
                  required
                  inputMode="url"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Paste video URL, e.g.: https://www.youtube.com/watch?v=..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="h-14 border-border bg-secondary px-6 text-lg"
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="h-14 bg-primary px-8 text-lg hover:bg-primary/90"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Analyze Video
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </div>
          </form>

          {error && (
            <div className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              <strong className="font-semibold">Could not resolve:</strong>{" "}
              {error}
            </div>
          )}

          {showPanel && (
            <div id="demo-result">
              <DownloadPanel loading={loading} data={data} />
            </div>
          )}

          {!showPanel && !error && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary">
                <Download className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">
                Paste a video URL to get started
              </p>
              <p className="mt-2 text-sm text-muted-foreground/60">
                Supports YouTube, TikTok, Instagram, Twitter & 1800+ platforms
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

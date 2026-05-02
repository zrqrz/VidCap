"use client";

import { motion } from "framer-motion";
import {
  Download,
  Brain,
  Network,
  MessageSquare,
  FileText,
  Sparkles,
  Zap,
  CheckCircle2,
} from "lucide-react";

const features = [
  {
    icon: Download,
    title: "Multi-Platform Download",
    description:
      "Built on yt-dlp, supports YouTube, TikTok, Instagram & 1800+ platforms. Get watermark-free videos without cookies.",
    highlights: ["Multiple Resolutions", "No Watermark", "Batch Processing"],
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    icon: Brain,
    title: "AI Video Summary",
    description:
      "Powered by DeepSeek AI to analyze subtitles and generate beautiful Markdown summaries with streaming output.",
    highlights: ["DeepSeek Powered", "Markdown Format", "Real-time Streaming"],
    gradient: "from-primary to-accent",
  },
  {
    icon: Network,
    title: "AI Mind Map Generator",
    description:
      "Auto-generate interactive mind maps from video content. Supports fullscreen, zoom, drag, and export to PNG/SVG.",
    highlights: ["Interactive View", "Zoom & Pan", "HD Export"],
    gradient: "from-green-500 to-emerald-500",
  },
  {
    icon: MessageSquare,
    title: "AI Video Q&A",
    description:
      "Ask any question about the video content. AI provides targeted answers based on subtitles for deeper learning.",
    highlights: ["Smart Q&A", "Context Aware", "Deep Learning"],
    gradient: "from-orange-500 to-amber-500",
  },
  {
    icon: FileText,
    title: "Subtitle Export",
    description:
      "Download subtitles in multiple formats including SRT, VTT, and TXT for easy organization and study.",
    highlights: ["Multi-Format", "One-Click Download", "Easy Organization"],
    gradient: "from-pink-500 to-rose-500",
  },
  {
    icon: Sparkles,
    title: "VIP Membership",
    description:
      "Free users get 3 AI summaries per day. VIP members enjoy unlimited access to all AI features.",
    highlights: [
      "Unlimited AI Usage",
      "Priority Processing",
      "Dedicated Support",
    ],
    gradient: "from-primary via-accent to-primary",
    isVip: true,
  },
];

export function Features() {
  return (
    <section className="relative scroll-mt-28 px-4 py-24 md:scroll-mt-32" id="features">
      <div className="pointer-events-none absolute left-0 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-primary/10 blur-[150px]" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-16 text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2">
            <Zap className="h-4 w-4 text-primary" />
            <span className="text-sm text-muted-foreground">Powerful Features</span>
          </div>
          <h2 className="mb-4 font-heading text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            More Than Just Downloads
            <br />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Your Intelligent Learning Assistant
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Transform video content into understandable, memorable knowledge with
            advanced AI
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`group relative rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/50 ${
                feature.isVip
                  ? "ring-1 ring-primary/30 md:col-span-2 lg:col-span-1"
                  : ""
              }`}
            >
              {feature.isVip && (
                <div className="absolute -top-3 left-6 rounded-full bg-gradient-to-r from-primary to-accent px-3 py-1 text-xs font-bold text-primary-foreground">
                  Upgrade Now
                </div>
              )}

              <div
                className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${feature.gradient}`}
              >
                <feature.icon className="h-6 w-6 text-white" />
              </div>

              <h3 className="mb-3 font-heading text-xl font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>

              <div className="flex flex-wrap gap-2">
                {feature.highlights.map((highlight, i) => (
                  <div
                    key={i}
                    className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs text-muted-foreground"
                  >
                    <CheckCircle2 className="h-3 w-3 text-primary" />
                    {highlight}
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

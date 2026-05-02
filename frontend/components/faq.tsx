"use client";

import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";

const faqs = [
  {
    question: "Which platforms do you support for video downloads?",
    answer:
      "Built on the yt-dlp open-source project, we support 1800+ platforms including YouTube, TikTok, Instagram, Twitter/X, Facebook, Vimeo, Dailymotion, and many more. For platforms requiring special handling like TikTok, we have dedicated parsing modules to deliver watermark-free videos without cookies.",
  },
  {
    question: "How do the AI features work?",
    answer:
      "Our AI features are powered by DeepSeek large language models. When you analyze a video, the system extracts subtitles and sends them to our AI for analysis. The AI generates structured summaries, mind maps, and supports intelligent Q&A based on the video content. Results stream in real-time so you can see the analysis as it happens.",
  },
  {
    question: "What's the difference between Free and VIP?",
    answer:
      "Free users can download videos, choose multiple resolutions, and export subtitles, plus get 3 AI summaries per day. VIP members enjoy unlimited access to all AI features including summaries, mind maps, video Q&A, watermark-free downloads, and priority processing.",
  },
  {
    question: "Should I choose monthly or annual subscription?",
    answer:
      "If you're a regular user, the annual plan is the best value - you save 36% compared to monthly payments. Annual members also get priority tech support, early access to new features, dedicated support channels, and more exclusive benefits. Monthly is great if you want to try first.",
  },
  {
    question: "How do I export mind maps?",
    answer:
      "AI-generated mind maps are fully interactive - you can view fullscreen, zoom, and drag to explore. When you're satisfied with the result, export with one click to high-resolution PNG or vector SVG format. Perfect for notes, presentations, or sharing with others.",
  },
  {
    question: "What subtitle formats are supported?",
    answer:
      "We support multiple mainstream subtitle formats: SRT (most universal), VTT (web standard), and TXT (plain text). Choose the format that best fits your workflow for easy organization and study.",
  },
  {
    question: "How do I cancel my subscription?",
    answer:
      "You can cancel anytime in your account settings. After cancellation, your membership benefits remain active until the end of the current billing period. We offer a 7-day money-back guarantee - if you're not satisfied within 7 days of purchase, request a full refund.",
  },
  {
    question: "Are there any video size or length limits?",
    answer:
      "Both free and VIP users have no strict limits on video size or duration. For best service quality, we recommend single videos under 4 hours. Very long videos may take more time for AI analysis. VIP users enjoy priority processing for faster downloads and analysis.",
  },
];

export function FAQ() {
  return (
    <section
      className="relative scroll-mt-28 px-4 py-24 md:scroll-mt-32"
      id="faq"
    >
      <div className="relative z-10 mx-auto max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2">
            <HelpCircle className="h-4 w-4 text-primary" />
            <span className="text-sm text-muted-foreground">FAQ</span>
          </div>
          <h2 className="mb-4 font-heading text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Got Questions?
          </h2>
          <p className="text-lg text-muted-foreground">
            Here are the most common questions from our users
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="rounded-xl border border-border bg-card px-6 data-[state=open]:border-primary/30"
              >
                <AccordionTrigger className="py-5 text-left text-foreground hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="leading-relaxed text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}

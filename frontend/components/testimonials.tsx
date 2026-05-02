"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    content:
      "As a student, this tool saves me hours. The AI summary lets me quickly grasp video course content, and the mind map is perfect for revision!",
    author: "Sarah M.",
    role: "University Student",
    avatar: "S",
    rating: 5,
  },
  {
    content:
      "Content creation requires lots of research. The multi-platform support is amazing, watermark-free downloads are super convenient. The AI Q&A deepens my understanding.",
    author: "Creative Studio",
    role: "Content Creator",
    avatar: "C",
    rating: 5,
  },
  {
    content:
      "VIP membership is worth every penny! Unlimited AI summaries with mind map export have boosted my productivity by 10x. Highly recommend for video learners.",
    author: "James W.",
    role: "Product Manager",
    avatar: "J",
    rating: 5,
  },
  {
    content:
      "Upgraded to VIP right after trying the free version. The AI features are incredible, especially video Q&A - it's like having a tutor available 24/7.",
    author: "Dr. Emily L.",
    role: "Online Educator",
    avatar: "E",
    rating: 5,
  },
  {
    content:
      "Finally found a video downloader that actually works! Supports so many platforms, fast speeds, and AI features are the cherry on top. Annual plan is great value.",
    author: "Tech Enthusiast",
    role: "Software Developer",
    avatar: "T",
    rating: 5,
  },
  {
    content:
      "The subtitle export feature is incredibly useful. Combined with AI summaries, I can quickly organize video notes. Essential tool for my research!",
    author: "Alex R.",
    role: "Graduate Researcher",
    avatar: "A",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section
      className="relative scroll-mt-28 overflow-hidden px-4 py-24 md:scroll-mt-32"
      id="testimonials"
    >
      <div className="pointer-events-none absolute bottom-0 left-1/4 h-[500px] w-[500px] rounded-full bg-accent/10 blur-[150px]" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-16 text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2">
            <Star className="h-4 w-4 fill-primary text-primary" />
            <span className="text-sm text-muted-foreground">Testimonials</span>
          </div>
          <h2 className="mb-4 font-heading text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Loved by 100K+ Users
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Here&apos;s what our community has to say
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/30"
            >
              <Quote className="mb-4 h-8 w-8 text-primary/30" />

              <div className="mb-4 flex gap-1">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                ))}
              </div>

              <p className="mb-6 leading-relaxed text-foreground">
                &ldquo;{testimonial.content}&rdquo;
              </p>

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-semibold text-white">
                  {testimonial.avatar}
                </div>
                <div>
                  <div className="font-medium text-foreground">
                    {testimonial.author}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {testimonial.role}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

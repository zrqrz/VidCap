"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export function CTA() {
  return (
    <section className="relative px-4 py-24">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/5 via-primary/10 to-background" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="relative z-10 mx-auto max-w-4xl"
      >
        <div className="relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/20 via-card to-accent/10 p-8 text-center md:p-12 lg:p-16">
          <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-primary/20 blur-[100px]" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-accent/20 blur-[100px]" />

          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/20 px-4 py-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                Limited Time Offer
              </span>
            </div>

            <h2 className="mb-4 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl lg:text-5xl">
              Start Today, Experience Free
            </h2>
            <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground">
              Sign up now for a{" "}
              <span className="font-semibold text-primary">7-day VIP trial</span>
              , experience all AI features, no credit card required
            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                className="group bg-primary px-10 py-7 text-lg hover:bg-primary/90"
                asChild
              >
                <a href="#demo">
                  Sign Up Free
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </a>
              </Button>
              <p className="text-sm text-muted-foreground">
                Join <span className="font-medium text-foreground">100K+</span>{" "}
                users today
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

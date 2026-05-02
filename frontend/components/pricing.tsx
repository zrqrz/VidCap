"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Check, X, Crown, Zap, ArrowRight } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for casual users",
    features: [
      { text: "Video Download", included: true },
      { text: "Multiple Resolutions", included: true },
      { text: "Subtitle Export", included: true },
      { text: "3 AI Summaries/Day", included: true, highlight: "Daily Limit" },
      { text: "AI Mind Maps", included: false },
      { text: "AI Video Q&A", included: false },
      { text: "Watermark-Free Download", included: false },
      { text: "Priority Processing", included: false },
    ],
    cta: "Get Started Free",
    popular: false,
  },
  {
    name: "VIP Monthly",
    price: "$9",
    period: "/month",
    description: "Unlock all AI features",
    features: [
      { text: "Video Download", included: true },
      { text: "Multiple Resolutions", included: true },
      { text: "Subtitle Export", included: true },
      { text: "Unlimited AI Summaries", included: true, highlight: "Unlimited" },
      { text: "AI Mind Maps", included: true },
      { text: "AI Video Q&A", included: true },
      { text: "Watermark-Free Download", included: true },
      { text: "Priority Processing", included: true },
    ],
    cta: "Subscribe Now",
    popular: true,
  },
  {
    name: "Annual Plan",
    price: "$69",
    period: "/year",
    originalPrice: "$108",
    description: "Best value choice",
    features: [
      { text: "All VIP Features Included", included: true },
      { text: "Save 36%", included: true, highlight: "Best Value" },
      { text: "Priority Tech Support", included: true },
      { text: "Early Access to New Features", included: true },
      { text: "Dedicated Support Channel", included: true },
      { text: "Team Collaboration", included: true },
      { text: "API Access", included: true },
      { text: "Data Export", included: true },
    ],
    cta: "Subscribe Now",
    popular: false,
    bestValue: true,
  },
];

export function Pricing() {
  return (
    <section
      className="relative scroll-mt-28 px-4 py-24 md:scroll-mt-32"
      id="pricing"
    >
      <div className="pointer-events-none absolute right-0 top-0 h-[600px] w-[600px] rounded-full bg-accent/10 blur-[150px]" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-16 text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-2">
            <Crown className="h-4 w-4 text-primary" />
            <span className="text-sm text-muted-foreground">Pricing Plans</span>
          </div>
          <h2 className="mb-4 font-heading text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Choose Your Plan
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Start free, upgrade anytime to unlock all AI features
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3 lg:gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative rounded-2xl border bg-card p-6 transition-all duration-300 lg:p-8 ${
                plan.popular
                  ? "scale-105 border-primary ring-2 ring-primary/20"
                  : plan.bestValue
                    ? "border-accent ring-1 ring-accent/20"
                    : "border-border hover:border-muted-foreground/30"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-gradient-to-r from-primary to-accent px-4 py-1.5 text-sm font-bold text-primary-foreground">
                  <Zap className="h-4 w-4" />
                  Most Popular
                </div>
              )}
              {plan.bestValue && (
                <div className="absolute -top-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-gradient-to-r from-accent to-green-500 px-4 py-1.5 text-sm font-bold text-white">
                  <Crown className="h-4 w-4" />
                  Best Value
                </div>
              )}

              <div className="mb-6 text-center">
                <h3 className="mb-2 font-heading text-xl font-semibold text-foreground">
                  {plan.name}
                </h3>
                <p className="mb-4 text-sm text-muted-foreground">
                  {plan.description}
                </p>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="font-heading text-4xl font-bold text-foreground lg:text-5xl">
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                {plan.originalPrice && (
                  <div className="mt-1 text-sm text-muted-foreground line-through">
                    {plan.originalPrice}
                  </div>
                )}
              </div>

              <ul className="mb-8 space-y-3">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    {feature.included ? (
                      <Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    ) : (
                      <X className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground/50" />
                    )}
                    <span
                      className={`text-sm ${
                        feature.included
                          ? "text-foreground"
                          : "text-muted-foreground/50"
                      }`}
                    >
                      {feature.text}
                      {feature.highlight && (
                        <span
                          className={`ml-2 rounded px-1.5 py-0.5 text-xs ${
                            feature.highlight === "Unlimited" ||
                            feature.highlight === "Best Value"
                              ? "bg-primary/20 text-primary"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {feature.highlight}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>

              <Button
                className={`group w-full py-6 text-lg ${
                  plan.popular
                    ? "bg-primary hover:bg-primary/90"
                    : plan.bestValue
                      ? "bg-accent text-accent-foreground hover:bg-accent/90"
                      : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                }`}
                asChild
              >
                <a href={plan.popular || plan.bestValue ? "#" : "#demo"}>
                  {plan.cta}
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </a>
              </Button>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-muted-foreground">
            7-Day Money Back Guarantee · Secure Payment · Cancel Anytime
          </p>
        </motion.div>
      </div>
    </section>
  );
}

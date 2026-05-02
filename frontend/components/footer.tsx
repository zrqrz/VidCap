"use client";

import { Download, Github, Twitter, Mail } from "lucide-react";

const footerLinks = {
  Product: ["Features", "Pricing", "Changelog", "API Docs"],
  Support: ["Help Center", "Tutorials", "FAQ", "Contact Us"],
  Company: ["About Us", "Privacy Policy", "Terms of Service", "User Agreement"],
  Resources: ["Blog", "Developers", "Partners", "Media Kit"],
};

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-6">
          <div className="col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent">
                <Download className="h-5 w-5 text-white" />
              </div>
              <span className="font-heading text-xl font-bold text-foreground">
                Vidcap
              </span>
            </div>
            <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
              Intelligent video download & AI analysis tool.
              <br />
              Learn smarter, not harder.
            </p>
            <p className="mb-6 max-w-sm text-xs leading-relaxed text-muted-foreground">
              Disclaimer: Vidcap is for personal, lawful use only. Respect
              copyright and platform terms. You are responsible for content you
              download.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="#"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="mb-4 font-semibold text-foreground">{category}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 md:flex-row">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Vidcap. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a
              href="#"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Terms of Service
            </a>
            <a
              href="#"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Cookie Settings
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

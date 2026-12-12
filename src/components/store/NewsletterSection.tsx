"use client";

import * as React from "react";
import { Mail, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { toast } from "@/lib/stores/toast.store";

export function NewsletterSection() {
  const [email, setEmail] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Invalid email", "Please enter a valid email address.");
      return;
    }
    setSubmitted(true);
    setEmail("");
    toast.success("Subscribed to Atelier Journal", "You will receive seasonal releases and private previews.");
  };

  return (
    <section className="border-t border-[var(--color-border)] bg-[var(--color-surface-muted)]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:px-8">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
            <Mail className="h-3.5 w-3.5" />
            The Atelier Dispatch
          </span>
          <h2 className="mt-2 text-3xl font-normal text-[var(--color-ink)] sm:text-4xl">
            Quiet releases, studio notes &amp; early access.
          </h2>
          <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
            A thoughtful monthly dispatch on new material drops, restocks, and limited objects. No spam, ever.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 flex-1 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-4 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
          />
          <Button type="submit" size="lg" className="h-11 shrink-0">
            {submitted ? "Subscribed" : "Subscribe"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </section>
  );
}

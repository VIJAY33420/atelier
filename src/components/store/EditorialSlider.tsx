"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProductImage } from "@/components/ui/ProductImage";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface SlideItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  image: string;
  tag: string;
}

const SLIDES: SlideItem[] = [
  {
    id: "apparel",
    eyebrow: "Editorial Highlight · 01",
    title: "Merino Outerwear & Cashmere Layers",
    description:
      "Tailored double-faced wool overcoats, waxed field jackets, and 2-ply Mongolian cashmere engineered for cold-weather texture.",
    ctaLabel: "Shop Apparel",
    ctaHref: "/categories/apparel",
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1400&q=85",
    tag: "Apparel",
  },
  {
    id: "footwear",
    eyebrow: "Editorial Highlight · 02",
    title: "Hand-Stitched Italian Footwear",
    description:
      "Full-grain nappa leather cupsole sneakers and storm-welted French box calfskin Chelsea boots crafted to age gracefully.",
    ctaLabel: "Explore Footwear",
    ctaHref: "/categories/footwear",
    image:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1400&q=85",
    tag: "Footwear",
  },
  {
    id: "accessories",
    eyebrow: "Editorial Highlight · 03",
    title: "Tuscan Leather & Mechanical Timepieces",
    description:
      "Vegetable-tanned everyday totes, ballistic travel duffels, and 38mm sapphire-crystal automatic watches.",
    ctaLabel: "Browse Accessories",
    ctaHref: "/categories/accessories",
    image:
      "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1400&q=85",
    tag: "Accessories",
  },
  {
    id: "home-living",
    eyebrow: "Editorial Highlight · 04",
    title: "Stoneware Ceramics & Warm Lighting",
    description:
      "Wheel-thrown mineral-glazed tea vessels, carved travertine lamps, and stonewashed Belgian flax linen textiles.",
    ctaLabel: "Discover Living",
    ctaHref: "/categories/home-living",
    image:
      "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1400&q=85",
    tag: "Home & Living",
  },
];

export function EditorialSlider() {
  const [active, setActive] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  const next = React.useCallback(() => {
    setActive((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prev = React.useCallback(() => {
    setActive((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  React.useEffect(() => {
    if (paused) return;
    const timer = setInterval(next, 4500);
    return () => clearInterval(timer);
  }, [paused, next]);

  return (
    <section
      aria-label="Featured collections slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="border-b border-[var(--color-border)] bg-[var(--color-bg)] py-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xs">
          {/* Slides Track */}
          <div
            className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${active * 100}%)` }}
          >
            {SLIDES.map((slide) => (
              <div
                key={slide.id}
                className="grid min-w-full grid-cols-1 items-center lg:grid-cols-12"
              >
                <div className="order-2 space-y-5 p-8 sm:p-10 lg:order-1 lg:col-span-6 lg:p-12">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
                      {slide.eyebrow}
                    </span>
                    <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-ink-muted)]">
                      {slide.tag}
                    </span>
                  </div>

                  <h2 className="text-3xl font-normal leading-tight text-[var(--color-ink)] sm:text-4xl">
                    {slide.title}
                  </h2>

                  <p className="max-w-lg text-sm leading-relaxed text-[var(--color-ink-muted)]">
                    {slide.description}
                  </p>

                  <div className="pt-1">
                    <Link href={slide.ctaHref}>
                      <Button size="md">
                        {slide.ctaLabel}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="order-1 aspect-[16/10] w-full overflow-hidden bg-[var(--color-surface-muted)] lg:order-2 lg:col-span-6 lg:aspect-[16/11]">
                  <ProductImage src={slide.image} alt={slide.title} />
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Controls Bar */}
          <div className="flex items-center justify-between border-t border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-3.5 sm:px-8">
            <div className="flex items-center gap-2">
              {SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                  onClick={() => setActive(idx)}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300 cursor-pointer",
                    active === idx
                      ? "w-8 bg-[var(--color-primary)]"
                      : "w-2 bg-[var(--color-border-strong)] hover:bg-[var(--color-ink-subtle)]"
                  )}
                />
              ))}
              <span className="ml-2 text-xs font-medium text-[var(--color-ink-subtle)] tabular-nums">
                0{active + 1} / 0{SLIDES.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-muted)] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-muted)] cursor-pointer"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

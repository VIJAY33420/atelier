"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const BRAND_LETTERS = ["A", "T", "E", "L", "I", "E", "R"];

interface FloatingPiece {
  id: string;
  title: string;
  brand: string;
  image?: string;
  kind: "photo" | "brand";
  badgeText?: string;
  positionClass: string;
  motionClass: string;
  delay: string;
}

const FLOATING_PIECES: FloatingPiece[] = [
  {
    id: "overcoat",
    title: "Merino Overcoat",
    brand: "ATELIER STUDIO",
    image:
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=320&q=75",
    kind: "photo",
    positionClass: "left-[5%] top-[10%] sm:left-[7%] sm:top-[12%]",
    motionClass: "animate-atelier-jump-left",
    delay: "0ms",
  },
  {
    id: "sneakers",
    title: "Nappa Sneakers",
    brand: "VELOCE",
    image:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=320&q=75",
    kind: "photo",
    positionClass: "right-[5%] top-[11%] sm:right-[8%] sm:top-[12%]",
    motionClass: "animate-atelier-jump-right",
    delay: "220ms",
  },
  {
    id: "cashmere",
    title: "Cashmere Knit",
    brand: "NORDIC LOOM",
    image:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=320&q=75",
    kind: "photo",
    positionClass: "left-[4%] top-[44%] hidden md:block lg:left-[8%]",
    motionClass: "animate-atelier-jump-bottom",
    delay: "420ms",
  },
  {
    id: "tote",
    title: "Leather Tote",
    brand: "ATELIER STUDIO",
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=320&q=75",
    kind: "photo",
    positionClass: "right-[4%] top-[45%] hidden md:block lg:right-[8%]",
    motionClass: "animate-atelier-jump-top",
    delay: "350ms",
  },
  {
    id: "watch",
    title: "Bauhaus Watch",
    brand: "CHRONOS LAB",
    image:
      "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=320&q=75",
    kind: "photo",
    positionClass: "left-[7%] bottom-[12%] sm:left-[11%] sm:bottom-[12%]",
    motionClass: "animate-atelier-jump-bottom",
    delay: "150ms",
  },
  {
    id: "oxford",
    title: "Selvedge Shirt",
    brand: "KURO CRAFT",
    image:
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=320&q=75",
    kind: "photo",
    positionClass: "right-[7%] bottom-[13%] sm:right-[11%] sm:bottom-[12%]",
    motionClass: "animate-atelier-jump-right",
    delay: "520ms",
  },
  {
    id: "brand-nordic",
    title: "NORDIC LOOM",
    brand: "KNITWEAR & LINEN",
    badgeText: "NL",
    kind: "brand",
    positionClass: "left-[28%] top-[7%] hidden sm:block",
    motionClass: "animate-atelier-jump-top",
    delay: "280ms",
  },
  {
    id: "brand-veloce",
    title: "VELOCE MILANO",
    brand: "ITALIAN FOOTWEAR",
    badgeText: "VL",
    kind: "brand",
    positionClass: "right-[27%] top-[8%] hidden sm:block",
    motionClass: "animate-atelier-jump-left",
    delay: "620ms",
  },
  {
    id: "brand-kuro",
    title: "KURO CRAFT",
    brand: "SELVEDGE & CLAY",
    badgeText: "KC",
    kind: "brand",
    positionClass: "left-[26%] bottom-[8%] hidden sm:block",
    motionClass: "animate-atelier-jump-left",
    delay: "480ms",
  },
  {
    id: "brand-chronos",
    title: "CHRONOS LAB",
    brand: "OBJECTS & OPTICS",
    badgeText: "CL",
    kind: "brand",
    positionClass: "right-[26%] bottom-[8%] hidden sm:block",
    motionClass: "animate-atelier-jump-bottom",
    delay: "740ms",
  },
];

function getStageLabel(percent: number): string {
  if (percent < 30) return "Preparing Materials";
  if (percent < 65) return "Curating Collection";
  if (percent < 98) return "Opening Studio";
  return "Welcome";
}

export function Preloader() {
  const [phase, setPhase] = React.useState<"loading" | "splitting" | "done">("loading");
  const [percent, setPercent] = React.useState(0);

  const triggerExit = React.useCallback(() => {
    setPhase((prev) => (prev === "loading" ? "splitting" : prev));
  }, []);

  React.useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setPercent(100);
      setPhase("done");
      return;
    }

    const start = performance.now();
    const duration = 3100;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setPercent(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const exitTimer = setTimeout(() => {
      setPhase("splitting");
    }, 3300);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(exitTimer);
    };
  }, []);

  React.useEffect(() => {
    if (phase !== "splitting") return;
    const t = setTimeout(() => setPhase("done"), 900);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === "done") return null;

  const isSplitting = phase === "splitting";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "fixed inset-0 z-[100] overflow-hidden",
        isSplitting && "pointer-events-none"
      )}
    >
      {/* Trailing Bronze Accent Reveal Shutters */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-1/2 bg-[#9a5b25] transition-transform duration-700 delay-100 ease-[cubic-bezier(0.77,0,0.175,1)]",
          isSplitting && "-translate-y-full"
        )}
      />
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 h-1/2 bg-[#9a5b25] transition-transform duration-700 delay-100 ease-[cubic-bezier(0.77,0,0.175,1)]",
          isSplitting && "translate-y-full"
        )}
      />

      {/* Primary Obsidian Curtain Shutters */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-1/2 bg-[#141311] transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)]",
          isSplitting && "-translate-y-full"
        )}
      />
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 h-1/2 bg-[#141311] transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)]",
          isSplitting && "translate-y-full"
        )}
      />

      {/* Center Seam Light Beam */}
      <div
        className={cn(
          "absolute left-0 right-0 top-1/2 z-20 h-[1px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#e6c39c] to-transparent transition-all duration-500",
          isSplitting ? "scale-x-100 opacity-0" : "scale-x-0 opacity-100"
        )}
      />

      {/* Architectural Frame + 4 Corner Brackets */}
      <div
        className={cn(
          "pointer-events-none absolute inset-4 z-10 transition-all duration-500 sm:inset-8",
          isSplitting && "scale-105 opacity-0"
        )}
      >
        <div className="h-full w-full rounded-[var(--radius-xl)] border border-white/10" />
        <span className="animate-atelier-fade absolute -left-0.5 -top-0.5 h-5 w-5 rounded-tl-md border-l-2 border-t-2 border-[#c78d52]/70" />
        <span className="animate-atelier-fade absolute -right-0.5 -top-0.5 h-5 w-5 rounded-tr-md border-r-2 border-t-2 border-[#c78d52]/70" />
        <span className="animate-atelier-fade absolute -bottom-0.5 -left-0.5 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-[#c78d52]/70" />
        <span className="animate-atelier-fade absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-br-md border-b-2 border-r-2 border-[#c78d52]/70" />
      </div>

      {/* Omni-Directional Jumping Clothes & Brand Cards */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-400",
          isSplitting && "opacity-0"
        )}
      >
        {FLOATING_PIECES.map((piece) => (
          <div
            key={piece.id}
            style={{ animationDelay: piece.delay }}
            className={cn("absolute", piece.positionClass, piece.motionClass)}
          >
            {piece.kind === "photo" && piece.image ? (
              <div className="flex items-center gap-2.5 rounded-[var(--radius-lg)] border border-[#c78d52]/35 bg-[#1e1c19]/90 p-1.5 pr-3 shadow-[0_14px_30px_rgba(0,0,0,0.55)] backdrop-blur-md">
                <div className="h-12 w-10 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-zinc-800 sm:h-14 sm:w-12">
                  <img
                    src={piece.image}
                    alt={piece.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="text-left">
                  <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-[#e6c39c]">
                    {piece.brand}
                  </span>
                  <span className="block whitespace-nowrap text-xs font-medium text-[#faf9f6]">
                    {piece.title}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2.5 rounded-full border border-white/20 bg-[#1e1c19]/85 px-3.5 py-2 shadow-[0_12px_26px_rgba(0,0,0,0.45)] backdrop-blur-md">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#c78d52]/50 bg-[#9a5b25]/25 font-display text-xs text-[#e6c39c]">
                  {piece.badgeText}
                </span>
                <div className="text-left">
                  <span className="block whitespace-nowrap text-[11px] font-semibold tracking-[0.18em] text-[#faf9f6]">
                    {piece.title}
                  </span>
                  <span className="block text-[9px] uppercase tracking-[0.16em] text-zinc-400">
                    {piece.brand}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Center Stage */}
      <div
        className={cn(
          "relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center transition-all duration-500 ease-out",
          isSplitting && "scale-95 opacity-0"
        )}
      >
        <div className="animate-atelier-breathe pointer-events-none absolute h-64 w-64 rounded-full bg-[#c78d52]/18 blur-3xl" />

        {/* Triple-Layer Kinetic Crest */}
        <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
          <div className="animate-atelier-orbit-reverse absolute inset-0 rounded-full border border-dashed border-white/15">
            <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white/50" />
          </div>

          <div className="animate-atelier-orbit absolute inset-2.5 rounded-full border border-white/10">
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#e6c39c] shadow-[0_0_12px_#c78d52]" />
          </div>

          <svg viewBox="0 0 76 76" className="h-14 w-14 sm:h-16 sm:w-16" fill="none">
            <rect
              x="6"
              y="6"
              width="64"
              height="64"
              rx="16"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <rect
              x="6"
              y="6"
              width="64"
              height="64"
              rx="16"
              stroke="#c78d52"
              strokeWidth="1.75"
              className="animate-atelier-draw"
            />
            <polygon
              points="38,12 64,38 38,64 12,38"
              stroke="rgba(230,195,156,0.35)"
              strokeWidth="1"
              className="animate-atelier-draw"
            />
          </svg>

          <span className="animate-atelier-fade absolute font-display text-2xl text-[#faf9f6] sm:text-3xl">
            A
          </span>
        </div>

        {/* Staggered Kinetic Wordmark with Shimmer */}
        <div className="mt-5 overflow-hidden sm:mt-6">
          <p className="flex items-center justify-center gap-2 font-display text-4xl sm:gap-3 sm:text-6xl">
            {BRAND_LETTERS.map((letter, idx) => (
              <span
                key={`${letter}-${idx}`}
                className="animate-atelier-letter animate-atelier-shimmer"
                style={{ animationDelay: `${120 + idx * 55}ms, ${550 + idx * 40}ms` }}
              >
                {letter}
              </span>
            ))}
          </p>
        </div>

        {/* Expanding Ornamental Divider */}
        <div className="animate-atelier-expand-x mt-3 flex w-44 items-center gap-2 sm:mt-4 sm:w-48">
          <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#c78d52]/70" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#e6c39c]" />
          <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#c78d52]/70" />
        </div>

        {/* Tracking-In Editorial Tagline */}
        <p className="animate-atelier-tracking mt-3 text-[10px] font-medium uppercase text-zinc-400 sm:text-[11px]">
          Tailored Form · Tactile Living
        </p>

        {/* Progress Bar + Live Stage Ticker */}
        <div className="mt-6 w-60 space-y-2 sm:mt-8 sm:w-72">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/15">
            <div className="animate-atelier-progress h-full w-full bg-gradient-to-r from-[#9a5b25] via-[#e6c39c] to-[#faf9f6]" />
          </div>
          <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-[0.22em] text-zinc-400 tabular-nums">
            <span>{getStageLabel(percent)}</span>
            <span className="text-[#e6c39c]">{String(percent).padStart(2, "0")}%</span>
          </div>
        </div>
      </div>

      {/* Skip Pill */}
      <button
        type="button"
        onClick={triggerExit}
        className={cn(
          "absolute bottom-5 right-6 z-20 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-medium uppercase tracking-widest text-zinc-300 backdrop-blur-xs transition-all hover:border-[#c78d52]/70 hover:bg-white/10 hover:text-white cursor-pointer sm:bottom-8 sm:right-8",
          isSplitting && "opacity-0"
        )}
      >
        Skip
      </button>
    </div>
  );
}

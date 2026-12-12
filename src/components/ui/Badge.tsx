import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: "neutral" | "info" | "warning" | "success" | "danger" | "accent";
}

const toneClasses: Record<NonNullable<BadgeProps["tone"]>, string> = {
  neutral: "bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] border-[var(--color-border)]",
  info: "bg-sky-50 text-sky-800 border-sky-200",
  warning: "bg-[var(--color-warning-soft)] text-[var(--color-warning)] border-amber-200",
  success: "bg-[var(--color-success-soft)] text-[var(--color-success)] border-emerald-200",
  danger: "bg-[var(--color-danger-soft)] text-[var(--color-danger)] border-red-200",
  accent: "bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-amber-200/80",
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}

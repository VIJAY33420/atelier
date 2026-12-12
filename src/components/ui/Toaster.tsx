"use client";

import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useToastStore } from "@/lib/stores/toast.store";
import { cn } from "@/lib/utils";

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          role="status"
          className={cn(
            "flex items-start gap-3 rounded-[var(--radius-lg)] border bg-[var(--color-surface)] p-4 shadow-md transition-all",
            item.tone === "success" && "border-emerald-200",
            item.tone === "error" && "border-red-200",
            item.tone === "info" && "border-[var(--color-border-strong)]"
          )}
        >
          {item.tone === "success" && (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
          )}
          {item.tone === "error" && (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-danger)]" />
          )}
          {item.tone === "info" && (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--color-ink)]">{item.title}</p>
            {item.description && (
              <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{item.description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismiss(item.id)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-[var(--color-ink-subtle)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}

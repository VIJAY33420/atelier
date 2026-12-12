import { CheckCircle2, Clock, RotateCcw, Truck, XCircle } from "lucide-react";
import { STATUS_METADATA, type OrderStatus } from "@/lib/order-status";
import { formatDateTime } from "@/lib/utils";
import type { StatusHistoryEntryDTO } from "@/types";

function getTimelineIcon(status: OrderStatus) {
  switch (status) {
    case "DELIVERED":
      return <CheckCircle2 className="h-4 w-4 text-[var(--color-success)]" />;
    case "SHIPPED":
      return <Truck className="h-4 w-4 text-sky-700" />;
    case "CANCELLED":
    case "REJECTED":
    case "RETURN_REJECTED":
      return <XCircle className="h-4 w-4 text-[var(--color-danger)]" />;
    case "RETURN_REQUESTED":
    case "RETURNED":
      return <RotateCcw className="h-4 w-4 text-[var(--color-warning)]" />;
    default:
      return <Clock className="h-4 w-4 text-[var(--color-accent)]" />;
  }
}

export function OrderTimeline({ history }: { history: StatusHistoryEntryDTO[] }) {
  const ordered = [...history].reverse();

  return (
    <ol className="space-y-4">
      {ordered.map((entry, idx) => {
        const meta = STATUS_METADATA[entry.status];
        return (
          <li
            key={`${entry.status}-${entry.timestamp}-${idx}`}
            className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3.5"
          >
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface)] border border-[var(--color-border)]">
              {getTimelineIcon(entry.status)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--color-ink)]">
                  {meta?.label || entry.status}
                </span>
                <span className="text-xs text-[var(--color-ink-subtle)]">
                  {formatDateTime(entry.timestamp)}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                {meta?.description}
              </p>
              {entry.reason && (
                <p className="mt-1.5 rounded bg-[var(--color-surface)] px-2.5 py-1.5 text-xs text-[var(--color-ink)] border border-[var(--color-border)]">
                  <span className="font-semibold">Note:</span> {entry.reason}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

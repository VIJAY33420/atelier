import { Badge } from "@/components/ui/Badge";
import { STATUS_METADATA, type OrderStatus } from "@/lib/order-status";

export function StatusBadge({ status }: { status: OrderStatus }) {
  const meta = STATUS_METADATA[status] ?? {
    label: status,
    tone: "neutral" as const,
  };
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

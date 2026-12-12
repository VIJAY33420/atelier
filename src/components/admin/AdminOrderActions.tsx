"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  getAllowedTransitionsForRole,
  STATUS_METADATA,
  type OrderStatus,
  type TransitionRule,
} from "@/lib/order-status";
import { transitionOrderStatusAction } from "@/actions/order.actions";
import { toast } from "@/lib/stores/toast.store";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Textarea } from "@/components/ui/Input";

export function AdminOrderActions({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const allowedRules = getAllowedTransitionsForRole(currentStatus, "ADMIN");

  const [selectedRule, setSelectedRule] = React.useState<TransitionRule | null>(null);
  const [reason, setReason] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  if (allowedRules.length === 0) {
    return (
      <p className="text-xs text-[var(--color-ink-muted)]">
        No further transitions available from <strong>{currentStatus}</strong>.
      </p>
    );
  }

  const handleConfirm = async () => {
    if (!selectedRule) return;
    if (selectedRule.requiresReason && reason.trim().length < 3) {
      toast.error("Reason required", "Please provide a reason (at least 3 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await transitionOrderStatusAction(orderId, {
        status: selectedRule.to,
        reason: reason.trim() || undefined,
      });

      if (!res.success) {
        toast.error("Transition failed", res.message);
        return;
      }

      toast.success("Order status updated", res.message);
      setSelectedRule(null);
      setReason("");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-2.5">
        {allowedRules.map((rule) => {
          const isDanger =
            rule.to === "REJECTED" ||
            rule.to === "CANCELLED" ||
            rule.to === "RETURN_REJECTED";
          const label = STATUS_METADATA[rule.to]?.label || rule.to;
          return (
            <Button
              key={rule.to}
              variant={isDanger ? "danger" : "primary"}
              size="sm"
              onClick={() => setSelectedRule(rule)}
            >
              Mark as {label}
            </Button>
          );
        })}
      </div>

      <Dialog
        open={Boolean(selectedRule)}
        onClose={() => {
          if (!submitting) {
            setSelectedRule(null);
            setReason("");
          }
        }}
        title={
          selectedRule
            ? `Transition order to ${STATUS_METADATA[selectedRule.to]?.label || selectedRule.to}?`
            : ""
        }
        description={
          selectedRule?.restoresStock
            ? "Confirm this transition. Reserved item stock will be restored automatically."
            : selectedRule?.to === "DELIVERED"
            ? "Marking as Delivered will set deliveredAt and record a SALE entry in the revenue ledger."
            : "Confirm this status update. The change will be appended to the order timeline."
        }
      >
        <div className="space-y-4">
          {selectedRule && (
            <Textarea
              label={selectedRule.requiresReason ? "Reason (Required)" : "Optional Note"}
              placeholder={
                selectedRule.requiresReason
                  ? "Explain the reason for this action..."
                  : "Optional internal/customer note..."
              }
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          )}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => {
                setSelectedRule(null);
                setReason("");
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={
                selectedRule?.to === "REJECTED" ||
                selectedRule?.to === "CANCELLED" ||
                selectedRule?.to === "RETURN_REJECTED"
                  ? "danger"
                  : "primary"
              }
              loading={submitting}
              onClick={handleConfirm}
            >
              Confirm Transition
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

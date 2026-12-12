"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, XCircle } from "lucide-react";
import {
  getAllowedTransitionsForRole,
  type OrderStatus,
} from "@/lib/order-status";
import { transitionOrderStatusAction } from "@/actions/order.actions";
import { toast } from "@/lib/stores/toast.store";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Textarea } from "@/components/ui/Input";

interface CustomerOrderActionsProps {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string | null;
}

export function CustomerOrderActions({
  orderId,
  currentStatus,
  deliveredAt,
}: CustomerOrderActionsProps) {
  const router = useRouter();
  const allowed = getAllowedTransitionsForRole(currentStatus, "USER", deliveredAt);

  const [selectedTarget, setSelectedTarget] = React.useState<OrderStatus | null>(null);
  const [reason, setReason] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  if (allowed.length === 0) return null;

  const handleConfirm = async () => {
    if (!selectedTarget) return;
    if (reason.trim().length < 3) {
      toast.error("Reason required", "Please provide at least 3 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await transitionOrderStatusAction(orderId, {
        status: selectedTarget,
        reason: reason.trim(),
      });
      if (!res.success) {
        toast.error("Action failed", res.message);
        return;
      }
      toast.success("Order updated", res.message);
      setSelectedTarget(null);
      setReason("");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3">
        {allowed.map((rule) => {
          const isCancel = rule.to === "CANCELLED";
          return (
            <Button
              key={rule.to}
              variant={isCancel ? "danger" : "outline"}
              onClick={() => setSelectedTarget(rule.to)}
            >
              {isCancel ? (
                <>
                  <XCircle className="h-4 w-4" />
                  Cancel Order
                </>
              ) : (
                <>
                  <RotateCcw className="h-4 w-4" />
                  Request Return (Within 7 Days)
                </>
              )}
            </Button>
          );
        })}
      </div>

      <Dialog
        open={Boolean(selectedTarget)}
        onClose={() => {
          if (!submitting) {
            setSelectedTarget(null);
            setReason("");
          }
        }}
        title={
          selectedTarget === "CANCELLED"
            ? "Cancel this order?"
            : "Request a return"
        }
        description={
          selectedTarget === "CANCELLED"
            ? "Reserved stock will be restored immediately. This action cannot be undone."
            : "Please explain the reason for your return request so our team can review it."
        }
      >
        <div className="space-y-4">
          <Textarea
            label="Reason"
            placeholder={
              selectedTarget === "CANCELLED"
                ? "e.g., Ordered wrong size or changed delivery plans"
                : "e.g., Item sizing does not fit as expected"
            }
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => {
                setSelectedTarget(null);
                setReason("");
              }}
            >
              Back
            </Button>
            <Button
              type="button"
              variant={selectedTarget === "CANCELLED" ? "danger" : "primary"}
              loading={submitting}
              onClick={handleConfirm}
            >
              Confirm
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteReviewAction } from "@/actions/review.actions";
import { toast } from "@/lib/stores/toast.store";
import { Button } from "@/components/ui/Button";

export function AdminDeleteReviewButton({
  reviewId,
  productId,
}: {
  reviewId: string;
  productId: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      const res = await deleteReviewAction(reviewId, productId);
      if (!res.success) {
        toast.error("Delete failed", res.message);
        return;
      }
      toast.success("Review deleted");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      loading={loading}
      onClick={handleDelete}
      className="text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)]"
    >
      <Trash2 className="h-3.5 w-3.5" />
      Remove
    </Button>
  );
}

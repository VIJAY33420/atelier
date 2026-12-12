"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteProductAction } from "@/actions/admin.actions";
import { toast } from "@/lib/stores/toast.store";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

export function AdminDeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await deleteProductAction(productId);
      if (!res.success) {
        toast.error("Delete failed", res.message);
        return;
      }
      toast.success("Done", res.message);
      setOpen(false);
      router.refresh();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        className="text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)]"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>

      <Dialog
        open={open}
        onClose={() => !deleting && setOpen(false)}
        title="Delete product?"
        description={`If "${productName}" is already referenced in customer orders, it will be soft-deleted (marked inactive) to preserve order history. Otherwise it will be permanently deleted.`}
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={deleting} onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Confirm Delete
          </Button>
        </div>
      </Dialog>
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { requireAuth } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { ClearCartOnMount } from "@/components/cart/ClearCartOnMount";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth("/orders");
  const { id } = await params;

  let order;
  try {
    order = await getOrderById(id, user.id, user.role);
  } catch {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl py-8">
      <ClearCartOnMount />

      <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-success-soft)] text-[var(--color-success)]">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <span className="mt-4 inline-block text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Order Confirmed in Queue
        </span>
        <h1 className="mt-2 text-4xl font-normal text-[var(--color-ink)]">
          Thank you for your order
        </h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Order <strong className="font-mono text-[var(--color-ink)]">{order.orderNumber}</strong> has been placed with Cash on Delivery.
        </p>

        <div className="mt-6 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5 text-left text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--color-ink-muted)]">Amount Due on Delivery</span>
            <span className="font-semibold text-[var(--color-ink)]">
              {formatPrice(order.total)}
            </span>
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-[var(--color-ink-muted)]">Deliver To</span>
            <span className="font-medium text-[var(--color-ink)] text-right">
              {order.shippingAddress.fullName}, {order.shippingAddress.city}
            </span>
          </div>
          <div className="mt-2 flex justify-between">
            <span className="text-[var(--color-ink-muted)]">Status</span>
            <span className="font-semibold text-[var(--color-warning)]">{order.status}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={`/orders/${order._id}`}>
            <Button size="lg" className="w-full sm:w-auto">
              Track Order Details
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/products">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

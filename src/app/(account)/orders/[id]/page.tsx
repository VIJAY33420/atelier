import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { requireAuth } from "@/lib/auth-helpers";
import { getOrderById } from "@/lib/services/order.service";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { CustomerOrderActions } from "@/components/orders/CustomerOrderActions";
import { ProductImage } from "@/components/ui/ProductImage";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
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
    <div className="space-y-8">
      <div>
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to orders
        </Link>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-border)] pb-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-mono text-2xl font-semibold text-[var(--color-ink)] sm:text-3xl">
                {order.orderNumber}
              </h1>
              <StatusBadge status={order.status} />
            </div>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              Placed on {formatDateTime(order.createdAt)} · Payment: Cash on Delivery
            </p>
          </div>

          <CustomerOrderActions
            orderId={order._id}
            currentStatus={order.status}
            deliveredAt={order.deliveredAt}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Items & Totals */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <h2 className="font-sans text-base font-semibold text-[var(--color-ink)]">
              Items Ordered
            </h2>
            <ul className="mt-4 divide-y divide-[var(--color-border)]">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex items-center gap-4 py-4">
                  <Link
                    href={`/products/${item.product}`}
                    className="h-16 w-16 shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-surface-muted)]"
                  >
                    <ProductImage src={item.image} alt={item.name} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.product}`}
                      className="text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)]"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      Option: {item.variant} · Qty: {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[var(--color-ink)]">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-[var(--color-border)] pt-4 text-sm">
              <div className="flex justify-between text-[var(--color-ink-muted)]">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--color-ink-muted)]">
                <span>Shipping Fee</span>
                <span>{order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border)] pt-2 text-base font-semibold text-[var(--color-ink)]">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[var(--color-accent)]" />
              <h2 className="font-sans text-base font-semibold text-[var(--color-ink)]">
                Shipping Address
              </h2>
            </div>
            <div className="mt-3 text-sm text-[var(--color-ink-muted)]">
              <p className="font-semibold text-[var(--color-ink)]">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.addressLine}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                {order.shippingAddress.pincode}
              </p>
              <p className="mt-1">Phone: {order.shippingAddress.phone}</p>
            </div>
          </div>
        </div>

        {/* Status Timeline */}
        <div className="lg:col-span-5">
          <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <h2 className="mb-4 font-sans text-base font-semibold text-[var(--color-ink)]">
              Status Timeline
            </h2>
            <OrderTimeline history={order.statusHistory} />
          </div>
        </div>
      </div>
    </div>
  );
}

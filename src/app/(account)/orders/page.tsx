import Link from "next/link";
import { Package } from "lucide-react";
import { requireAuth } from "@/lib/auth-helpers";
import { getUserOrders } from "@/lib/services/order.service";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { ProductImage } from "@/components/ui/ProductImage";
import { formatDate, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireAuth("/orders");
  const { page: pageStr } = await searchParams;
  const page = Math.max(1, Number(pageStr || 1));

  const result = await getUserOrders(user.id, page, 10);

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--color-border)] pb-5">
        <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Order History
        </span>
        <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">Your Orders</h1>
      </div>

      {result.items.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No orders yet"
          description="When you place an order, you can track its status, cancel eligible shipments, and request returns here."
          actionLabel="Start Shopping"
          actionHref="/products"
        />
      ) : (
        <div className="space-y-4">
          {result.items.map((order) => (
            <div
              key={order._id}
              className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-border-strong)] sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                      Order Number
                    </span>
                    <span className="font-mono font-semibold text-[var(--color-ink)]">
                      {order.orderNumber}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                      Placed On
                    </span>
                    <span className="text-[var(--color-ink)]">{formatDate(order.createdAt)}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                      Total (COD)
                    </span>
                    <span className="font-semibold text-[var(--color-ink)]">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={order.status} />
                  <Link href={`/orders/${order._id}`}>
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                {order.items.slice(0, 4).map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] pr-3">
                    <div className="h-12 w-12 overflow-hidden rounded-l-[var(--radius-md)] bg-[var(--color-surface-muted)]">
                      <ProductImage src={item.image} alt={item.name} />
                    </div>
                    <div className="text-xs">
                      <p className="font-medium text-[var(--color-ink)] line-clamp-1 max-w-36">
                        {item.name}
                      </p>
                      <p className="text-[var(--color-ink-muted)]">
                        {item.variant} × {item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
                {order.items.length > 4 && (
                  <span className="self-center text-xs text-[var(--color-ink-muted)]">
                    +{order.items.length - 4} more
                  </span>
                )}
              </div>
            </div>
          ))}

          {result.totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              {result.page > 1 && (
                <Link href={`/orders?page=${result.page - 1}`}>
                  <Button variant="outline" size="sm">
                    Previous
                  </Button>
                </Link>
              )}
              {result.page < result.totalPages && (
                <Link href={`/orders?page=${result.page + 1}`}>
                  <Button variant="outline" size="sm">
                    Next
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

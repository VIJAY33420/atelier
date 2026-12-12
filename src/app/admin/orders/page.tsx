import Link from "next/link";
import { Search } from "lucide-react";
import { getAllOrdersAdmin } from "@/lib/services/order.service";
import { ORDER_STATUSES } from "@/lib/order-status";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { Button } from "@/components/ui/Button";
import { cn, formatDateTime, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; search?: string; page?: string }>;
}) {
  const params = await searchParams;
  // Default to PENDING orders per specification unless user filters or searches
  const activeStatus = params.status || (params.search ? "ALL" : "PENDING");
  const page = Math.max(1, Number(params.page || 1));

  const result = await getAllOrdersAdmin({
    status: activeStatus,
    search: params.search,
    page,
    limit: 12,
  });

  const statusTabs = ["PENDING", "ALL", ...ORDER_STATUSES.filter((s) => s !== "PENDING")];

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--color-border)] pb-5">
        <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Fulfillment
        </span>
        <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">Orders</h1>
        <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
          Showing <strong>{activeStatus}</strong> orders by default. Filter by status or search by order number / customer email.
        </p>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {statusTabs.map((status) => {
          const isCurrent = activeStatus === status;
          return (
            <Link
              key={status}
              href={`/admin/orders?status=${status}${params.search ? `&search=${encodeURIComponent(params.search)}` : ""}`}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                isCurrent
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
              )}
            >
              {status}
            </Link>
          );
        })}
      </div>

      {/* Search */}
      <form
        method="GET"
        action="/admin/orders"
        className="flex flex-wrap items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
      >
        <input type="hidden" name="status" value={activeStatus} />
        <div className="relative flex-1 min-w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-subtle)]" />
          <input
            type="search"
            name="search"
            defaultValue={params.search || ""}
            placeholder="Search by order number (ATL-...) or customer email..."
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg)] pl-9 pr-3 text-sm"
          />
        </div>
        <Button type="submit" variant="secondary">
          Search
        </Button>
        {params.search && (
          <Link href={`/admin/orders?status=${activeStatus}`}>
            <Button type="button" variant="outline">
              Clear
            </Button>
          </Link>
        )}
      </form>

      {/* Table */}
      <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] bg-[var(--color-bg)] text-xs uppercase tracking-wider text-[var(--color-ink-muted)]">
              <tr>
                <th className="px-4 py-3.5">Order</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {result.items.map((order) => (
                <tr key={order._id} className="hover:bg-[var(--color-bg)]/60">
                  <td className="px-4 py-3 font-mono font-semibold text-[var(--color-ink)]">
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-3">
                    {typeof order.user === "object" ? (
                      <div>
                        <p className="font-medium text-[var(--color-ink)]">{order.user.name}</p>
                        <p className="text-xs text-[var(--color-ink-muted)]">{order.user.email}</p>
                      </div>
                    ) : (
                      <span className="text-xs text-[var(--color-ink-muted)]">Customer</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)]">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[var(--color-ink)]">
                    {formatPrice(order.total)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/orders/${order._id}`}>
                      <Button variant="outline" size="sm">
                        Manage
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
              {result.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-[var(--color-ink-muted)]">
                    No orders found in {activeStatus} status.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {result.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {result.page > 1 && (
            <Link
              href={`/admin/orders?status=${activeStatus}&page=${result.page - 1}${params.search ? `&search=${encodeURIComponent(params.search)}` : ""}`}
            >
              <Button variant="outline" size="sm">
                Previous
              </Button>
            </Link>
          )}
          <span className="self-center text-xs text-[var(--color-ink-muted)]">
            Page {result.page} of {result.totalPages}
          </span>
          {result.page < result.totalPages && (
            <Link
              href={`/admin/orders?status=${activeStatus}&page=${result.page + 1}${params.search ? `&search=${encodeURIComponent(params.search)}` : ""}`}
            >
              <Button variant="outline" size="sm">
                Next
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

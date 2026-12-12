import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  IndianRupee,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { getAdminDashboardStats } from "@/lib/services/stats.service";
import { StatusBadge } from "@/components/orders/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDate, formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  const revenueCards = [
    { label: "Today's Revenue", value: stats.revenue.today },
    { label: "Yesterday's Revenue", value: stats.revenue.yesterday },
    { label: "This Week (Mon–Sun)", value: stats.revenue.thisWeek },
    { label: "Last Week", value: stats.revenue.lastWeek },
    { label: "This Month", value: stats.revenue.thisMonth },
    { label: "All-Time Net Ledger", value: stats.revenue.allTimeNet },
  ];

  const orderSummary = [
    { label: "Total Orders", value: stats.orders.total, href: "/admin/orders?status=ALL" },
    { label: "Pending", value: stats.orders.pending, href: "/admin/orders?status=PENDING" },
    { label: "Confirmed", value: stats.orders.confirmed, href: "/admin/orders?status=CONFIRMED" },
    { label: "Shipped", value: stats.orders.shipped, href: "/admin/orders?status=SHIPPED" },
    { label: "Delivered", value: stats.orders.delivered, href: "/admin/orders?status=DELIVERED" },
    { label: "Cancelled", value: stats.orders.cancelled, href: "/admin/orders?status=CANCELLED" },
    { label: "Rejected", value: stats.orders.rejected, href: "/admin/orders?status=REJECTED" },
    {
      label: "Return Requests",
      value: stats.orders.returnRequested,
      href: "/admin/orders?status=RETURN_REQUESTED",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-5">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
            Operations Overview
          </span>
          <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">Admin Dashboard</h1>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
          >
            Review Pending Orders ({stats.orders.pending})
          </Link>
        </div>
      </div>

      {/* Revenue Ledger Section */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-[var(--color-accent)]" />
          <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
            Revenue Ledger (Delivered Sales − Approved Refunds)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {revenueCards.map((card) => (
            <Card key={card.label}>
              <CardContent className="p-4">
                <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                  {card.label}
                </span>
                <p className="mt-2 flex items-center gap-1 text-xl font-semibold text-[var(--color-ink)]">
                  <IndianRupee className="h-4 w-4 text-[var(--color-accent)]" />
                  {formatPrice(card.value).replace("₹", "")}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Catalog & Customer KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                Total Products
              </span>
              <p className="mt-1 text-2xl font-semibold text-[var(--color-ink)]">
                {stats.catalog.totalProducts}
              </p>
              <p className="text-xs text-[var(--color-ink-subtle)]">
                {stats.catalog.activeProducts} active
              </p>
            </div>
            <Package className="h-7 w-7 text-[var(--color-accent)]" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                Total Customers
              </span>
              <p className="mt-1 text-2xl font-semibold text-[var(--color-ink)]">
                {stats.customers.totalCustomers}
              </p>
              <p className="text-xs text-[var(--color-ink-subtle)]">Registered accounts</p>
            </div>
            <Users className="h-7 w-7 text-[var(--color-accent)]" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <span className="text-xs font-medium text-[var(--color-ink-muted)]">
                Low / Out-of-Stock Alerts
              </span>
              <p className="mt-1 text-2xl font-semibold text-[var(--color-ink)]">
                {stats.catalog.lowStockCount}
              </p>
              <p className="text-xs text-[var(--color-ink-subtle)]">
                {stats.catalog.outOfStockCount} completely out of stock
              </p>
            </div>
            <AlertTriangle className="h-7 w-7 text-[var(--color-warning)]" />
          </CardContent>
        </Card>
      </section>

      {/* Order Status Breakdown */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-4 w-4 text-[var(--color-accent)]" />
          <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
            Order Pipeline Breakdown
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {orderSummary.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-colors hover:border-[var(--color-border-strong)]"
            >
              <span className="block text-xs text-[var(--color-ink-muted)]">{item.label}</span>
              <span className="mt-1 block text-2xl font-semibold text-[var(--color-ink)]">
                {item.value}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <Link
              href="/admin/orders?status=ALL"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent)]"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {stats.recentOrders.length === 0 ? (
              <p className="py-6 text-sm text-[var(--color-ink-muted)]">No orders placed yet.</p>
            ) : (
              <div className="divide-y divide-[var(--color-border)]">
                {stats.recentOrders.map((order) => (
                  <Link
                    key={order._id}
                    href={`/admin/orders/${order._id}`}
                    className="flex items-center justify-between gap-3 py-3 text-sm hover:bg-[var(--color-bg)] px-2 rounded-md"
                  >
                    <div>
                      <p className="font-mono font-semibold text-[var(--color-ink)]">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        {typeof order.user === "object" ? order.user.email : "Customer"} ·{" "}
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-[var(--color-ink)]">
                        {formatPrice(order.total)}
                      </span>
                      <StatusBadge status={order.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Low Stock Products */}
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Low-Stock Inventory</CardTitle>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent)]"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {stats.lowStockProducts.length === 0 ? (
              <p className="py-6 text-sm text-[var(--color-ink-muted)]">
                All active products have healthy stock levels (&gt; 5).
              </p>
            ) : (
              <div className="divide-y divide-[var(--color-border)]">
                {stats.lowStockProducts.map((product) => (
                  <Link
                    key={product._id}
                    href={`/admin/products/${product._id}/edit`}
                    className="flex items-center justify-between gap-3 py-3 text-sm hover:bg-[var(--color-bg)] px-2 rounded-md"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[var(--color-ink)]">
                        {product.name}
                      </p>
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        {product.brand} · {product.category}
                      </p>
                    </div>
                    <Badge tone={product.stock === 0 ? "danger" : "warning"}>
                      {product.stock === 0 ? "Out of stock" : `${product.stock} left`}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

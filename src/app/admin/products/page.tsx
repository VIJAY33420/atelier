import Link from "next/link";
import { Pencil, Plus, Search } from "lucide-react";
import { getProductFacets, listProducts } from "@/lib/services/product.service";
import { AdminDeleteProductButton } from "@/components/admin/AdminDeleteProductButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProductImage } from "@/components/ui/ProductImage";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || 1));

  const [result, facets] = await Promise.all([
    listProducts({
      search: params.search,
      category: params.category,
      page,
      limit: 12,
      includeInactive: true,
    }),
    getProductFacets(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-5">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
            Inventory
          </span>
          <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">Products</h1>
        </div>
        <Link href="/admin/products/new">
          <Button>
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <form
        method="GET"
        action="/admin/products"
        className="flex flex-wrap items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
      >
        <div className="relative flex-1 min-w-52">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-subtle)]" />
          <input
            type="search"
            name="search"
            defaultValue={params.search || ""}
            placeholder="Search by product name or brand..."
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg)] pl-9 pr-3 text-sm"
          />
        </div>
        <select
          name="category"
          defaultValue={params.category || "all"}
          className="h-10 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 text-sm"
        >
          <option value="all">All Categories</option>
          {facets.categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      {/* Table */}
      <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] bg-[var(--color-bg)] text-xs uppercase tracking-wider text-[var(--color-ink-muted)]">
              <tr>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {result.items.map((product) => (
                <tr key={product._id} className="hover:bg-[var(--color-bg)]/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)]">
                        <ProductImage src={product.images[0]} alt={product.name} />
                      </div>
                      <div>
                        <p className="font-semibold text-[var(--color-ink)]">{product.name}</p>
                        <p className="text-xs text-[var(--color-ink-muted)]">{product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)]">
                    {product.category} / {product.subCategory}
                  </td>
                  <td className="px-4 py-3 font-medium text-[var(--color-ink)]">
                    {formatPrice(product.price)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      tone={
                        product.stock === 0
                          ? "danger"
                          : product.stock <= 5
                          ? "warning"
                          : "neutral"
                      }
                    >
                      {product.stock}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={product.isActive ? "success" : "neutral"}>
                      {product.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/admin/products/${product._id}/edit`}>
                        <Button variant="ghost" size="sm" aria-label={`Edit ${product.name}`}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                      <AdminDeleteProductButton
                        productId={product._id}
                        productName={product.name}
                      />
                    </div>
                  </td>
                </tr>
              ))}
              {result.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-[var(--color-ink-muted)]">
                    No products matched your filter.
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
              href={`/admin/products?page=${result.page - 1}${params.search ? `&search=${encodeURIComponent(params.search)}` : ""}${params.category ? `&category=${encodeURIComponent(params.category)}` : ""}`}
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
              href={`/admin/products?page=${result.page + 1}${params.search ? `&search=${encodeURIComponent(params.search)}` : ""}${params.category ? `&category=${encodeURIComponent(params.category)}` : ""}`}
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

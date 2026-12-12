import { Suspense } from "react";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { getProductFacets, listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductsFilters } from "@/components/store/ProductsFilters";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

export const revalidate = 60;

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    page?: string;
    sort?: string;
    category?: string;
    subCategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}

async function ProductsGrid({
  searchParams,
}: {
  searchParams: Awaited<ProductsPageProps["searchParams"]>;
}) {
  const page = Math.max(1, Number(searchParams.page || 1));

  const result = await listProducts({
    search: searchParams.search,
    page,
    limit: 12,
    sort: searchParams.sort,
    category: searchParams.category,
    subCategory: searchParams.subCategory,
    brand: searchParams.brand,
    minPrice: searchParams.minPrice ? Number(searchParams.minPrice) : undefined,
    maxPrice: searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined,
  });

  if (result.items.length === 0) {
    return (
      <EmptyState
        icon={<SearchX className="h-6 w-6" />}
        title="No matching products found"
        description="Try adjusting your search keywords, clearing price bounds, or resetting category filters."
        actionLabel="Reset All Filters"
        actionHref="/products"
      />
    );
  }

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams();
    for (const [key, val] of Object.entries(searchParams)) {
      if (val && key !== "page") params.set(key, val);
    }
    params.set("page", String(targetPage));
    return `/products?${params.toString()}`;
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
        <span>
          Showing {(result.page - 1) * result.limit + 1}–
          {Math.min(result.page * result.limit, result.total)} of {result.total} products
        </span>
        <span>
          Page {result.page} of {Math.max(1, result.totalPages)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {result.items.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>

      {result.totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-center gap-2 border-t border-[var(--color-border)] pt-8"
        >
          {result.page > 1 ? (
            <Link href={buildPageHref(result.page - 1)}>
              <Button variant="outline" size="sm">
                Previous
              </Button>
            </Link>
          ) : (
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
          )}

          {Array.from({ length: result.totalPages }).map((_, idx) => {
            const p = idx + 1;
            const active = p === result.page;
            return (
              <Link key={p} href={buildPageHref(p)}>
                <Button variant={active ? "primary" : "ghost"} size="sm">
                  {p}
                </Button>
              </Link>
            );
          })}

          {result.page < result.totalPages ? (
            <Link href={buildPageHref(result.page + 1)}>
              <Button variant="outline" size="sm">
                Next
              </Button>
            </Link>
          ) : (
            <Button variant="outline" size="sm" disabled>
              Next
            </Button>
          )}
        </nav>
      )}
    </div>
  );
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const [resolvedParams, facets] = await Promise.all([
    searchParams,
    getProductFacets(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Full Collection
        </span>
        <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">
          All Products
        </h1>
        <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
          Filter by category, subcategory, brand, and price range.
        </p>
      </div>

      <ProductsFilters
        categories={facets.categories}
        subCategories={facets.subCategories}
        brands={facets.brands}
      />

      <div className="mt-8">
        <Suspense fallback={<ProductGridSkeleton count={8} />}>
          <ProductsGrid searchParams={resolvedParams} />
        </Suspense>
      </div>
    </div>
  );
}

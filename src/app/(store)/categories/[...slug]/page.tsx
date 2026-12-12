import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, PackageX } from "lucide-react";
import { getCategoryTree, listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn, slugify } from "@/lib/utils";

export const revalidate = 60;

export async function generateStaticParams() {
  const tree = await getCategoryTree();
  const params: Array<{ slug: string[] }> = [];

  for (const cat of tree) {
    params.push({ slug: [cat.slug] });
    for (const sub of cat.subCategories) {
      params.push({ slug: [cat.slug, sub.slug] });
    }
  }

  return params;
}

export default async function DynamicCategoryPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const [categorySlug, subCategorySlug] = slug;

  const tree = await getCategoryTree();
  const matchedCategory = tree.find((c) => c.slug === categorySlug || slugify(c.category) === categorySlug);

  if (!matchedCategory) {
    notFound();
  }

  const matchedSub = subCategorySlug
    ? matchedCategory.subCategories.find(
        (s) => s.slug === subCategorySlug || slugify(s.name) === subCategorySlug
      )
    : undefined;

  if (subCategorySlug && !matchedSub) {
    notFound();
  }

  const result = await listProducts({
    category: matchedCategory.category,
    subCategory: matchedSub?.name,
    limit: 24,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
        <Link href="/" className="hover:text-[var(--color-ink)]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/categories" className="hover:text-[var(--color-ink)]">
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/categories/${matchedCategory.slug}`}
          className={cn(
            "hover:text-[var(--color-ink)]",
            !matchedSub && "font-semibold text-[var(--color-ink)]"
          )}
        >
          {matchedCategory.category}
        </Link>
        {matchedSub && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-[var(--color-ink)]">{matchedSub.name}</span>
          </>
        )}
      </nav>

      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
            {matchedSub ? matchedCategory.category : "Department"}
          </span>
          <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">
            {matchedSub ? matchedSub.name : matchedCategory.category}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            {result.total} {result.total === 1 ? "product" : "products"} available
          </p>
        </div>

        {/* Subcategory pills */}
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/categories/${matchedCategory.slug}`}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              !matchedSub
                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
            )}
          >
            All {matchedCategory.category}
          </Link>
          {matchedCategory.subCategories.map((sub) => {
            const active = matchedSub?.slug === sub.slug;
            return (
              <Link
                key={sub.slug}
                href={`/categories/${matchedCategory.slug}/${sub.slug}`}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
                )}
              >
                {sub.name}
              </Link>
            );
          })}
        </div>
      </div>

      {result.items.length === 0 ? (
        <EmptyState
          icon={<PackageX className="h-6 w-6" />}
          title="No products in this collection"
          description="Check back soon or browse the rest of our catalog."
          actionLabel="Explore All Products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {result.items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

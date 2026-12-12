import Link from "next/link";
import { ArrowRight, FolderOpen } from "lucide-react";
import { getCategoryTree } from "@/lib/services/product.service";
import { ProductImage } from "@/components/ui/ProductImage";
import { EmptyState } from "@/components/ui/EmptyState";

export const revalidate = 60;

export default async function CategoriesPage() {
  const tree = await getCategoryTree();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Directory
        </span>
        <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">
          Shop by Category
        </h1>
        <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
          Browse departments and nested collections curated by material and silhouette.
        </p>
      </div>

      {tree.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-6 w-6" />}
          title="No categories available yet"
          description="Categories will appear once products are seeded into MongoDB."
          actionLabel="View Products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {tree.map((cat) => (
            <div
              key={cat.slug}
              className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)]"
            >
              <Link href={`/categories/${cat.slug}`} className="group block">
                <div className="aspect-[16/9] overflow-hidden bg-[var(--color-surface-muted)]">
                  <ProductImage
                    src={cat.image}
                    alt={cat.category}
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
                  <div>
                    <h2 className="font-sans text-xl font-semibold text-[var(--color-ink)]">
                      {cat.category}
                    </h2>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      {cat.productCount} products available
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-[var(--color-ink-muted)] group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>

              <div className="flex flex-wrap gap-2 p-6">
                {cat.subCategories.map((sub) => (
                  <Link
                    key={sub.slug}
                    href={`/categories/${cat.slug}/${sub.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white"
                  >
                    {sub.name}
                    <span className="opacity-65">({sub.productCount})</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

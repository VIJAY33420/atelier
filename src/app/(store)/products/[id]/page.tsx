import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  getAllActiveProductIds,
  getProductById,
  getRelatedProducts,
} from "@/lib/services/product.service";
import { getProductReviews } from "@/lib/services/review.service";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";
import { ProductReviewsSection } from "@/components/store/ProductReviewsSection";
import { ProductCard } from "@/components/store/ProductCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { slugify } from "@/lib/utils";

export const revalidate = 60;

export async function generateStaticParams() {
  const ids = await getAllActiveProductIds();
  return ids.map((id) => ({ id }));
}

async function RelatedProductsSection({ productId }: { productId: string }) {
  const product = await getProductById(productId);
  const related = await getRelatedProducts(product, 4);
  if (related.length === 0) return null;

  return (
    <section className="mt-16 border-t border-[var(--color-border)] pt-12">
      <h2 className="text-3xl font-normal text-[var(--color-ink)]">Related Products</h2>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((item) => (
          <ProductCard key={item._id} product={item} />
        ))}
      </div>
    </section>
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let product;
  try {
    product = await getProductById(id);
  } catch {
    notFound();
  }

  const reviews = await getProductReviews(product._id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-xs text-[var(--color-ink-muted)]">
        <Link href="/" className="hover:text-[var(--color-ink)]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/categories/${slugify(product.category)}`}
          className="hover:text-[var(--color-ink)]"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/categories/${slugify(product.category)}/${slugify(product.subCategory)}`}
          className="hover:text-[var(--color-ink)]"
        >
          {product.subCategory}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[var(--color-ink)]">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />

      <ProductReviewsSection
        productId={product._id}
        averageRating={product.rating}
        numReviews={product.numReviews}
        reviews={reviews}
      />

      <Suspense
        fallback={
          <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-80 w-full" />
            ))}
          </div>
        }
      >
        <RelatedProductsSection productId={product._id} />
      </Suspense>
    </div>
  );
}

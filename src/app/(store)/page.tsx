import Link from "next/link";
import { ArrowRight, RotateCcw, ShieldCheck, Sparkles, Truck } from "lucide-react";
import {
  getCategoryTree,
  getStorefrontHighlights,
} from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";
import { EditorialSlider } from "@/components/store/EditorialSlider";
import { NewsletterSection } from "@/components/store/NewsletterSection";
import { ProductImage } from "@/components/ui/ProductImage";
import { Button } from "@/components/ui/Button";
import type { ProductDTO } from "@/types";

export const revalidate = 60;

function ProductRow({
  eyebrow,
  title,
  href,
  products,
}: {
  eyebrow: string;
  title: string;
  href: string;
  products: ProductDTO[];
}) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
            {eyebrow}
          </span>
          <h2 className="mt-1 text-3xl font-normal text-[var(--color-ink)] sm:text-4xl">
            {title}
          </h2>
        </div>
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-accent)]"
        >
          View collection
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const [highlights, categories] = await Promise.all([
    getStorefrontHighlights(),
    getCategoryTree(),
  ]);

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Winter / Studio Collection
            </span>
            <h1 className="text-4xl leading-[1.08] font-normal text-[var(--color-ink)] sm:text-6xl">
              Considered design for everyday living.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-[var(--color-ink-muted)]">
              Explore tailored merino outerwear, hand-stitched footwear, vegetable-tanned leather carry, and architectural home objects—delivered nationwide with Cash on Delivery.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/products">
                <Button size="lg">
                  Explore Catalog
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/categories">
                <Button variant="outline" size="lg">
                  Browse Categories
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <div className="aspect-[4/5] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
              <ProductImage
                src="https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=80"
                alt="Merino Wool Structured Overcoat"
              />
            </div>
            <div className="mt-8 aspect-[4/5] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
              <ProductImage
                src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80"
                alt="Vegetable-Tanned Leather Tote"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Collection Slider */}
      <EditorialSlider />

      {/* Featured Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
                Departments
              </span>
              <h2 className="mt-1 text-3xl font-normal text-[var(--color-ink)] sm:text-4xl">
                Featured Categories
              </h2>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-ink)] hover:text-[var(--color-accent)]"
            >
              All categories
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="group relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] transition-all hover:border-[var(--color-border-strong)] hover:shadow-sm"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[var(--color-surface-muted)]">
                  <ProductImage
                    src={cat.image}
                    alt={cat.category}
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between p-4">
                  <div>
                    <h3 className="font-sans text-base font-semibold text-[var(--color-ink)]">
                      {cat.category}
                    </h3>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      {cat.productCount} {cat.productCount === 1 ? "item" : "items"} ·{" "}
                      {cat.subCategories.length} collections
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[var(--color-ink-muted)] transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <ProductRow
        eyebrow="Curator's Edit"
        title="Featured Products"
        href="/products?sort=rating"
        products={highlights.featured}
      />

      {/* Promotional Banners */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-primary)] p-8 text-white sm:p-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                Apparel &amp; Outerwear
              </span>
              <h3 className="mt-2 font-display text-3xl font-normal sm:text-4xl">
                Italian Merino &amp; Japanese Selvedge
              </h3>
              <p className="mt-2 max-w-md text-sm text-zinc-300">
                Layered tailoring built for transitional seasons, woven at heritage mills.
              </p>
            </div>
            <div className="mt-6">
              <Link href="/categories/apparel">
                <Button variant="secondary">Shop Apparel</Button>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-accent-soft)] p-8 sm:p-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
                Living Objects
              </span>
              <h3 className="mt-2 font-display text-3xl font-normal text-[var(--color-ink)] sm:text-4xl">
                Hand-Thrown Ceramics &amp; Lighting
              </h3>
              <p className="mt-2 max-w-md text-sm text-[var(--color-ink-muted)]">
                Tactile stoneware, Belgian flax textiles, and carved travertine pieces for calm interiors.
              </p>
            </div>
            <div className="mt-6">
              <Link href="/categories/home-living">
                <Button variant="primary">Explore Home &amp; Living</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <ProductRow
        eyebrow="Just Landed"
        title="New Arrivals"
        href="/products?sort=newest"
        products={highlights.newArrivals}
      />

      {/* Best Sellers */}
      <ProductRow
        eyebrow="Most Popular"
        title="Best-Selling Essentials"
        href="/products?sort=bestselling"
        products={highlights.bestSellers}
      />

      {/* Recommendations */}
      <ProductRow
        eyebrow="Selected For You"
        title="Recommended Pieces"
        href="/products"
        products={highlights.recommended}
      />

      {highlights.featured.length === 0 && highlights.newArrivals.length === 0 && (
        <section className="mx-auto max-w-3xl px-4 py-16 text-center">
          <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-8">
            <h2 className="text-2xl font-normal text-[var(--color-ink)]">
              Catalog Ready to Seed
            </h2>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              Connect your <code className="rounded bg-[var(--color-surface-muted)] px-1.5 py-0.5 text-xs">MONGODB_URI</code> in <code className="rounded bg-[var(--color-surface-muted)] px-1.5 py-0.5 text-xs">.env.local</code> and run <code className="rounded bg-[var(--color-surface-muted)] px-1.5 py-0.5 text-xs">npm run seed</code> to populate all 18 curated products and the admin account.
            </p>
          </div>
        </section>
      )}

      {/* Value Pillars */}
      <section className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg)]">
              <Truck className="h-4.5 w-4.5 text-[var(--color-accent)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--color-ink)]">Cash on Delivery</p>
              <p className="text-xs text-[var(--color-ink-muted)]">
                Free shipping on orders above ₹1,999
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg)]">
              <RotateCcw className="h-4.5 w-4.5 text-[var(--color-accent)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--color-ink)]">7-Day Return Window</p>
              <p className="text-xs text-[var(--color-ink-muted)]">
                Request returns easily from your order page
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-bg)]">
              <ShieldCheck className="h-4.5 w-4.5 text-[var(--color-accent)]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--color-ink)]">Verified Quality</p>
              <p className="text-xs text-[var(--color-ink-muted)]">
                Authentic reviews from delivered purchases only
              </p>
            </div>
          </div>
        </div>
      </section>

      <NewsletterSection />
    </div>
  );
}

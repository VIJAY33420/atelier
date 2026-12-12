"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartActions } from "@/hooks/useCartActions";
import { toast } from "@/lib/stores/toast.store";
import { ProductImage } from "@/components/ui/ProductImage";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatPrice } from "@/lib/utils";

export default function WishlistPage() {
  const items = useWishlistStore((s) => s.items);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const removeItem = useWishlistStore((s) => s.removeItem);
  const { addToCart } = useCartActions();

  if (!hasHydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-[var(--color-border)] pb-5">
        <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Saved Items
        </span>
        <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">Wishlist</h1>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-6 w-6" />}
          title="Your wishlist is empty"
          description="Save pieces you love while browsing to compare options and revisit them anytime."
          actionLabel="Browse Products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => {
            const outOfStock = item.stock <= 0;
            const defaultVariant = item.variants[0] || "Standard";

            return (
              <div
                key={item.productId}
                className="flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]"
              >
                <Link
                  href={`/products/${item.productId}`}
                  className="aspect-[4/5] overflow-hidden bg-[var(--color-surface-muted)]"
                >
                  <ProductImage src={item.image} alt={item.name} />
                </Link>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
                      {item.brand}
                    </span>
                    <Link href={`/products/${item.productId}`}>
                      <h2 className="mt-1 line-clamp-1 font-sans text-sm font-semibold text-[var(--color-ink)]">
                        {item.name}
                      </h2>
                    </Link>
                    <p className="mt-1 text-sm font-semibold text-[var(--color-ink)]">
                      {formatPrice(item.price)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      disabled={outOfStock}
                      onClick={async () => {
                        await addToCart({
                          productId: item.productId,
                          name: item.name,
                          price: item.price,
                          image: item.image,
                          variant: defaultVariant,
                          quantity: 1,
                          stock: item.stock,
                        });
                      }}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {outOfStock ? "Out of Stock" : "Move to Bag"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label="Remove from wishlist"
                      onClick={() => {
                        removeItem(item.productId);
                        toast.info("Removed from wishlist", item.name);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

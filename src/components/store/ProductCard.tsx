"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartActions } from "@/hooks/useCartActions";
import { toast } from "@/lib/stores/toast.store";
import { ProductImage } from "@/components/ui/ProductImage";
import { Badge } from "@/components/ui/Badge";
import { cn, formatPrice } from "@/lib/utils";
import type { ProductDTO } from "@/types";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addToCart } = useCartActions();
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const isWishlisted = useWishlistStore((s) =>
    wishlistHydrated ? s.items.some((item) => item.productId === product._id) : false
  );
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);

  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const defaultVariant = product.variants[0] || "Standard";

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "",
      brand: product.brand,
      category: product.category,
      stock: product.stock,
      variants: product.variants,
    });
    toast.info(added ? "Saved to wishlist" : "Removed from wishlist", product.name);
  };

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    await addToCart({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "",
      variant: defaultVariant,
      quantity: 1,
      stock: product.stock,
    });
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] transition-all duration-200 hover:border-[var(--color-border-strong)] hover:shadow-sm">
      <Link href={`/products/${product._id}`} className="relative aspect-[4/5] overflow-hidden bg-[var(--color-surface-muted)]">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          className="transition-transform duration-500 group-hover:scale-105"
        />

        {/* Status Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {outOfStock && <Badge tone="danger">Out of stock</Badge>}
          {!outOfStock && lowStock && <Badge tone="warning">Only {product.stock} left</Badge>}
          {!outOfStock && product.isFeatured && <Badge tone="accent">Featured</Badge>}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/90 backdrop-blur-xs transition-colors cursor-pointer",
            isWishlisted
              ? "text-red-600"
              : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
          )}
        >
          <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
        </button>

        {/* Quick Add */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleQuickAdd}
            className="flex w-full items-center justify-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-primary)]/95 px-3 py-2 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:bg-[var(--color-primary)] disabled:cursor-not-allowed disabled:bg-zinc-400 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {outOfStock ? "Out of Stock" : `Quick Add · ${defaultVariant}`}
          </button>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
              {product.brand}
            </span>
            {product.numReviews > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-ink-muted)]">
                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                {product.rating.toFixed(1)}
              </span>
            )}
          </div>
          <Link href={`/products/${product._id}`}>
            <h3 className="mt-1 line-clamp-1 font-sans text-sm font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent)]">
              {product.name}
            </h3>
          </Link>
          <p className="mt-0.5 text-xs text-[var(--color-ink-subtle)]">
            {product.category} · {product.subCategory}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-[var(--color-ink)]">
            {formatPrice(product.price)}
          </span>
          <span className="text-[11px] text-[var(--color-ink-subtle)]">
            {product.variants.length} {product.variants.length === 1 ? "option" : "options"}
          </span>
        </div>
      </div>
    </div>
  );
}

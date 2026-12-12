"use client";

import * as React from "react";
import { Check, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck } from "lucide-react";
import { useCartActions } from "@/hooks/useCartActions";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { toast } from "@/lib/stores/toast.store";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ProductImage } from "@/components/ui/ProductImage";
import { cn, formatPrice } from "@/lib/utils";
import type { ProductDTO } from "@/types";

export function ProductDetailClient({ product }: { product: ProductDTO }) {
  const { addToCart } = useCartActions();
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const isWishlisted = useWishlistStore((s) =>
    wishlistHydrated ? s.items.some((item) => item.productId === product._id) : false
  );
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);

  const [selectedImage, setSelectedImage] = React.useState(0);
  const [selectedVariant, setSelectedVariant] = React.useState(
    product.variants[0] || "Standard"
  );
  const [quantity, setQuantity] = React.useState(1);
  const [adding, setAdding] = React.useState(false);

  const outOfStock = product.stock <= 0;

  const handleAddToCart = async () => {
    if (outOfStock) return;
    setAdding(true);
    try {
      await addToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.images[0] || "",
        variant: selectedVariant,
        quantity,
        stock: product.stock,
      });
    } finally {
      setAdding(false);
    }
  };

  const handleToggleWishlist = () => {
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
    toast.info(added ? "Added to wishlist" : "Removed from wishlist", product.name);
  };

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Gallery */}
      <div className="space-y-4 lg:col-span-7">
        <div className="aspect-[4/5] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-muted)]">
          <ProductImage
            src={product.images[selectedImage] || product.images[0]}
            alt={product.name}
          />
        </div>

        {product.images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {product.images.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setSelectedImage(idx)}
                className={cn(
                  "h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-md)] border-2 transition-all cursor-pointer",
                  selectedImage === idx
                    ? "border-[var(--color-primary)]"
                    : "border-[var(--color-border)] opacity-75 hover:opacity-100"
                )}
              >
                <ProductImage src={img} alt={`${product.name} view ${idx + 1}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="space-y-6 lg:col-span-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
              {product.brand}
            </span>
            {outOfStock ? (
              <Badge tone="danger">Out of Stock</Badge>
            ) : product.stock <= 5 ? (
              <Badge tone="warning">Low Stock · {product.stock} left</Badge>
            ) : (
              <Badge tone="success">In Stock ({product.stock} available)</Badge>
            )}
          </div>

          <h1 className="mt-2 text-3xl font-normal text-[var(--color-ink)] sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-4">
            <span className="text-2xl font-semibold text-[var(--color-ink)]">
              {formatPrice(product.price)}
            </span>
            <div className="flex items-center gap-1.5 text-sm text-[var(--color-ink-muted)]">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
              <span className="font-semibold text-[var(--color-ink)]">
                {product.rating > 0 ? product.rating.toFixed(1) : "New"}
              </span>
              <span>
                ({product.numReviews} {product.numReviews === 1 ? "review" : "reviews"})
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
          {product.description}
        </p>

        {/* Variants */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
              Select Option: <span className="text-[var(--color-ink)]">{selectedVariant}</span>
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((variant) => {
              const active = selectedVariant === variant;
              return (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border px-3.5 py-2 text-sm font-medium transition-all cursor-pointer",
                    active
                      ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                      : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
                  )}
                >
                  {active && <Check className="h-3.5 w-3.5" />}
                  {variant}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quantity */}
        {!outOfStock && (
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
              Quantity
            </span>
            <div className="inline-flex items-center rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface)]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="flex h-10 w-10 items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] disabled:opacity-40 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center text-sm font-semibold text-[var(--color-ink)]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={quantity >= product.stock}
                className="flex h-10 w-10 items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            size="lg"
            className="flex-1"
            disabled={outOfStock}
            loading={adding}
            onClick={handleAddToCart}
          >
            <ShoppingBag className="h-4 w-4" />
            {outOfStock ? "Out of Stock" : "Add to Bag"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleToggleWishlist}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart
              className={cn(
                "h-4 w-4",
                isWishlisted ? "fill-red-600 text-red-600" : "text-[var(--color-ink)]"
              )}
            />
            {isWishlisted ? "Saved" : "Wishlist"}
          </Button>
        </div>

        {/* Assurances */}
        <div className="space-y-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-xs text-[var(--color-ink-muted)]">
          <div className="flex items-center gap-3">
            <Truck className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
            <span>Free standard delivery on orders over ₹1,999. Pay via Cash on Delivery.</span>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
            <span>Eligible for return requests within 7 days of delivery.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

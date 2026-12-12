"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useCartActions } from "@/hooks/useCartActions";
import { ProductImage } from "@/components/ui/ProductImage";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  calculateShippingFee,
  formatPrice,
  SHIPPING_FEE_THRESHOLD,
} from "@/lib/utils";

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const {
    removeFromCart,
    increaseItemQuantity,
    decreaseItemQuantity,
    emptyCart,
  } = useCartActions();

  if (!hasHydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
          <Skeleton className="h-64 w-full lg:col-span-4" />
        </div>
      </div>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;
  const remainingForFreeShipping = Math.max(0, SHIPPING_FEE_THRESHOLD - subtotal);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-end justify-between border-b border-[var(--color-border)] pb-5">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
            Your Selection
          </span>
          <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">Shopping Bag</h1>
        </div>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" onClick={emptyCart}>
            Clear bag
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Your shopping bag is empty"
          description="Discover our latest outerwear, footwear, leather carry, and studio ceramics."
          actionLabel="Explore Catalog"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={`${item.productId}::${item.variant}`}
                className="flex flex-col gap-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center"
              >
                <Link
                  href={`/products/${item.productId}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-surface-muted)]"
                >
                  <ProductImage src={item.image} alt={item.name} />
                </Link>

                <div className="min-w-0 flex-1">
                  <Link href={`/products/${item.productId}`}>
                    <h2 className="font-sans text-base font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)]">
                      {item.name}
                    </h2>
                  </Link>
                  <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                    Option: <span className="font-medium text-[var(--color-ink)]">{item.variant}</span>
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-ink)]">
                    {formatPrice(item.price)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-[var(--radius-md)] border border-[var(--color-border-strong)]">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={item.quantity <= 1}
                      onClick={() => decreaseItemQuantity(item.productId, item.variant)}
                      className="flex h-8 w-8 items-center justify-center hover:bg-[var(--color-surface-muted)] disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-9 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={item.stock !== undefined && item.quantity >= item.stock}
                      onClick={() =>
                        increaseItemQuantity(item.productId, item.variant, item.stock)
                      }
                      className="flex h-8 w-8 items-center justify-center hover:bg-[var(--color-surface-muted)] disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="w-24 text-right text-sm font-semibold text-[var(--color-ink)]">
                    {formatPrice(item.price * item.quantity)}
                  </div>

                  <button
                    type="button"
                    aria-label="Remove item"
                    onClick={() => removeFromCart(item.productId, item.variant)}
                    className="rounded-md p-2 text-[var(--color-ink-subtle)] hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger)] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xs">
              <h2 className="font-sans text-lg font-semibold text-[var(--color-ink)]">
                Order Summary
              </h2>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between text-[var(--color-ink-muted)]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[var(--color-ink)]">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[var(--color-ink-muted)]">
                  <span>Shipping</span>
                  <span className="font-medium text-[var(--color-ink)]">
                    {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
                  </span>
                </div>
                {remainingForFreeShipping > 0 && (
                  <p className="rounded-[var(--radius-md)] bg-[var(--color-accent-soft)] px-3 py-2 text-xs text-[var(--color-accent)]">
                    Add {formatPrice(remainingForFreeShipping)} more for free shipping.
                  </p>
                )}
                <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-base font-semibold text-[var(--color-ink)]">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <Link href="/checkout" className="block">
                  <Button size="lg" className="w-full">
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <p className="text-center text-xs text-[var(--color-ink-subtle)]">
                  Payment Method: Cash on Delivery (COD)
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

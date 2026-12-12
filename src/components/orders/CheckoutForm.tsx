"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, Lock, ShoppingBag } from "lucide-react";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout";
import { placeOrderAction } from "@/actions/order.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import { toast } from "@/lib/stores/toast.store";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ProductImage } from "@/components/ui/ProductImage";
import { EmptyState } from "@/components/ui/EmptyState";
import { calculateShippingFee, formatPrice } from "@/lib/utils";
import type { CartItemDTO } from "@/types";

interface CheckoutFormProps {
  initialName: string;
  initialDbItems: CartItemDTO[];
}

export function CheckoutForm({ initialName, initialDbItems }: CheckoutFormProps) {
  const router = useRouter();
  const localItems = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const [dbItems, setDbItems] = React.useState<CartItemDTO[]>(initialDbItems);
  const [merging, setMerging] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  // If user logged in right on checkout with guest items, ensure DB cart is merged
  React.useEffect(() => {
    if (!hasHydrated) return;
    if (dbItems.length === 0 && localItems.length > 0 && !merging) {
      setMerging(true);
      fetch("/api/cart/merge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: localItems.map((i) => ({
            productId: i.productId,
            variant: i.variant,
            quantity: i.quantity,
          })),
        }),
      })
        .then(async (res) => {
          if (!res.ok) return;
          const data = (await res.json()) as { items: CartItemDTO[] };
          setDbItems(data.items);
          useCartStore.getState().setItems(data.items);
          router.refresh();
        })
        .finally(() => setMerging(false));
    }
  }, [hasHydrated, dbItems.length, localItems, merging, router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: initialName,
    },
  });

  const displayItems = dbItems.length > 0 ? dbItems : localItems;
  const subtotal = displayItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const onSubmit = async (values: CheckoutInput) => {
    setFormError(null);
    const res = await placeOrderAction(values);
    if (res && !res.success) {
      setFormError(res.message || "Could not place order.");
      toast.error("Order failed", res.message);
    }
  };

  if (merging) {
    return (
      <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-12 text-center text-sm text-[var(--color-ink-muted)]">
        Synchronizing your shopping bag...
      </div>
    );
  }

  if (displayItems.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-6 w-6" />}
        title="Your bag is empty"
        description="Add items to your shopping bag before proceeding to checkout."
        actionLabel="Browse Products"
        actionHref="/products"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-6 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xs lg:col-span-7 sm:p-8"
      >
        <div>
          <h2 className="font-sans text-lg font-semibold text-[var(--color-ink)]">
            Shipping Details
          </h2>
          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            Enter your delivery address for Cash on Delivery dispatch.
          </p>
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] border border-red-200 bg-[var(--color-danger-soft)] px-4 py-3 text-xs font-medium text-[var(--color-danger)]"
          >
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            placeholder="Aarav Mehta"
            error={errors.fullName?.message}
            {...register("fullName")}
          />
          <Input
            label="Phone Number"
            placeholder="+91 9876543210"
            error={errors.phone?.message}
            {...register("phone")}
          />
        </div>

        <Input
          label="Address Line"
          placeholder="Flat 402, Sea Breeze Apartments, Marine Drive"
          error={errors.addressLine?.message}
          {...register("addressLine")}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            label="City"
            placeholder="Mumbai"
            error={errors.city?.message}
            {...register("city")}
          />
          <Input
            label="State"
            placeholder="Maharashtra"
            error={errors.state?.message}
            {...register("state")}
          />
          <Input
            label="Pincode"
            placeholder="400001"
            error={errors.pincode?.message}
            {...register("pincode")}
          />
        </div>

        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
          <div className="flex items-center gap-3">
            <Banknote className="h-5 w-5 text-[var(--color-accent)]" />
            <div>
              <p className="text-sm font-semibold text-[var(--color-ink)]">
                Payment Method: Cash on Delivery (COD)
              </p>
              <p className="text-xs text-[var(--color-ink-muted)]">
                Pay in cash or UPI directly to the courier when your package arrives.
              </p>
            </div>
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          <Lock className="h-4 w-4" />
          Place Order · {formatPrice(total)}
        </Button>
      </form>

      <aside className="lg:col-span-5">
        <div className="sticky top-24 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
            <h2 className="font-sans text-lg font-semibold text-[var(--color-ink)]">
              Order Summary
            </h2>
            <Link href="/cart" className="text-xs font-medium text-[var(--color-accent)] underline">
              Edit bag
            </Link>
          </div>

          <ul className="divide-y divide-[var(--color-border)]">
            {displayItems.map((item) => (
              <li
                key={`${item.productId}::${item.variant}`}
                className="flex items-center gap-3 py-3.5"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-surface-muted)]">
                  <ProductImage src={item.image} alt={item.name} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[var(--color-ink)]">
                    {item.name}
                  </p>
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    {item.variant} · Qty {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold text-[var(--color-ink)]">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 border-t border-[var(--color-border)] pt-4 text-sm">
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
            <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-base font-semibold text-[var(--color-ink)]">
              <span>Total (COD)</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

"use client";

import { useCallback } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { toast } from "@/lib/stores/toast.store";
import type { CartItemDTO } from "@/types";

async function persistDbCart(items: CartItemDTO[]): Promise<CartItemDTO[] | null> {
  const res = await fetch("/api/cart", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: items.map((item) => ({
        productId: item.productId,
        variant: item.variant,
        quantity: item.quantity,
      })),
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { items: CartItemDTO[] };
  return data.items;
}

export function useCartActions() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const syncIfAuthenticated = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const currentItems = useCartStore.getState().items;
      const synced = await persistDbCart(currentItems);
      if (synced) {
        useCartStore.getState().setItems(synced);
      }
    } catch {
      toast.error("Cart sync warning", "Could not sync cart to your account right now.");
    }
  }, [isAuthenticated]);

  const addToCart = useCallback(
    async (item: CartItemDTO) => {
      if ((item.stock ?? 0) <= 0) {
        toast.error("Out of stock", "This product is currently unavailable.");
        return;
      }
      const existing = useCartStore
        .getState()
        .items.find((i) => i.productId === item.productId && i.variant === item.variant);
      const maxStock = item.stock ?? existing?.stock ?? 99;
      if (existing && existing.quantity >= maxStock) {
        toast.info("Maximum stock reached", `Only ${maxStock} available for ${item.name}.`);
        return;
      }

      useCartStore.getState().addItem(item);
      toast.success("Added to bag", `${item.name} (${item.variant})`);
      await syncIfAuthenticated();
    },
    [syncIfAuthenticated]
  );

  const removeFromCart = useCallback(
    async (productId: string, variant: string) => {
      useCartStore.getState().removeItem(productId, variant);
      toast.info("Removed from bag");
      await syncIfAuthenticated();
    },
    [syncIfAuthenticated]
  );

  const increaseItemQuantity = useCallback(
    async (productId: string, variant: string, maxStock?: number) => {
      const current = useCartStore
        .getState()
        .items.find((i) => i.productId === productId && i.variant === variant);
      const cap = maxStock ?? current?.stock ?? 99;
      if (current && current.quantity >= cap) {
        toast.info("Stock limit reached", `Only ${cap} units in stock.`);
        return;
      }
      useCartStore.getState().increaseQuantity(productId, variant, maxStock);
      await syncIfAuthenticated();
    },
    [syncIfAuthenticated]
  );

  const decreaseItemQuantity = useCallback(
    async (productId: string, variant: string) => {
      useCartStore.getState().decreaseQuantity(productId, variant);
      await syncIfAuthenticated();
    },
    [syncIfAuthenticated]
  );

  const emptyCart = useCallback(async () => {
    useCartStore.getState().clearCart();
    await syncIfAuthenticated();
  }, [syncIfAuthenticated]);

  return {
    addToCart,
    removeFromCart,
    increaseItemQuantity,
    decreaseItemQuantity,
    emptyCart,
  };
}

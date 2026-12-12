"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import type { CartItemDTO } from "@/types";

const SYNC_KEY = "atelier-cart-synced-user";

export function CartSyncProvider() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const syncingRef = useRef(false);
  const prevStatusRef = useRef(status);

  useEffect(() => {
    if (!hasHydrated) return;

    const userId = session?.user?.id;

    // If user just transitioned from authenticated -> unauthenticated, clear local cart
    if (prevStatusRef.current === "authenticated" && status === "unauthenticated") {
      useCartStore.getState().clearCart();
      sessionStorage.removeItem(SYNC_KEY);
    }
    prevStatusRef.current = status;

    if (status !== "authenticated" || !userId) return;

    const alreadySyncedUser = sessionStorage.getItem(SYNC_KEY);
    if (alreadySyncedUser === userId || syncingRef.current) return;

    syncingRef.current = true;

    const guestItems = useCartStore.getState().items;

    fetch("/api/cart/merge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: guestItems.map((item) => ({
          productId: item.productId,
          variant: item.variant,
          quantity: item.quantity,
        })),
      }),
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as { items: CartItemDTO[] };
        useCartStore.getState().setItems(data.items);
        sessionStorage.setItem(SYNC_KEY, userId);
      })
      .catch(() => {
        // Keep local cart intact on transient network error
      })
      .finally(() => {
        syncingRef.current = false;
      });
  }, [status, session?.user?.id, hasHydrated]);

  return null;
}

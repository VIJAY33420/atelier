"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

interface CartState {
  items: CartItemDTO[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addItem: (item: CartItemDTO) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string, maxStock?: number) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
  setItems: (items: CartItemDTO[]) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      addItem: (newItem) =>
        set((state) => {
          const maxStock = newItem.stock ?? 99;
          if (maxStock <= 0) return state;

          const existingIndex = state.items.findIndex(
            (item) => item.productId === newItem.productId && item.variant === newItem.variant
          );

          if (existingIndex > -1) {
            const updated = [...state.items];
            const current = updated[existingIndex];
            const effectiveMax = current.stock ?? maxStock;
            const nextQty = Math.min(current.quantity + Math.max(1, newItem.quantity), effectiveMax);
            updated[existingIndex] = {
              ...current,
              price: newItem.price,
              name: newItem.name,
              image: newItem.image,
              stock: effectiveMax,
              quantity: Math.max(1, nextQty),
            };
            return { items: updated };
          }

          return {
            items: [
              ...state.items,
              {
                ...newItem,
                quantity: Math.min(Math.max(1, newItem.quantity), maxStock),
              },
            ],
          };
        }),

      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.productId === productId && item.variant === variant)
          ),
        })),

      increaseQuantity: (productId, variant, maxStock) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.productId !== productId || item.variant !== variant) return item;
            const cap = maxStock ?? item.stock ?? 99;
            return {
              ...item,
              quantity: Math.min(item.quantity + 1, cap),
            };
          }),
        })),

      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.productId !== productId || item.variant !== variant) return item;
            return {
              ...item,
              quantity: Math.max(1, item.quantity - 1),
            };
          }),
        })),

      clearCart: () => set({ items: [] }),

      setItems: (items) => set({ items }),
    }),
    {
      name: "atelier-cart-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

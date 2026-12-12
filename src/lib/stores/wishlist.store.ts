"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { WishlistItemDTO } from "@/types";

interface WishlistState {
  items: WishlistItemDTO[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addItem: (item: WishlistItemDTO) => void;
  removeItem: (productId: string) => void;
  toggleItem: (item: WishlistItemDTO) => boolean;
  isWishlisted: (productId: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      addItem: (item) =>
        set((state) => {
          if (state.items.some((existing) => existing.productId === item.productId)) {
            return state;
          }
          return { items: [...state.items, item] };
        }),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),

      toggleItem: (item) => {
        const exists = get().items.some((existing) => existing.productId === item.productId);
        if (exists) {
          get().removeItem(item.productId);
          return false;
        }
        get().addItem(item);
        return true;
      },

      isWishlisted: (productId) =>
        get().items.some((item) => item.productId === productId),

      clearWishlist: () => set({ items: [] }),
    }),
    {
      name: "atelier-wishlist-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

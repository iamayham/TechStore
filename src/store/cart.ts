"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface LocalCartItem {
  productId: string;
  quantity: number;
}

interface CartStore {
  localItems: LocalCartItem[];
  addLocal: (productId: string, quantity?: number) => void;
  removeLocal: (productId: string) => void;
  updateLocalQuantity: (productId: string, quantity: number) => void;
  clearLocal: () => void;
  getLocalCount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      localItems: [],
      addLocal: (productId, quantity = 1) => {
        set((state) => {
          const existing = state.localItems.find((i) => i.productId === productId);
          if (existing) {
            return {
              localItems: state.localItems.map((i) =>
                i.productId === productId
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              ),
            };
          }
          return { localItems: [...state.localItems, { productId, quantity }] };
        });
      },
      removeLocal: (productId) => {
        set((state) => ({
          localItems: state.localItems.filter((i) => i.productId !== productId),
        }));
      },
      updateLocalQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeLocal(productId);
          return;
        }
        set((state) => ({
          localItems: state.localItems.map((i) =>
            i.productId === productId ? { ...i, quantity } : i
          ),
        }));
      },
      clearLocal: () => set({ localItems: [] }),
      getLocalCount: () =>
        get().localItems.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: "techstore-cart" }
  )
);

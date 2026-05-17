"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface RecentlyViewedStore {
  ids: string[];
  add: (productId: string) => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedStore>()(
  persist(
    (set) => ({
      ids: [],
      add: (productId) =>
        set((state) => ({
          ids: [productId, ...state.ids.filter((id) => id !== productId)].slice(0, 8),
        })),
    }),
    { name: "techstore-recently-viewed" }
  )
);

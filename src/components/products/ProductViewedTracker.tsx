"use client";

import { useEffect } from "react";
import { useRecentlyViewedStore } from "@/store/recentlyViewed";

export default function ProductViewedTracker({ productId }: { productId: string }) {
  const add = useRecentlyViewedStore((s) => s.add);

  useEffect(() => {
    add(productId);
  }, [add, productId]);

  return null;
}

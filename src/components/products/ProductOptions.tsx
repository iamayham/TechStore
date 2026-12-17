"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const colorsByCategory: Record<string, string[]> = {
  smartphones: ["Titanium", "Black", "Silver", "Blue"],
  laptops: ["Space Black", "Silver"],
  audio: ["Black", "Silver", "Blue"],
  wearables: ["Black", "Silver", "Orange"],
};
const storageByCategory: Record<string, string[]> = {
  smartphones: ["128GB", "256GB", "512GB"],
  laptops: ["512GB", "1TB", "2TB"],
};

/** Display-only choices that fit the product's category; categories without choices render nothing. */
export default function ProductOptions({ category }: { category?: string }) {
  const colors = colorsByCategory[category ?? ""] ?? [];
  const storage = storageByCategory[category ?? ""] ?? [];
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [selectedStorage, setSelectedStorage] = useState(storage[Math.min(1, storage.length - 1)]);

  if (!colors.length && !storage.length) return null;

  return (
    <div className="mb-6 space-y-5">
      {colors.length > 0 && <div>
        <p className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Color</p>
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setSelectedColor(color)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-semibold transition",
                selectedColor === color
                  ? "border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-300"
                  : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
              )}
            >
              {color}
            </button>
          ))}
        </div>
      </div>}
      {storage.length > 0 && <div>
        <p className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Storage</p>
        <div className="grid grid-cols-3 gap-2">
          {storage.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setSelectedStorage(size)}
              className={cn(
                "rounded-md border px-3 py-3 text-sm font-semibold transition",
                selectedStorage === size
                  ? "border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-300"
                  : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
              )}
            >
              {size}
            </button>
          ))}
        </div>
      </div>}
    </div>
  );
}

"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const colors = ["Titanium", "Black", "Silver", "Blue"];
const storage = ["128GB", "256GB", "512GB"];

export default function ProductOptions() {
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [selectedStorage, setSelectedStorage] = useState(storage[1]);

  return (
    <div className="mb-6 space-y-5">
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Color</p>
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setSelectedColor(color)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-semibold transition hover:-translate-y-0.5",
                selectedColor === color
                  ? "border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-300"
                  : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
              )}
            >
              {color}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Storage</p>
        <div className="grid grid-cols-3 gap-2">
          {storage.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setSelectedStorage(size)}
              className={cn(
                "rounded-2xl border px-3 py-3 text-sm font-semibold transition hover:-translate-y-0.5",
                selectedStorage === size
                  ? "border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-300"
                  : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300"
              )}
            >
              {size}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

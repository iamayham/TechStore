"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: string[];
  name: string;
}

export default function ProductGallery({ images, name }: ProductGalleryProps) {
  const gallery = images.length > 0 ? images : ["/logo.png"];
  const [selected, setSelected] = useState(0);

  return (
    <div className="space-y-4">
      <motion.div
        className="relative aspect-[5/4] max-h-[510px] overflow-hidden rounded-md border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Image
          src={gallery[selected]}
          alt={gallery[selected].endsWith("product-photo-unavailable.svg") ? "Product photo unavailable" : name}
          fill
          className="object-contain p-4 sm:p-8"
          sizes="(max-width: 1024px) 100vw, 50vw"
          priority
        />
      </motion.div>
      {gallery.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {gallery.map((img, i) => (
            <button
              key={img + i}
              type="button"
              onClick={() => setSelected(i)}
              aria-pressed={selected === i}
              className={cn(
                "relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all",
                selected === i
                  ? "border-brand-500 ring-2 ring-brand-500/20"
                  : "border-slate-200 opacity-70 hover:opacity-100 dark:border-slate-700"
              )}
            >
              <Image src={img} alt={`${name} ${i + 1}`} fill className="object-contain p-1" sizes="80px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

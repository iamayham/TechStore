"use client";

import Image from "next/image";
import { productPhoto } from "@/lib/product-photos";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, ShoppingCart, X } from "lucide-react";
import type { Product } from "@/types";
import Price from "@/components/ui/Price";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";

interface ProductQuickPreviewProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  onAddToCart: () => void;
}

export default function ProductQuickPreview({
  product,
  open,
  onClose,
  onAddToCart,
}: ProductQuickPreviewProps) {
  if (!product) return null;

  const image = productPhoto(product.slug, product.images[0]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[75] bg-slate-950/50 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="mx-auto mt-10 grid max-h-[calc(100vh-5rem)] w-full max-w-4xl overflow-hidden rounded-md bg-white dark:bg-slate-950 md:grid-cols-[0.95fr_1.05fr]"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative min-h-72 bg-slate-100 dark:bg-slate-900">
              <Image src={image} alt={product.name} fill className="object-contain p-3" sizes="50vw" />
            </div>
            <div className="overflow-y-auto p-6 sm:p-8">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {product.featured && <Badge variant="gradient">Featured</Badge>}
                    {product.bestSeller && <Badge variant="success">Trending</Badge>}
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{product.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Close preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <Price
                amount={product.price}
                compareAt={product.compareAt}
                className="text-2xl font-bold text-slate-900 dark:text-white"
                compareClassName="text-base"
              />
              <p className="mt-5 line-clamp-4 leading-7 text-slate-600 dark:text-slate-300">
                {product.description}
              </p>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <Button onClick={onAddToCart}>
                  <ShoppingCart className="h-4 w-4" />
                  Add to Cart
                </Button>
                <Link href={`/products/${product.slug}`} onClick={onClose}>
                  <Button variant="secondary" className="w-full">
                    <Eye className="h-4 w-4" />
                    Full Details
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

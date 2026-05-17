"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, Heart, Star, ShoppingCart } from "lucide-react";
import { motion } from "framer-motion";
import { Product } from "@/types";
import Price from "@/components/ui/Price";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCartStore } from "@/store/cart";
import { useWishlistStore } from "@/store/wishlist";
import ProductQuickPreview from "@/components/products/ProductQuickPreview";
import toast from "react-hot-toast";
import { useState } from "react";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { user } = useAuth();
  const { addLocal } = useCartStore();
  const { has, toggle } = useWishlistStore();
  const [previewOpen, setPreviewOpen] = useState(false);
  const image = product.images[0] || "/logo.png";
  const wished = has(product.id);
  const discount = product.compareAt
    ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
    : 0;

  const handleAddToCart = async (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    if (user) {
      try {
        await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id, quantity: 1 }),
        });
        toast.success("Added to cart!");
      } catch {
        toast.error("Failed to add to cart");
      }
    } else {
      addLocal(product.id);
      toast.success("Added to cart! Sign in to sync.");
    }
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(product.id);
    toast.success(wished ? "Removed from wishlist" : "Saved to wishlist");
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05, duration: 0.4 }}
      >
        <div className="group h-full">
        <div className="card-hover h-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900">
          <div className="relative aspect-square overflow-hidden bg-slate-50 dark:bg-slate-800">
            <Image
              src={image}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
            <Link
              href={`/products/${product.slug}`}
              className="absolute inset-0 z-10"
              aria-label={`View ${product.name}`}
            />
            <div className="absolute top-3 left-3 flex flex-col gap-1">
              {product.featured && <Badge variant="gradient">Featured</Badge>}
              {discount > 0 && <Badge variant="danger">-{discount}%</Badge>}
            </div>
            <div className="absolute top-3 right-3 z-20 flex flex-col gap-2 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
              <button
                type="button"
                onClick={handleWishlist}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-lg backdrop-blur transition hover:scale-105 dark:bg-slate-950/80 dark:text-slate-200"
                aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart className={`h-4 w-4 ${wished ? "fill-rose-500 text-rose-500" : ""}`} />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setPreviewOpen(true);
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-lg backdrop-blur transition hover:scale-105 dark:bg-slate-950/80 dark:text-slate-200"
                aria-label="Quick preview"
              >
                <Eye className="h-4 w-4" />
              </button>
            </div>
            <div className="absolute inset-x-0 bottom-0 z-20 translate-y-0 p-3 opacity-100 transition-all duration-300 sm:translate-y-full sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
              <Button size="sm" className="w-full" onClick={handleAddToCart}>
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </Button>
            </div>
          </div>
          <div className="p-4">
            {product.category && (
              <p className="mb-1 text-xs text-brand-500">{product.category.name}</p>
            )}
            <Link href={`/products/${product.slug}`}>
              <h3 className="mb-1 line-clamp-2 text-sm font-semibold text-slate-900 transition hover:text-brand-500 dark:text-white">
                {product.name}
              </h3>
            </Link>
            <div className="mb-2 flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {product.rating} ({product.reviewCount})
              </span>
            </div>
            <div>
              <Price
                amount={product.price}
                compareAt={product.compareAt}
                className="text-base font-bold text-slate-900 dark:text-white"
                compareClassName="text-sm"
              />
            </div>
          </div>
        </div>
      </div>
      </motion.div>
      <ProductQuickPreview
        product={product}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onAddToCart={() => handleAddToCart()}
      />
    </>
  );
}

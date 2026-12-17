"use client";

import Image from "next/image";
import { productPhoto, isVerifiedProductPhoto } from "@/lib/product-photos";
import Link from "next/link";
import { Eye, Heart, Star, ShoppingCart } from "lucide-react";
import { Product } from "@/types";
import Price from "@/components/ui/Price";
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

export default function ProductCard({ product }: ProductCardProps) {
  const { user } = useAuth();
  const { addLocal } = useCartStore();
  const { has, toggle } = useWishlistStore();
  const [previewOpen, setPreviewOpen] = useState(false);
  const image = productPhoto(product.slug, product.images[0]);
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
      <article className="group flex min-w-0 flex-col overflow-hidden rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="relative aspect-[5/4] overflow-hidden bg-[#eef0f4] dark:bg-[#25293a]">
          <Image
            src={image}
            alt={isVerifiedProductPhoto(image) ? product.name : ""}
            fill
            className="object-contain p-2 sm:p-4"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          <Link href={`/products/${product.slug}`} className="absolute inset-0 ring-inset focus-visible:ring-2 focus-visible:ring-brand-500" aria-label={`View ${product.name}`} />
          {discount > 0 && <span className="pointer-events-none absolute left-2 top-2 bg-white px-1.5 py-0.5 text-[11px] font-bold text-rose-800">−{discount}%</span>}
          <div className="absolute right-1 top-1 flex flex-col gap-0.5">
            <button type="button" onClick={handleWishlist}
              className="flex size-9 items-center justify-center rounded-sm bg-white/95 text-slate-700 hover:text-brand-600 dark:bg-slate-950/90 dark:text-slate-200"
              aria-label={wished ? "Remove from wishlist" : "Add to wishlist"} aria-pressed={wished}>
              <Heart className={`h-4 w-4 ${wished ? "fill-rose-500 text-rose-500" : ""}`} />
            </button>
            <button type="button" onClick={() => setPreviewOpen(true)}
              className="flex size-9 items-center justify-center rounded-sm bg-white/95 text-slate-700 hover:text-brand-600 dark:bg-slate-950/90 dark:text-slate-200"
              aria-label={`Quick preview: ${product.name}`}>
              <Eye className="size-4" />
            </button>
          </div>
        </div>
        <div className="flex flex-1 flex-col p-2.5 sm:p-4">
          {product.category && <p className="mb-1 text-[11px] font-medium text-slate-600 dark:text-slate-400">{product.category.name}</p>}
          <Link href={`/products/${product.slug}`} className="hover:text-brand-600 dark:hover:text-brand-300">
            <h3 className="line-clamp-2 min-h-9 text-sm font-semibold leading-tight">{product.name}</h3>
          </Link>
          <div className="my-1 flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400">
            <Star className="size-3 fill-amber-500 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>{product.rating} ({product.reviewCount})</span>
          </div>
          <Price amount={product.price} compareAt={product.compareAt} className="mb-2 text-sm font-bold text-slate-950 sm:text-base dark:text-white" compareClassName="text-xs" />
          <Button size="sm" variant="secondary" className="mt-auto min-h-9 w-full gap-1 px-1 text-xs" disabled={product.stock <= 0} onClick={handleAddToCart}>
            <ShoppingCart className="hidden size-3.5 sm:block" aria-hidden="true" />
            {product.stock > 0 ? "Add to Cart" : "Out of stock"}
          </Button>
        </div>
      </article>
      <ProductQuickPreview
        product={product}
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onAddToCart={() => handleAddToCart()}
      />
    </>
  );
}

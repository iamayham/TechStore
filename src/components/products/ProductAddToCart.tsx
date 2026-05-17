"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCartStore } from "@/store/cart";
import toast from "react-hot-toast";

interface ProductAddToCartProps {
  productId: string;
  stock: number;
}

export default function ProductAddToCart({ productId, stock }: ProductAddToCartProps) {
  const { user } = useAuth();
  const { addLocal } = useCartStore();
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (stock < 1) {
      toast.error("Out of stock");
      return;
    }
    setLoading(true);
    try {
      if (user) {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, quantity }),
        });
        if (!res.ok) throw new Error();
        toast.success("Added to cart!");
      } else {
        addLocal(productId, quantity);
        toast.success("Added to cart! Sign in to sync.");
      }
    } catch {
      toast.error("Failed to add to cart");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700">
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="flex h-11 w-11 items-center justify-center text-slate-600 hover:text-brand-500 dark:text-slate-300"
          aria-label="Decrease quantity"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-12 text-center text-sm font-semibold">{quantity}</span>
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
          disabled={quantity >= stock}
          className="flex h-11 w-11 items-center justify-center text-slate-600 hover:text-brand-500 disabled:opacity-40 dark:text-slate-300"
          aria-label="Increase quantity"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <Button size="lg" loading={loading} onClick={handleAdd} disabled={stock < 1} className="flex-1 sm:flex-none">
        <ShoppingCart className="h-5 w-5" />
        {stock < 1 ? "Out of Stock" : "Add to Cart"}
      </Button>
    </div>
  );
}

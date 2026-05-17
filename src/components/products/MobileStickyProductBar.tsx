"use client";

import { ShoppingCart } from "lucide-react";
import Price from "@/components/ui/Price";
import Button from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCartStore } from "@/store/cart";
import toast from "react-hot-toast";

interface MobileStickyProductBarProps {
  productId: string;
  price: number;
  compareAt: number | null;
  stock: number;
}

export default function MobileStickyProductBar({
  productId,
  price,
  compareAt,
  stock,
}: MobileStickyProductBarProps) {
  const { user } = useAuth();
  const addLocal = useCartStore((s) => s.addLocal);

  const add = async () => {
    if (stock < 1) {
      toast.error("Out of stock");
      return;
    }

    if (user) {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      if (!res.ok) {
        toast.error("Failed to add to cart");
        return;
      }
    } else {
      addLocal(productId, 1);
    }
    toast.success("Added to cart!");
  };

  return (
    <div className="fixed inset-x-3 bottom-20 z-40 rounded-3xl border border-white/20 bg-white/90 p-3 shadow-2xl shadow-slate-900/15 backdrop-blur-2xl dark:border-slate-800 dark:bg-slate-950/90 md:hidden">
      <div className="flex items-center justify-between gap-3">
        <Price amount={price} compareAt={compareAt} className="text-base font-bold text-slate-900 dark:text-white" />
        <Button size="sm" onClick={add} disabled={stock < 1}>
          <ShoppingCart className="h-4 w-4" />
          Add
        </Button>
      </div>
    </div>
  );
}

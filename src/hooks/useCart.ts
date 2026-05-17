"use client";

import { useState, useEffect, useCallback } from "react";
import { CartItem } from "@/types";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCartStore } from "@/store/cart";
import toast from "react-hot-toast";

export function useCart() {
  const { user } = useAuth();
  const { localItems, clearLocal } = useCartStore();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/cart");
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
      }
    } catch {
      toast.error("Failed to load cart");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const updateQuantity = async (id: string, quantity: number) => {
    try {
      const res = await fetch(`/api/cart/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      if (res.ok) {
        await fetchCart();
      }
    } catch {
      toast.error("Failed to update quantity");
    }
  };

  const removeItem = async (id: string) => {
    try {
      await fetch(`/api/cart/${id}`, { method: "DELETE" });
      await fetchCart();
      toast.success("Item removed");
    } catch {
      toast.error("Failed to remove item");
    }
  };

  const clearCart = async () => {
    try {
      await fetch("/api/cart", { method: "DELETE" });
      setItems([]);
      clearLocal();
    } catch {
      toast.error("Failed to clear cart");
    }
  };

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items,
    loading,
    subtotal,
    itemCount,
    updateQuantity,
    removeItem,
    clearCart,
    refresh: fetchCart,
    localItems,
  };
}

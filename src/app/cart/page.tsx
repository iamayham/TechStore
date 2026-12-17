"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { productPhoto } from "@/lib/product-photos";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCartStore } from "@/store/cart";
import { useCurrency } from "@/hooks/useCurrency";
import { FREE_SHIPPING_THRESHOLD_USD, SHIPPING_FEE_USD } from "@/lib/currency";
import { Product } from "@/types";
import Button from "@/components/ui/Button";
import { api } from "@/lib/api";

interface GuestItem {
  productId: string;
  quantity: number;
  product: Product;
}

export default function CartPage() {
  const { formatPrice } = useCurrency();
  const { user } = useAuth();
  const { items, loading, subtotal, itemCount, updateQuantity, removeItem, localItems } = useCart();
  const { updateLocalQuantity, removeLocal } = useCartStore();
  const [guestItems, setGuestItems] = useState<GuestItem[]>([]);
  const [guestLoading, setGuestLoading] = useState(false);

  useEffect(() => {
    if (user || localItems.length === 0) {
      setGuestItems([]);
      return;
    }
    setGuestLoading(true);
    api<{ products: Product[] }>("/api/products?limit=100")
      .then((data) => {
        const mapped = localItems
          .map((li) => {
            const product = data.products.find((p) => p.id === li.productId);
            return product ? { productId: li.productId, quantity: li.quantity, product } : null;
          })
          .filter(Boolean) as GuestItem[];
        setGuestItems(mapped);
      })
      .catch(() => setGuestItems([]))
      .finally(() => setGuestLoading(false));
  }, [user, localItems]);

  const isGuest = !user;
  const displayItems = isGuest ? guestItems : items;
  const isLoading = isGuest ? guestLoading : loading;

  const guestSubtotal = guestItems.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const guestCount = guestItems.reduce((s, i) => s + i.quantity, 0);
  const total = isGuest ? guestSubtotal : subtotal;
  const count = isGuest ? guestCount : itemCount;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 rounded-md bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  if (displayItems.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-slate-300" />
        <h1 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">Your cart is empty</h1>
        <p className="mb-6 text-slate-500">Add some products to get started</p>
        <Link href="/products">
          <Button>
            Browse Products
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-3xl font-bold text-slate-900 dark:text-white">
        Shopping Cart <span className="text-lg font-normal text-slate-500">({count} items)</span>
      </h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {isGuest
            ? guestItems.map((item) => (
                <CartRow
                  key={item.productId}
                  image={productPhoto(item.product.slug, item.product.images[0])}
                  name={item.product.name}
                  slug={item.product.slug}
                  price={item.product.price}
                  quantity={item.quantity}
                  onDecrease={() => updateLocalQuantity(item.productId, item.quantity - 1)}
                  onIncrease={() => updateLocalQuantity(item.productId, item.quantity + 1)}
                  onRemove={() => removeLocal(item.productId)}
                />
              ))
            : items.map((item) => (
                <CartRow
                  key={item.id}
                  image={productPhoto(item.product.slug, item.product.images[0])}
                  name={item.product.name}
                  slug={item.product.slug}
                  price={item.product.price}
                  quantity={item.quantity}
                  onDecrease={() => updateQuantity(item.id, item.quantity - 1)}
                  onIncrease={() => updateQuantity(item.id, item.quantity + 1)}
                  onRemove={() => removeItem(item.id)}
                />
              ))}
        </div>

        <div className="h-fit rounded-md border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Order Summary</h2>
          <div className="space-y-3 border-b border-slate-200 pb-4 dark:border-slate-700">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-medium">{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Shipping</span>
              <span className="font-medium text-green-600">
                {total >= FREE_SHIPPING_THRESHOLD_USD ? "Free" : formatPrice(SHIPPING_FEE_USD)}
              </span>
            </div>
          </div>
          <div className="mt-4 flex justify-between">
            <span className="font-semibold text-slate-900 dark:text-white">Total</span>
            <span className="text-xl font-bold gradient-text">
              {formatPrice(total + (total >= FREE_SHIPPING_THRESHOLD_USD ? 0 : SHIPPING_FEE_USD))}
            </span>
          </div>
          {isGuest ? (
            <Link href="/login" className="mt-6 block">
              <Button className="w-full" size="lg">
                Sign in to Checkout
              </Button>
            </Link>
          ) : (
            <Link href="/checkout" className="mt-6 block">
              <Button className="w-full" size="lg">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function CartRow({
  image,
  name,
  slug,
  price,
  quantity,
  onDecrease,
  onIncrease,
  onRemove,
}: {
  image: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
}) {
  const { formatPrice } = useCurrency();

  return (
    <div className="flex gap-2.5 rounded-md sm:gap-4 border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <Link href={`/products/${slug}`} className="relative size-16 shrink-0 sm:size-24 overflow-hidden rounded-xl bg-slate-50 dark:bg-slate-800">
        <Image src={image} alt={name} fill className="object-contain p-1" sizes="96px" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/products/${slug}`} className="font-semibold text-slate-900 hover:text-brand-500 dark:text-white">
            {name}
          </Link>
          <button type="button" onClick={onRemove} className="text-slate-400 hover:text-red-500" aria-label="Remove item">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-1">
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
            <button type="button" onClick={onDecrease} aria-label="Decrease quantity" className="flex h-8 w-8 items-center justify-center hover:text-brand-500">
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-sm font-medium">{quantity}</span>
            <button type="button" onClick={onIncrease} aria-label="Increase quantity" className="flex h-8 w-8 items-center justify-center hover:text-brand-500">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <span className="font-bold text-slate-900 dark:text-white">{formatPrice(price * quantity)}</span>
        </div>
      </div>
    </div>
  );
}

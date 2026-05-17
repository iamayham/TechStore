"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, CreditCard, Lock, MapPin, PackageCheck } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/hooks/useCart";
import { api } from "@/lib/api";
import { useCurrency } from "@/hooks/useCurrency";
import { SHIPPING_FEE_USD, FREE_SHIPPING_THRESHOLD_USD } from "@/lib/currency";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import toast from "react-hot-toast";

export default function CheckoutPage() {
  const { formatPrice } = useCurrency();
  const { user, loading: authLoading } = useAuth();
  const { items, subtotal, loading: cartLoading, refresh } = useCart();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    shippingName: "",
    shippingEmail: "",
    shippingPhone: "",
    shippingAddress: "",
    shippingCity: "",
    shippingZip: "",
  });

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        shippingName: user.name || f.shippingName,
        shippingEmail: user.email || f.shippingEmail,
        shippingPhone: user.phone || f.shippingPhone,
        shippingAddress: user.address || f.shippingAddress,
        shippingCity: user.city || f.shippingCity,
        shippingZip: user.zipCode || f.shippingZip,
      }));
    }
  }, [user]);

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD_USD ? 0 : SHIPPING_FEE_USD;
  const total = subtotal + shipping;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await api<{ order: { orderNumber: string } }>("/api/orders", {
        method: "POST",
        body: JSON.stringify(form),
      });
      toast.success(`Order ${data.order.orderNumber} placed!`);
      await refresh();
      router.push("/profile");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || cartLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="mb-4 text-2xl font-bold">Your cart is empty</h1>
        <Link href="/products">
          <Button>Continue Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Secure checkout</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">Complete your order</h1>
      </div>

      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        {[
          { icon: Check, label: "Cart", state: "Ready" },
          { icon: MapPin, label: "Shipping", state: "Current step" },
          { icon: PackageCheck, label: "Confirmation", state: "Next" },
        ].map(({ icon: Icon, label, state }, index) => (
          <div
            key={label}
            className={`rounded-3xl border p-4 ${
              index < 2
                ? "border-brand-500/30 bg-brand-500/10"
                : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            }`}
          >
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl gradient-bg">
              <Icon className="h-5 w-5 text-white" />
            </div>
            <p className="font-semibold text-slate-900 dark:text-white">{label}</p>
            <p className="text-sm text-slate-500">{state}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
              <CreditCard className="h-5 w-5 text-brand-500" />
              Shipping Information
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full Name" id="shippingName" name="shippingName" value={form.shippingName} onChange={handleChange} required />
              <Input label="Email" id="shippingEmail" name="shippingEmail" type="email" value={form.shippingEmail} onChange={handleChange} required />
              <Input label="Phone" id="shippingPhone" name="shippingPhone" value={form.shippingPhone} onChange={handleChange} required />
              <Input label="City" id="shippingCity" name="shippingCity" value={form.shippingCity} onChange={handleChange} required />
              <Input label="ZIP Code" id="shippingZip" name="shippingZip" value={form.shippingZip} onChange={handleChange} required className="sm:col-span-1" />
              <Input label="Address" id="shippingAddress" name="shippingAddress" value={form.shippingAddress} onChange={handleChange} required className="sm:col-span-2" />
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Payment</h2>
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center dark:border-slate-700 dark:bg-slate-800/50">
              <Lock className="mx-auto mb-2 h-8 w-8 text-slate-400" />
              <p className="text-sm text-slate-500">Demo checkout — no real payment required</p>
            </div>
          </section>
        </div>

        <div className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-lg font-semibold">Order Summary</h2>
          <div className="mb-4 max-h-48 space-y-2 overflow-y-auto">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="truncate text-slate-600 dark:text-slate-400">
                  {item.product.name} × {item.quantity}
                </span>
                <span className="shrink-0 font-medium">{formatPrice(item.product.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2 border-t border-slate-200 pt-4 text-sm dark:border-slate-700">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Shipping</span>
              <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between text-base font-bold">
              <span>Total</span>
              <span className="gradient-text">{formatPrice(total)}</span>
            </div>
          </div>
          <Button type="submit" className="mt-6 w-full" size="lg" loading={submitting}>
            Place Order
          </Button>
        </div>
      </form>
    </div>
  );
}

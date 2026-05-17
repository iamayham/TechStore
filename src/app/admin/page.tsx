"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DollarSign, ShoppingBag, Package, Users, TrendingUp } from "lucide-react";
import { api } from "@/lib/api";
import { useCurrency } from "@/hooks/useCurrency";
import { DashboardStats } from "@/types";
import Badge from "@/components/ui/Badge";

export default function AdminDashboardPage() {
  const { formatPrice } = useCurrency();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ stats: DashboardStats }>("/api/admin/stats")
      .then((data) => setStats(data.stats))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
        ))}
      </div>
    );
  }

  if (!stats) {
    return <p className="text-slate-500">Failed to load dashboard stats.</p>;
  }

  const cards = [
    { label: "Total Revenue", value: formatPrice(stats.totalRevenue), icon: DollarSign, color: "from-green-500 to-emerald-600" },
    { label: "Orders", value: stats.totalOrders.toString(), icon: ShoppingBag, color: "from-brand-500 to-accent-700" },
    { label: "Products", value: stats.totalProducts.toString(), icon: Package, color: "from-blue-500 to-indigo-600" },
    { label: "Customers", value: stats.totalUsers.toString(), icon: Users, color: "from-purple-500 to-pink-600" },
  ];
  const activity = [
    { label: "Products", value: stats.totalProducts, color: "from-brand-500 to-accent-700" },
    { label: "Customers", value: stats.totalUsers, color: "from-purple-500 to-pink-600" },
    { label: "Orders", value: stats.totalOrders, color: "from-emerald-500 to-teal-600" },
  ];
  const maxActivity = Math.max(...activity.map((item) => item.value), 1);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-slate-500">Overview of your store performance</p>
      </div>

      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-500/10 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="p-5">
              <div className={`mb-3 inline-flex rounded-xl bg-gradient-to-r ${color} p-2.5`}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-white">Store Activity</h2>
            <Badge variant="success">Live</Badge>
          </div>
          <div className="space-y-5">
            {activity.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-slate-500">{item.label}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{item.value}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                    style={{ width: `${Math.max(8, (item.value / maxActivity) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-950 p-6 text-white shadow-xl shadow-brand-500/10 dark:border-slate-800">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-300">Snapshot</p>
          <h2 className="mt-3 text-2xl font-bold">Premium tech store</h2>
          <p className="mt-3 text-sm leading-6 text-white/65">
            Track orders, manage inventory, and keep the catalog sharp from one clean dashboard.
          </p>
          <Link href="/admin/products" className="mt-6 inline-flex rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-slate-950">
            Manage products
          </Link>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            <TrendingUp className="h-5 w-5 text-brand-500" />
            Recent Orders
          </h2>
          <Link href="/admin/orders" className="text-sm text-brand-500 hover:underline">
            View all
          </Link>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {stats.recentOrders.length === 0 ? (
            <p className="p-6 text-center text-slate-500">No orders yet</p>
          ) : (
            stats.recentOrders.map((order) => (
              <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 px-6 py-4">
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">{order.orderNumber}</p>
                  <p className="text-xs text-slate-500">
                    {order.user?.name || order.shippingName} · {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge>{order.status}</Badge>
                  <span className="font-semibold">{formatPrice(order.total)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

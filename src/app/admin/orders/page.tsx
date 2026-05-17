"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useCurrency } from "@/hooks/useCurrency";
import { Order } from "@/types";
import Badge from "@/components/ui/Badge";
import toast from "react-hot-toast";

const statuses = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

const statusVariant: Record<string, "default" | "success" | "warning" | "danger" | "gradient"> = {
  PENDING: "warning",
  PROCESSING: "gradient",
  SHIPPED: "default",
  DELIVERED: "success",
  CANCELLED: "danger",
};

export default function AdminOrdersPage() {
  const { formatPrice } = useCurrency();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const data = await api<{ orders: Order[] }>("/api/orders?admin=true");
      setOrders(data.orders);
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    try {
      await api(`/api/orders/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success("Order status updated");
      fetchOrders();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Orders</h1>
        <p className="text-slate-500">{orders.length} total orders</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <p className="text-center text-slate-500">No orders yet</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{order.orderNumber}</p>
                  <p className="text-sm text-slate-500">
                    {order.user?.name || order.shippingName} · {order.user?.email || order.shippingEmail}
                  </p>
                  <p className="text-xs text-slate-400">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant={statusVariant[order.status] || "default"}>{order.status}</Badge>
                  <span className="text-lg font-bold">{formatPrice(order.total)}</span>
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/50">
                <p className="mb-2 text-xs font-medium uppercase text-slate-500">Items</p>
                {order.items.map((item) => (
                  <p key={item.id} className="text-slate-700 dark:text-slate-300">
                    {item.product.name} × {item.quantity} — {formatPrice(item.price * item.quantity)}
                  </p>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Ship to: {order.shippingAddress}, {order.shippingCity} {order.shippingZip}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

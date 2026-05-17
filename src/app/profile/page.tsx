"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Package, User as UserIcon, MapPin } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { api } from "@/lib/api";
import { useCurrency } from "@/hooks/useCurrency";
import { User, Order } from "@/types";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";
import toast from "react-hot-toast";

const statusVariant: Record<string, "default" | "success" | "warning" | "danger" | "gradient"> = {
  PENDING: "warning",
  PROCESSING: "gradient",
  SHIPPED: "default",
  DELIVERED: "success",
  CANCELLED: "danger",
};

export default function ProfilePage() {
  const { formatPrice } = useCurrency();
  const { user: authUser, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", address: "", city: "", zipCode: "" });

  useEffect(() => {
    if (!authLoading && !authUser) router.replace("/login");
  }, [authUser, authLoading, router]);

  useEffect(() => {
    if (!authUser) return;
    Promise.all([
      api<{ user: User }>("/api/users/profile"),
      api<{ orders: Order[] }>("/api/orders"),
    ])
      .then(([profileData, ordersData]) => {
        setProfile(profileData.user);
        setOrders(ordersData.orders);
        setForm({
          name: profileData.user.name,
          phone: profileData.user.phone || "",
          address: profileData.user.address || "",
          city: profileData.user.city || "",
          zipCode: profileData.user.zipCode || "",
        });
      })
      .catch(() => toast.error("Failed to load profile"))
      .finally(() => setLoading(false));
  }, [authUser]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await api<{ user: User }>("/api/users/profile", {
        method: "PUT",
        body: JSON.stringify(form),
      });
      setProfile(data.user);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">My Profile</h1>
          <p className="text-slate-500">{profile.email}</p>
        </div>
        <Button variant="outline" onClick={() => logout().then(() => router.push("/"))}>
          Sign Out
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-1">
          <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
            <UserIcon className="h-5 w-5 text-brand-500" />
            Account Details
          </h2>
          <Input label="Name" id="name" name="name" value={form.name} onChange={handleChange} required />
          <Input label="Phone" id="phone" name="phone" value={form.phone} onChange={handleChange} />
          <h3 className="flex items-center gap-2 pt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
            <MapPin className="h-4 w-4" />
            Address
          </h3>
          <Input label="Street" id="address" name="address" value={form.address} onChange={handleChange} />
          <Input label="City" id="city" name="city" value={form.city} onChange={handleChange} />
          <Input label="ZIP" id="zipCode" name="zipCode" value={form.zipCode} onChange={handleChange} />
          <Button type="submit" loading={saving} className="w-full">
            Save Changes
          </Button>
        </form>

        <div className="lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <Package className="h-5 w-5 text-brand-500" />
            Order History
          </h2>
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center dark:border-slate-800">
              <p className="text-slate-500">No orders yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{order.orderNumber}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={statusVariant[order.status] || "default"}>{order.status}</Badge>
                      <span className="font-bold">{formatPrice(order.total)}</span>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                    {order.items.map((item) => (
                      <p key={item.id}>
                        {item.product.name} × {item.quantity} — {formatPrice(item.price * item.quantity)}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

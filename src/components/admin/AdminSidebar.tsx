"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderOpen,
  ShoppingBag,
  Users,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderOpen },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/users", label: "Users", icon: Users },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 border-b md:w-56 md:border-b-0 md:border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col px-3 py-2 md:sticky md:top-0 md:h-screen md:p-4">
        <div className="mb-1 flex items-baseline gap-2 px-1 md:mb-6 md:block md:px-2">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">Store admin</h2>
          <p className="text-xs text-slate-500">Manage your store</p>
        </div>
        <nav aria-label="Store administration" className="flex flex-1 gap-1 overflow-x-auto md:block md:space-y-1">
          {links.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-md px-2 py-2 text-xs md:gap-3 md:px-3 md:text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-50 text-brand-800 dark:bg-brand-900/40 dark:text-brand-200"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <Link
          href="/"
          className="mt-1 flex w-fit items-center gap-2 rounded-md px-2 py-2 md:mt-4 text-sm text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-500 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Store
        </Link>
      </div>
    </aside>
  );
}

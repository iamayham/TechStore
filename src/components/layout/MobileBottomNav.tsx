"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, PackageSearch, ShoppingBag, User } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/products", label: "Shop", icon: PackageSearch },
  { href: "/categories", label: "Categories", icon: LayoutGrid },
  { href: "/cart", label: "Cart", icon: ShoppingBag },
  { href: "/profile", label: "Account", icon: User },
];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const count = useCartStore((s) => s.getLocalCount());

  return (
    <nav className="fixed inset-x-3 bottom-3 z-50 rounded-3xl border border-white/20 bg-white/85 p-2 shadow-2xl shadow-slate-900/15 backdrop-blur-2xl dark:border-slate-800 dark:bg-slate-950/85 md:hidden">
      <div className="grid grid-cols-5 gap-1">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex h-12 items-center justify-center rounded-2xl text-slate-500 transition",
                active && "text-white"
              )}
              aria-label={label}
            >
              {active && (
                <motion.span
                  layoutId="mobile-bottom-active"
                  className="absolute inset-0 rounded-2xl gradient-bg shadow-lg shadow-brand-500/25"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <Icon className="relative z-10 h-5 w-5" />
              {href === "/cart" && count > 0 && (
                <motion.span
                  initial={{ scale: 0.6 }}
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 2 }}
                  className="absolute right-2 top-1 z-20 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white"
                >
                  {count > 9 ? "9+" : count}
                </motion.span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

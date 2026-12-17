"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ShoppingCart,
  Search,
  Menu,
  X,
  Sun,
  Moon,
  User,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";
import { useThemeStore } from "@/store/theme";
import { useCartStore } from "@/store/cart";
import CurrencySelector from "@/components/layout/CurrencySelector";
import SearchDrawer from "@/components/layout/SearchDrawer";
import CartDrawer from "@/components/layout/CartDrawer";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Shop" },
  { href: "/categories", label: "Categories" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { dark, toggle } = useThemeStore();
  const { getLocalCount } = useCartStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const fetchCount = async () => {
      if (user) {
        try {
          const res = await fetch("/api/cart");
          if (res.ok) {
            const data = await res.json();
            setCartCount(data.items?.reduce((s: number, i: { quantity: number }) => s + i.quantity, 0) || 0);
          }
        } catch {
          setCartCount(getLocalCount());
        }
      } else {
        setCartCount(getLocalCount());
      }
    };
    fetchCount();
    const interval = setInterval(fetchCount, 3000);
    return () => clearInterval(interval);
  }, [user, getLocalCount]);

  const isAdmin = user?.role === "ADMIN";

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <nav aria-label="Main navigation" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1 px-3 sm:gap-5 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0">
          <Image src="/logo.png" alt="TechStore" width={361} height={121} className="h-7 w-auto sm:h-10" priority />
        </Link>
        <div className="hidden h-full items-stretch gap-5 md:flex lg:gap-7">
          {navLinks.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined}
              className={cn("flex items-center border-b-2 px-0.5 text-sm font-semibold transition-colors",
                active ? "border-brand-500 text-brand-700 dark:text-brand-300" : "border-transparent text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-300")}>
              {link.label}
            </Link>;
          })}
        </div>

        <div className="flex items-center gap-0 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Open search"
          >
            <Search className="h-5 w-5" />
          </button>

          <div className="hidden sm:block">
            <CurrencySelector />
          </div>

          <button
            onClick={toggle}
            className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="relative rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Open cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <motion.span
                initial={{ scale: 0.7 }}
                animate={{ scale: [1, 1.18, 1] }}
                transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 2.5 }}
                className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full gradient-bg text-[10px] font-bold text-white shadow-lg shadow-brand-500/30"
              >
                {cartCount > 9 ? "9+" : cartCount}
              </motion.span>
            )}
          </button>

          {user ? (
            <div className="hidden items-center gap-1 sm:flex">
              {isAdmin && (
                <Link
                  href="/admin"
                  className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <LayoutDashboard className="h-5 w-5" />
                </Link>
              )}
              <Link
                href="/profile"
                className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <User className="h-5 w-5" />
              </Link>
              <button
                onClick={logout}
                className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-md gradient-bg px-4 py-2 text-sm font-medium text-white sm:block"
            >
              Sign In
            </Link>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="rounded-lg p-2 text-slate-600 md:hidden dark:text-slate-300"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="border-t border-slate-200/50 bg-white/90 px-4 py-4 shadow-xl backdrop-blur-2xl dark:border-slate-800/50 dark:bg-slate-950/90 md:hidden"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block rounded-2xl px-4 py-3 text-sm font-medium transition",
                  pathname === link.href ? "gradient-bg text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
                )}
              >
                {link.label}
              </Link>
            ))}
            {!user && (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="mt-2 block rounded-2xl gradient-bg px-4 py-3 text-center text-sm font-medium text-white shadow-lg shadow-brand-500/20"
              >
                Sign In
              </Link>
            )}
            <div className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-800">
              <p className="mb-2 text-xs font-medium text-slate-500">Currency</p>
              <CurrencySelector />
            </div>
            {user && (
              <>
                <Link href="/profile" onClick={() => setMobileOpen(false)} className="mt-2 block rounded-2xl px-4 py-3 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900">
                  Profile
                </Link>
                {isAdmin && (
                  <Link href="/admin" onClick={() => setMobileOpen(false)} className="block rounded-2xl px-4 py-3 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900">
                    Admin Dashboard
                  </Link>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <SearchDrawer open={searchOpen} onClose={() => setSearchOpen(false)} />
      <CartDrawer open={cartOpen} count={cartCount} onClose={() => setCartOpen(false)} />
    </header>
  );
}

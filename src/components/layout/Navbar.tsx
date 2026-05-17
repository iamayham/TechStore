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
  { href: "/products", label: "Products" },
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    <header
      className={cn(
        "fixed top-0 right-0 left-0 z-50 border-b transition-all duration-300",
        "border-white/20 bg-white/75 shadow-sm backdrop-blur-2xl dark:border-slate-800/70 dark:bg-slate-950/75",
        scrolled && "shadow-xl shadow-slate-900/5 dark:shadow-black/20"
      )}
    >
      <nav className="mx-auto flex h-24 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="TechStore" width={260} height={74} className="h-16 w-auto sm:h-20" priority />
        </Link>

        <div className="hidden items-center gap-1 rounded-full border border-slate-200/70 bg-white/60 p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-all",
                pathname === link.href
                  ? "gradient-bg text-white shadow-lg shadow-brand-500/20"
                  : "text-slate-600 hover:text-brand-500 dark:text-slate-300 dark:hover:text-brand-400"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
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
              className="hidden rounded-xl gradient-bg px-4 py-2 text-sm font-medium text-white sm:block"
            >
              Sign In
            </Link>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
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

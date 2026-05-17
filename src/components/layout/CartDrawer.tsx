"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, X, ArrowRight, Sparkles } from "lucide-react";
import Button from "@/components/ui/Button";

interface CartDrawerProps {
  open: boolean;
  count: number;
  onClose: () => void;
}

export default function CartDrawer({ open, count, onClose }: CartDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] bg-slate-950/40 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.aside
            className="ml-auto flex h-full w-full max-w-md flex-col border-l border-white/20 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-500">
                  Shopping bag
                </p>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {count} {count === 1 ? "item" : "items"}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-700 shadow-lg shadow-brand-500/25">
                <ShoppingBag className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {count > 0 ? "Ready when you are" : "Your cart is waiting"}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Review your selections, adjust quantities, and continue to checkout from the full cart page.
              </p>
              <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row">
                <Link href="/cart" onClick={onClose} className="flex-1">
                  <Button className="w-full">
                    View Cart
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/products" onClick={onClose} className="flex-1">
                  <Button variant="secondary" className="w-full">
                    Shop More
                  </Button>
                </Link>
              </div>
            </div>

            <div className="border-t border-slate-200 p-5 dark:border-slate-800">
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                <Sparkles className="h-5 w-5 shrink-0 text-brand-500" />
                Free shipping unlocks automatically on eligible orders.
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

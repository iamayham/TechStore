import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

import { formatCurrency, type CurrencyCode } from "./currency";

/** Format USD base amount (defaults to USD). Prefer `useCurrency()` or `<Price />` in client UI. */
export function formatPrice(price: number | string, currency: CurrencyCode = "USD") {
  return formatCurrency(price, currency);
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateOrderNumber() {
  return `TS-${Date.now().toString(36).toUpperCase()}`;
}

export function parseImages(images: unknown): string[] {
  if (Array.isArray(images)) return images as string[];
  if (typeof images === "string") {
    try {
      const parsed = JSON.parse(images);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

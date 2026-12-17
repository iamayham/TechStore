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

const retiredDemoImage = "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800";
const iphoneDemoImage = "/images/products/iphone-16-pro.webp";

export function parseImages(images: unknown): string[] {
  let values: unknown = images;
  if (typeof values === "string") {
    try {
      values = JSON.parse(values);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(values)) return [];
  return values
    .filter((value): value is string => typeof value === "string" && value.length > 0)
    .map((value) => value === retiredDemoImage ? iphoneDemoImage : value);
}

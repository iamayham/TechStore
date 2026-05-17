import { Product } from "@/types";
import ProductCard from "./ProductCard";
import Link from "next/link";

interface ProductGridProps {
  products: Product[];
}

export default function ProductGrid({ products }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-16 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
        <p className="text-lg font-semibold text-slate-900 dark:text-white">No products found</p>
        <p className="mt-2 text-slate-500">Try clearing filters or browsing the full catalog.</p>
        <Link
          href="/products"
          className="mt-6 inline-flex rounded-2xl gradient-bg px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/20"
        >
          Reset filters
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} index={i} />
      ))}
    </div>
  );
}

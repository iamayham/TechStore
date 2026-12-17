import Link from "next/link";
import Image from "next/image";
import { Gamepad2, Headphones, Laptop, Mouse, Smartphone, Watch, Boxes } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Category } from "@/types";

const categoryIcons = {
  smartphones: Smartphone,
  laptops: Laptop,
  audio: Headphones,
  wearables: Watch,
  accessories: Mouse,
  gaming: Gamepad2,
};

export const metadata = {
  title: "Categories",
  description: "Browse all product categories at TechStore.",
};

async function getCategories(): Promise<Category[]> {
  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    });
    return categories.map((c) => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }));
  } catch {
    return [];
  }
}

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

      <div className="mb-7 border-b border-slate-200 pb-5 dark:border-slate-800">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Browse the catalog</p>
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
          Shop by category
        </h1>
        <p className="mt-2 text-slate-500">Find the right section for what you’re shopping for.</p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-md border border-dashed border-slate-200 py-16 text-center dark:border-slate-800">
          <p className="text-slate-500">No categories available yet.</p>
        </div>
      ) : (
        <div className="relative grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {categories.map((cat) => {
            const Icon = categoryIcons[cat.slug as keyof typeof categoryIcons] || Boxes;
            return (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              className="group overflow-hidden rounded-md border border-slate-200 bg-white transition-all duration-300 hover:border-brand-400 hover:shadow-brand-500/10 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
                {cat.image ? (
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center gradient-bg opacity-20">
                    <span className="text-4xl font-bold text-white">{cat.name[0]}</span>
                  </div>
                )}
              </div>
              <div className="flex items-start gap-2 px-3 pt-3 sm:px-4">
                <Icon className="mt-0.5 size-4 shrink-0 text-brand-600 dark:text-brand-300" aria-hidden="true" />
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold sm:text-base">{cat.name}</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{cat._count?.products ?? 0} products</p>
                </div>
              </div>
              {cat.description && (
                <p className="line-clamp-2 px-3 pb-3 pt-2 sm:px-4 text-sm text-slate-600 dark:text-slate-400">{cat.description}</p>
              )}
            </Link>
          )})}
        </div>
      )}
    </div>
  );
}

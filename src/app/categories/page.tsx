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
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 tech-grid opacity-60" />
      <div className="relative mb-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Collections</p>
        <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
          Shop by <span className="gradient-text">Category</span>
        </h1>
        <p className="mt-2 text-slate-500">Explore our curated collections of premium tech</p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 py-16 text-center dark:border-slate-800">
          <p className="text-slate-500">No categories available yet.</p>
        </div>
      ) : (
        <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const Icon = categoryIcons[cat.slug as keyof typeof categoryIcons] || Boxes;
            return (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:rotate-[0.4deg] hover:shadow-2xl hover:shadow-brand-500/10 dark:border-slate-800 dark:bg-slate-900"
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
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white shadow-lg backdrop-blur transition group-hover:scale-110">
                  <Icon className="h-6 w-6" />
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <h2 className="text-xl font-bold text-white">{cat.name}</h2>
                  <p className="text-sm text-white/80">{cat._count?.products || 0} products</p>
                </div>
                <div className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 gradient-bg transition-transform duration-300 group-hover:scale-x-100" />
              </div>
              {cat.description && (
                <p className="line-clamp-2 p-4 text-sm text-slate-600 dark:text-slate-400">{cat.description}</p>
              )}
            </Link>
          )})}
        </div>
      )}
    </div>
  );
}

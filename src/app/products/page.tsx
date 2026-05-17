import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/utils";
import ProductGrid from "@/components/products/ProductGrid";
import ProductFilters from "@/components/products/ProductFilters";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import { Product, Category } from "@/types";
import { Prisma } from "@prisma/client";

export const metadata = {
  title: "Products",
  description: "Browse our collection of premium tech products and gadgets.",
};

interface PageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    featured?: string;
    bestSeller?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    page?: string;
  }>;
}

async function getProducts(params: {
  category?: string;
  search?: string;
  featured?: string;
  bestSeller?: string;
  sort?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: string;
}) {
  const page = parseInt(params.page || "1");
  const limit = 12;
  const skip = (page - 1) * limit;

  const where: Prisma.ProductWhereInput = {};
  if (params.category) where.category = { slug: params.category };
  if (params.search) {
    where.OR = [
      { name: { contains: params.search } },
      { description: { contains: params.search } },
    ];
  }
  if (params.featured === "true") where.featured = true;
  if (params.bestSeller === "true") where.bestSeller = true;
  const minPrice = params.minPrice ? Number(params.minPrice) : null;
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : null;
  if (minPrice != null || maxPrice != null) {
    where.price = {
      ...(minPrice != null && Number.isFinite(minPrice) ? { gte: minPrice } : {}),
      ...(maxPrice != null && Number.isFinite(maxPrice) ? { lte: maxPrice } : {}),
    };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    params.sort === "price-asc"
      ? { price: "asc" }
      : params.sort === "price-desc"
        ? { price: "desc" }
        : params.sort === "rating"
          ? { rating: "desc" }
          : { createdAt: "desc" };

  try {
    const [products, total, categories] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { category: true },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
      prisma.category.findMany({ orderBy: { name: "asc" } }),
    ]);

    const serialize = (p: (typeof products)[0]): Product => ({
      ...p,
      price: Number(p.price),
      compareAt: p.compareAt ? Number(p.compareAt) : null,
      images: parseImages(p.images),
      specs: p.specs as Record<string, string> | null,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
      category: p.category
        ? { ...p.category, createdAt: p.category.createdAt.toISOString(), updatedAt: p.category.updatedAt.toISOString() }
        : undefined,
    });

    return {
      products: products.map(serialize),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      categories: categories.map((c): Category => ({
        ...c,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      })),
    };
  } catch {
    return { products: [], pagination: { page: 1, limit: 12, total: 0, pages: 0 }, categories: [] };
  }
}

async function ProductsContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const { products, pagination, categories } = await getProducts(params);

  return (
    <>
      <ProductFilters categories={categories} />
      <ProductGrid products={products} />
      {pagination.pages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={`/products?${new URLSearchParams({ ...params, page: String(p) } as Record<string, string>).toString()}`}
              className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-medium ${
                p === pagination.page
                  ? "gradient-bg text-white"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </>
  );
}

export default function ProductsPage(props: PageProps) {
  return (
    <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 tech-grid opacity-60" />
      <div className="relative mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Premium catalog</p>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">All Products</h1>
        <p className="mt-1 text-slate-500">Discover our full collection of tech products</p>
      </div>
      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductsContent {...props} />
      </Suspense>
    </div>
  );
}

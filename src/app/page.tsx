import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Boxes,
  Gamepad2,
  Headphones,
  Laptop,
  Mouse,
  Smartphone,
  Watch,
  LayoutDashboard,
  ShoppingBag,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/utils";
import { isVerifiedProductPhoto, productPhoto } from "@/lib/product-photos";
import ProductCard from "@/components/products/ProductCard";
import ProductGrid from "@/components/products/ProductGrid";
import { Product, Category } from "@/types";
import RecentlyViewedProducts from "@/components/products/RecentlyViewedProducts";
import Price from "@/components/ui/Price";

export const dynamic = "force-dynamic";

const categoryIcons = {
  smartphones: Smartphone,
  laptops: Laptop,
  audio: Headphones,
  wearables: Watch,
  accessories: Mouse,
  gaming: Gamepad2,
};

function CategoryIcon({ slug }: { slug: string }) {
  const Icon = categoryIcons[slug as keyof typeof categoryIcons] ?? Boxes;
  return <Icon className="size-5 shrink-0 text-brand-600 dark:text-brand-300" aria-hidden="true" />;
}

async function getHomeData() {
  try {
    const [products, categories] = await Promise.all([
      prisma.product.findMany({
        include: { category: true },
        orderBy: { rating: "desc" },
      }),
      prisma.category.findMany({
        include: { _count: { select: { products: true } } },
        orderBy: { name: "asc" },
      }),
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

    const all = products.map(serialize);
    const hasPhoto = (p: Product) => Number(isVerifiedProductPhoto(productPhoto(p.slug, p.images[0])));
    const discount = (p: Product) => (p.compareAt ? (p.compareAt - p.price) / p.compareAt : 0);

    return {
      featured: all.filter((p) => p.featured).sort((a, b) => hasPhoto(b) - hasPhoto(a)).slice(0, 8),
      bestSellers: all
        .filter((p) => p.bestSeller)
        .sort((a, b) => b.reviewCount - a.reviewCount)
        .slice(0, 8),
      deals: all
        .filter((p) => discount(p) > 0)
        .sort((a, b) => discount(b) - discount(a))
        .slice(0, 4),
      heroProduct: all.find((p) => p.slug === "iphone-16-pro-256gb" && p.featured),
      categories: categories.map(
        (c): Category => ({
          ...c,
          createdAt: c.createdAt.toISOString(),
          updatedAt: c.updatedAt.toISOString(),
        })
      ),
    };
  } catch {
    return { featured: [], bestSellers: [], deals: [], heroProduct: undefined, categories: [] };
  }
}

function SectionHeader({ eyebrow, title, href, linkLabel }: { eyebrow: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">{eyebrow}</p>
        <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">{title}</h2>
      </div>
      {href && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
        >
          {linkLabel || "View all"}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const { featured, bestSellers, deals, heroProduct, categories } = await getHomeData();

  return (
    <>
      <section className="shop-masthead">
        <div className="shop-wrap shop-hero">
          <div className="shop-intro">
            <p className="shop-kicker"><span aria-hidden="true" /> The electronics shop</p>
            <h1>Better tech.<br />Less searching.</h1>
            <p className="shop-intro-copy">Shop phones, computers, audio and gaming gear. Compare the specs that matter.</p>
            <div className="shop-intro-actions">
              <Link href="/products" className="shop-solid">Shop all products <ArrowRight size={16} aria-hidden="true" /></Link>
              <Link href="#try-demo" className="shop-text-link">Try the demo</Link>
            </div>
          </div>
          {heroProduct && (
            <Link href={`/products/${heroProduct.slug}`} className="shop-showcase" aria-label={`Shop ${heroProduct.name}`}>
              <div className="shop-showcase-media">
                <Image src="/images/products/iphone-16-pro.webp" alt="Black titanium iPhone 16 Pro" fill priority sizes="(max-width: 640px) 56vw, (max-width: 1024px) 35vw, 320px" className="object-contain" />
              </div>
              <div className="shop-showcase-copy">
                <p className="shop-showcase-label">Featured phone</p>
                <p className="shop-showcase-name">{heroProduct.name}</p>
                <Price amount={heroProduct.price} compareAt={heroProduct.compareAt} className="text-sm font-semibold text-slate-950 dark:text-slate-50" />
                <span className="shop-showcase-arrow"><ArrowRight size={17} aria-hidden="true" /></span>
              </div>
            </Link>
          )}
        </div>
      </section>

      {categories.length > 0 && (
        <section className="shop-wrap shop-category-band" aria-labelledby="shop-categories">
          <div className="shop-category-heading">
            <h2 id="shop-categories">Shop by category</h2>
            <Link href="/categories" className="shop-text-link">All categories <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className="shop-category-grid">
            {categories.map((cat) => (
              <Link key={cat.slug} href={`/products?category=${encodeURIComponent(cat.slug)}`} className="shop-category">
                <CategoryIcon slug={cat.slug} />
                <span className="min-w-0"><span className="block font-semibold">{cat.name}</span><span className="shop-category-count">{cat._count?.products ?? 0} products</span></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      {featured.length > 0 && (
        <section className="shop-wrap shop-shelf">
          <SectionHeader eyebrow="From the catalog" title="Featured products" href="/products?featured=true" />
          <ProductGrid products={featured} />
        </section>
      )}

      {deals.length > 0 && (
        <section className="shop-wrap shop-shelf">
          <SectionHeader eyebrow="Compare and save" title="Current deals" />
          <ProductGrid products={deals} />
        </section>
      )}

      {/* Best sellers */}
      {bestSellers.length > 0 && (
        <section className="shop-wrap shop-shelf">
          <SectionHeader eyebrow="Customer picks" title="Best sellers" href="/products?bestSeller=true" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {bestSellers.map((product, index) => (
              <div key={product.id} className="min-w-0">
                <ProductCard product={product} index={index} />
              </div>
            ))}
          </div>
        </section>
      )}

      <RecentlyViewedProducts />

      {/* Demo */}
      <section id="try-demo" className="shop-wrap scroll-mt-24 pb-12 pt-7">
        <div className="grid gap-6 rounded-lg border border-slate-200 bg-white p-5 sm:p-8 lg:grid-cols-[1.2fr_1fr] lg:items-center dark:border-brand-500/20 dark:bg-slate-900">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">Portfolio demo</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Explore the store demo
            </h2>
            <p className="mt-3 max-w-xl leading-7 text-slate-600 dark:text-slate-300">
              This is a demo store with sample products, so nothing is charged or shipped. The demo admin sees sample orders and
              customers only, and its changes are switched off.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <a
              href="/api/auth/demo?role=shopper"
              className="flex items-center gap-4 rounded-md border border-slate-200 p-4 transition hover:border-brand-400 dark:border-slate-700"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-brand-600 text-white">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-semibold text-slate-900 dark:text-white">Try as shopper</span>
                <span className="block text-sm text-slate-500">Cart, checkout and order history</span>
              </span>
            </a>
            <a
              href="/api/auth/demo?role=admin"
              className="flex items-center gap-4 rounded-md border border-slate-200 p-4 transition hover:border-brand-400 dark:border-slate-700"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-900">
                <LayoutDashboard className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-semibold text-slate-900 dark:text-white">Try as admin</span>
                <span className="block text-sm text-slate-500">Dashboard, orders and products, view only</span>
              </span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

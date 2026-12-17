import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BadgePercent,
  Heart,
  LayoutDashboard,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/utils";
import ProductCard from "@/components/products/ProductCard";
import ProductGrid from "@/components/products/ProductGrid";
import { Product, Category } from "@/types";
import RecentlyViewedProducts from "@/components/products/RecentlyViewedProducts";
import Price from "@/components/ui/Price";

export const dynamic = "force-dynamic";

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
    const discount = (p: Product) => (p.compareAt ? (p.compareAt - p.price) / p.compareAt : 0);

    return {
      featured: all.filter((p) => p.featured).slice(0, 8),
      bestSellers: all
        .filter((p) => p.bestSeller)
        .sort((a, b) => b.reviewCount - a.reviewCount)
        .slice(0, 8),
      deals: all
        .filter((p) => discount(p) > 0)
        .sort((a, b) => discount(b) - discount(a))
        .slice(0, 4),
      heroPicks: all.filter((p) => p.featured && p.images[0]).slice(0, 3),
      productCount: all.length,
      categories: categories.map(
        (c): Category => ({
          ...c,
          createdAt: c.createdAt.toISOString(),
          updatedAt: c.updatedAt.toISOString(),
        })
      ),
    };
  } catch {
    return { featured: [], bestSellers: [], deals: [], heroPicks: [], productCount: 0, categories: [] };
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
  const { featured, bestSellers, deals, heroPicks, productCount, categories } = await getHomeData();
  const [mainPick, ...sidePicks] = heroPicks;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(99,102,241,0.18),transparent_40%),radial-gradient(circle_at_90%_10%,rgba(249,115,22,0.12),transparent_35%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pt-8 pb-12 sm:px-6 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:px-8 lg:pb-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300">
              <Sparkles className="h-3.5 w-3.5" />
              {productCount > 0 ? `${productCount} products across ${categories.length} categories` : "Phones, laptops, audio and more"}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              Upgrade your setup <span className="gradient-text">without the guesswork.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">
              Compare the latest phones, laptops, audio and gaming gear with clear specs and prices, then check out in a few taps.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:-translate-y-0.5 hover:bg-brand-700"
              >
                Shop all products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="#try-demo"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                Try the live demo
              </Link>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 text-sm">
              {[
                { icon: Truck, label: "Free shipping", value: "On bigger orders" },
                { icon: ShieldCheck, label: "Sign-in", value: "Email codes" },
                { icon: Heart, label: "Wishlist", value: "Saved for later" },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label}>
                  <Icon className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                  <dt className="mt-2 font-semibold text-slate-900 dark:text-white">{label}</dt>
                  <dd className="text-slate-500">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {mainPick ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <Link
                href={`/products/${mainPick.slug}`}
                className="group relative col-span-2 overflow-hidden rounded-3xl bg-slate-900 sm:col-span-1 sm:row-span-2"
              >
                <div className="relative aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-[420px]">
                  <Image
                    src={mainPick.images[0]}
                    alt={mainPick.name}
                    fill
                    priority
                    sizes="(max-width: 640px) 100vw, 40vw"
                    className="object-cover opacity-90 transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-200">Top pick</p>
                    <p className="mt-1 text-lg font-bold leading-snug">{mainPick.name}</p>
                    <Price
                      amount={mainPick.price}
                      compareAt={mainPick.compareAt}
                      className="mt-1 text-base font-semibold text-white"
                      compareClassName="text-sm text-white/60"
                    />
                  </div>
                </div>
              </Link>
              {sidePicks.map((p) => (
                <Link
                  key={p.id}
                  href={`/products/${p.slug}`}
                  className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="relative aspect-square">
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 50vw, 20vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-1 text-sm font-semibold text-slate-900 dark:text-white">{p.name}</p>
                    <Price amount={p.price} className="text-sm font-bold text-brand-600 dark:text-brand-400" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
              <Image
                src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900"
                alt="Laptop, phone and headphones on a desk"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Browse" title="Shop by category" href="/categories" />
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                className="group w-36 shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg sm:w-auto dark:border-slate-800 dark:bg-slate-900"
              >
                {cat.image && (
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 40vw, 16vw"
                      className="object-cover transition duration-500 group-hover:scale-110"
                    />
                  </div>
                )}
                <div className="p-3">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{cat.name}</h3>
                  <p className="text-xs text-slate-500">{cat._count?.products || 0} products</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Featured" title="Popular right now" href="/products?featured=true" />
          <ProductGrid products={featured} />
        </section>
      )}

      {/* Deals */}
      {deals.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl bg-slate-900 p-5 text-white sm:p-8 dark:ring-1 dark:ring-slate-800">
            <div className="mb-6">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-accent-400">
                <BadgePercent className="h-4 w-4" />
                Biggest savings
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">Deals worth a look</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {deals.map((p) => {
                const off = p.compareAt ? Math.round(((p.compareAt - p.price) / p.compareAt) * 100) : 0;
                return (
                  <Link
                    key={p.id}
                    href={`/products/${p.slug}`}
                    className="group flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 transition hover:bg-white/10"
                  >
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white/10">
                      {p.images[0] && <Image src={p.images[0]} alt={p.name} fill sizes="80px" className="object-cover" />}
                    </div>
                    <div className="min-w-0">
                      <span className="inline-block rounded-md bg-accent-500 px-1.5 py-0.5 text-[11px] font-bold">-{off}%</span>
                      <p className="mt-1 line-clamp-2 text-sm font-semibold leading-snug">{p.name}</p>
                      <Price amount={p.price} compareAt={p.compareAt} className="text-sm font-bold text-white" compareClassName="text-xs text-white/50" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Best sellers */}
      {bestSellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Best sellers" title="Most ordered" href="/products?bestSeller=true" />
          <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {bestSellers.map((product, index) => (
              <div key={product.id} className="w-[68vw] shrink-0 snap-start sm:w-auto">
                <ProductCard product={product} index={index} />
              </div>
            ))}
          </div>
        </section>
      )}

      <RecentlyViewedProducts />

      {/* Demo */}
      <section id="try-demo" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 rounded-3xl border border-brand-200 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center dark:border-brand-500/20 dark:bg-slate-900">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-400">Portfolio demo</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Look around as a shopper or as the store admin
            </h2>
            <p className="mt-3 max-w-xl leading-7 text-slate-600 dark:text-slate-300">
              This is a demo store with sample products, so nothing is charged or shipped. The demo admin sees sample orders and
              customers only, and its changes are switched off.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <a
              href="/api/auth/demo?role=shopper"
              className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-brand-400 hover:shadow-md dark:border-slate-700"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-semibold text-slate-900 dark:text-white">Try as shopper</span>
                <span className="block text-sm text-slate-500">Cart, checkout and order history</span>
              </span>
            </a>
            <a
              href="/api/auth/demo?role=admin"
              className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-brand-400 hover:shadow-md dark:border-slate-700"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900">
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

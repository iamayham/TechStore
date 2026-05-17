import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Mail, Shield, Star, Truck, Zap } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/utils";
import ProductCard from "@/components/products/ProductCard";
import ProductGrid from "@/components/products/ProductGrid";
import { Product, Category } from "@/types";
import FlashSaleBanner from "@/components/home/FlashSaleBanner";
import AnimatedStats from "@/components/home/AnimatedStats";
import TrustedBrands from "@/components/home/TrustedBrands";
import RecentlyViewedProducts from "@/components/products/RecentlyViewedProducts";

async function getHomeData() {
  try {
    const [featured, bestSellers, categories] = await Promise.all([
      prisma.product.findMany({
        where: { featured: true },
        take: 4,
        include: { category: true },
        orderBy: { rating: "desc" },
      }),
      prisma.product.findMany({
        where: { bestSeller: true },
        take: 4,
        include: { category: true },
        orderBy: { reviewCount: "desc" },
      }),
      prisma.category.findMany({
        take: 6,
        include: { _count: { select: { products: true } } },
      }),
    ]);

    const serialize = (p: typeof featured[0]): Product => ({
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
      featured: featured.map(serialize),
      bestSellers: bestSellers.map(serialize),
      categories: categories.map((c): Category => ({
        ...c,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      })),
    };
  } catch {
    return { featured: [], bestSellers: [], categories: [] };
  }
}

export default async function HomePage() {
  const { featured, bestSellers, categories } = await getHomeData();

  return (
    <>
      <FlashSaleBanner />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,180,255,0.16),transparent_34%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.16),transparent_30%)]" />
        <div className="absolute inset-0 tech-grid opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-500/10 px-4 py-1.5 text-sm font-medium text-brand-600 dark:text-brand-300">
                <span className="h-2 w-2 rounded-full bg-brand-500 shadow-[0_0_16px_rgba(0,180,255,0.9)]" />
                New Arrivals 2026
              </span>
              <h1 className="mb-6 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
                The Future of{" "}
                <span className="gradient-text">Tech</span> is Here
              </h1>
              <p className="mb-8 max-w-lg text-lg text-slate-600 dark:text-slate-400">
                Discover premium gadgets and cutting-edge technology. Shop the latest smartphones, laptops, and accessories.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-2xl gradient-bg px-8 py-3.5 text-sm font-semibold text-white shadow-xl shadow-brand-500/25 transition hover:-translate-y-0.5 hover:shadow-brand-500/35"
                >
                  Shop Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/70 px-8 py-3.5 text-sm font-semibold shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-brand-500 hover:text-brand-500 dark:border-slate-700 dark:bg-slate-900/70"
                >
                  Browse Categories
                </Link>
              </div>
            </div>
            <div className="relative hidden lg:block">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-brand-500/20 to-accent-700/20 blur-3xl" />
              <Image
                src="https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800"
                alt="Tech products"
                width={600}
                height={500}
                className="relative aspect-[6/5] rounded-3xl object-cover shadow-2xl shadow-slate-900/20"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <AnimatedStats />
      <TrustedBrands />

      {/* Features */}
      <section className="border-y border-slate-200 bg-slate-50/80 py-12 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            { icon: Truck, title: "Free Shipping", desc: "On eligible premium orders" },
            { icon: Shield, title: "Secure Payment", desc: "100% protected checkout" },
            { icon: Zap, title: "Fast Delivery", desc: "2-3 business days" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-500/10 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-bg">
                <Icon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="text-sm text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Why TechStore</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Built for confident upgrades
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Curated catalog", "Only sharp, useful tech products with clean specs and realistic pricing."],
            ["Premium experience", "Smooth browsing, quick preview, wishlist, and cart flows tuned for modern shoppers."],
            ["Reliable checkout", "Clear totals, protected account flow, and simple order management."],
          ].map(([title, text]) => (
            <div key={title} className="group rounded-3xl premium-surface p-6 transition hover:-translate-y-1">
              <div className="mb-5 h-1.5 w-16 rounded-full gradient-bg transition-all group-hover:w-24" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
              <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">Shop by Category</h2>
              <p className="mt-1 text-slate-500">Find exactly what you need</p>
            </div>
            <Link href="/categories" className="text-sm font-medium text-brand-500 hover:underline">
              View All
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                {cat.image && (
                  <div className="relative aspect-square overflow-hidden">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      className="object-cover transition-transform group-hover:scale-110"
                      sizes="200px"
                    />
                  </div>
                )}
                <div className="p-3 text-center">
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
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">Featured Products</h2>
              <p className="mt-1 text-slate-500">Handpicked for you</p>
            </div>
            <Link href="/products?featured=true" className="text-sm font-medium text-brand-500 hover:underline">
              View All
            </Link>
          </div>
          <ProductGrid products={featured} />
        </section>
      )}

      {/* Trending */}
      {bestSellers.length > 0 && (
        <section className="bg-slate-950 py-16 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-300">Trending now</p>
                <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Customer favorites</h2>
              </div>
              <Link href="/products?bestSeller=true" className="text-sm font-medium text-brand-300 hover:underline">
                Explore trending
              </Link>
            </div>
            <div className="flex snap-x gap-4 overflow-x-auto pb-3 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
              {bestSellers.map((product, index) => (
                <div key={product.id} className="w-[78vw] shrink-0 snap-start sm:w-auto">
                  <ProductCard product={product} index={index} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">Best Sellers</h2>
              <p className="mt-1 text-slate-500">Most loved by our customers</p>
            </div>
            <Link href="/products?bestSeller=true" className="text-sm font-medium text-brand-500 hover:underline">
              View All
            </Link>
          </div>
          <ProductGrid products={bestSellers} />
        </section>
      )}

      <RecentlyViewedProducts />

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Reviews</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Loved by everyday upgraders
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Alyssa M.", "The site feels premium and checkout was fast. My laptop arrived packed perfectly."],
            ["Marco D.", "Prices are clear, products are easy to compare, and the mobile experience is smooth."],
            ["Jenna R.", "The product pages gave me everything I needed before buying my headphones."],
          ].map(([name, quote]) => (
            <div key={name} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="leading-7 text-slate-600 dark:text-slate-300">&ldquo;{quote}&rdquo;</p>
              <p className="mt-5 font-semibold text-slate-900 dark:text-white">{name}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-4 mb-16 sm:mx-6 lg:mx-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-slate-950 px-8 py-16 text-center shadow-2xl shadow-brand-500/10 sm:px-16">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,180,255,0.35),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(139,92,246,0.35),transparent_32%)]" />
          <div className="relative">
          <Mail className="mx-auto mb-5 h-8 w-8 text-brand-300" />
          <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">Get the best tech drops first</h2>
          <p className="mx-auto mb-8 max-w-md text-white/70">
            Join thousands of happy customers. Get exclusive deals and early access to new products.
          </p>
          <form className="mx-auto flex max-w-lg flex-col gap-3 sm:flex-row">
            <input
              type="email"
              placeholder="Email address"
              className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-white outline-none placeholder:text-white/45 focus:border-brand-300"
            />
            <button className="rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5" type="button">
              Subscribe
            </button>
          </form>
          </div>
        </div>
      </section>
    </>
  );
}

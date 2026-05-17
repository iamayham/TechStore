import { notFound } from "next/navigation";
import Link from "next/link";
import { Star, ChevronRight, Package, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/utils";
import ProductPricing from "@/components/products/ProductPricing";
import { Product } from "@/types";
import ProductGallery from "@/components/products/ProductGallery";
import ProductAddToCart from "@/components/products/ProductAddToCart";
import ProductWishlistButton from "@/components/products/ProductWishlistButton";
import ProductViewedTracker from "@/components/products/ProductViewedTracker";
import ProductOptions from "@/components/products/ProductOptions";
import MobileStickyProductBar from "@/components/products/MobileStickyProductBar";
import ProductGrid from "@/components/products/ProductGrid";
import Badge from "@/components/ui/Badge";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getProduct(slug: string) {
  try {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: { category: true },
    });
    if (!product) return null;

    const related = await prisma.product.findMany({
      where: { categoryId: product.categoryId, id: { not: product.id } },
      take: 4,
      include: { category: true },
      orderBy: { rating: "desc" },
    });

    const serialize = (p: typeof product): Product => ({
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

    const serializeRelated = (p: (typeof related)[0]): Product => ({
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
      product: serialize(product),
      related: related.map(serializeRelated),
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const data = await getProduct(slug);
  return {
    title: data?.product.name || "Product",
    description: data?.product.description?.slice(0, 160),
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getProduct(slug);
  if (!data) notFound();

  const { product, related } = data;
  const discount = product.compareAt
    ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <ProductViewedTracker productId={product.id} />
      <MobileStickyProductBar
        productId={product.id}
        price={product.price}
        compareAt={product.compareAt}
        stock={product.stock}
      />
      <nav className="mb-6 flex flex-wrap items-center gap-1 text-sm text-slate-500">
        <Link href="/" className="hover:text-brand-500">Home</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/products" className="hover:text-brand-500">Products</Link>
        {product.category && (
          <>
            <ChevronRight className="h-4 w-4" />
            <Link href={`/products?category=${product.category.slug}`} className="hover:text-brand-500">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-4 w-4" />
        <span className="text-slate-900 dark:text-white">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={product.images} name={product.name} />

        <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-5 shadow-xl shadow-slate-900/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/70 sm:p-8">
          <div className="mb-3 flex flex-wrap gap-2">
            {product.featured && <Badge variant="gradient">Featured</Badge>}
            {product.bestSeller && <Badge variant="success">Best Seller</Badge>}
            {discount > 0 && <Badge variant="danger">-{discount}%</Badge>}
          </div>
          {product.category && (
            <p className="mb-2 text-sm font-medium text-brand-500">{product.category.name}</p>
          )}
          <h1 className="mb-4 text-3xl font-bold text-slate-900 dark:text-white">{product.name}</h1>
          <div className="mb-4 flex items-center gap-2">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${i < Math.round(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-slate-300"}`}
                />
              ))}
            </div>
            <span className="text-sm text-slate-500">
              {product.rating} ({product.reviewCount} reviews)
            </span>
          </div>
          <ProductPricing price={product.price} compareAt={product.compareAt} />
          <p className="mb-6 leading-relaxed text-slate-600 dark:text-slate-400">{product.description}</p>
          <ProductOptions />
          <div className="mb-6 flex items-center gap-2 text-sm">
            <Package className="h-4 w-4 text-slate-400" />
            <span className={product.stock > 0 ? "text-green-600" : "text-red-500"}>
              {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
            </span>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ProductAddToCart productId={product.id} stock={product.stock} />
            <ProductWishlistButton productId={product.id} />
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Truck, label: "Fast delivery", text: "Tracked shipping" },
              { icon: ShieldCheck, label: "Secure checkout", text: "Encrypted payments" },
              { icon: RotateCcw, label: "Easy returns", text: "7-day support" },
            ].map(({ icon: Icon, label, text }) => (
              <div key={label} className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950/60">
                <Icon className="mb-2 h-5 w-5 text-brand-500" />
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
                <p className="text-xs text-slate-500">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {product.specs && Object.keys(product.specs).length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">Specifications</h2>
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-sm">
              <tbody>
                {Object.entries(product.specs).map(([key, value], i) => (
                  <tr
                    key={key}
                    className={i % 2 === 0 ? "bg-slate-50 dark:bg-slate-900/50" : "bg-white dark:bg-slate-900"}
                  >
                    <td className="px-6 py-3 font-medium text-slate-900 dark:text-white">{key}</td>
                    <td className="px-6 py-3 text-slate-600 dark:text-slate-400">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="mt-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-500">Customer feedback</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">Reviews</h2>
          </div>
          <span className="rounded-full bg-brand-500/10 px-4 py-2 text-sm font-semibold text-brand-600 dark:text-brand-300">
            {product.rating} average
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Verified buyer", "The quality feels premium and setup was effortless."],
            ["Power user", "Fast, polished, and exactly what I expected from a high-end tech store."],
            ["Gift shopper", "Great packaging and clear product details made the purchase easy."],
          ].map(([name, quote]) => (
            <div key={name} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="leading-7 text-slate-600 dark:text-slate-300">&ldquo;{quote}&rdquo;</p>
              <p className="mt-5 text-sm font-semibold text-slate-900 dark:text-white">{name}</p>
            </div>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">Related Products</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}

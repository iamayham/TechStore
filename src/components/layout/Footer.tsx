import Link from "next/link";
import Image from "next/image";
import { Facebook, Twitter, Instagram, Youtube } from "lucide-react";

const footerLinks = {
  shop: [
    { label: "All Products", href: "/products" },
    { label: "Categories", href: "/categories" },
    { label: "Best Sellers", href: "/products?bestSeller=true" },
    { label: "Featured", href: "/products?featured=true" },
  ],
  support: [
    { label: "Contact Us", href: "#" },
    { label: "FAQs", href: "#" },
    { label: "Shipping", href: "#" },
    { label: "Returns", href: "#" },
  ],
  company: [
    { label: "About Us", href: "#" },
    { label: "Careers", href: "#" },
    { label: "Blog", href: "#" },
    { label: "Press", href: "#" },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Image src="/logo.png" alt="TechStore" width={140} height={40} className="mb-4 h-8 w-auto" />
            <p className="mb-4 max-w-xs text-sm text-slate-600 dark:text-slate-400">
              Your premium destination for the latest tech products and gadgets. Quality you can trust.
            </p>
            <div className="flex gap-3">
              {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="rounded-lg bg-slate-200 p-2 text-slate-600 transition-colors hover:bg-brand-500 hover:text-white dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-brand-500"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="mb-3 text-sm font-semibold capitalize text-slate-900 dark:text-white">{title}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={`${title}-${link.label}`}>
                    <Link href={link.href} className="text-sm text-slate-600 transition-colors hover:text-brand-500 dark:text-slate-400">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 sm:flex-row dark:border-slate-800">
          <p className="text-sm text-slate-500">&copy; {new Date().getFullYear()} TechStore. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-slate-500">
            <Link href="#" className="hover:text-brand-500">Privacy Policy</Link>
            <Link href="#" className="hover:text-brand-500">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

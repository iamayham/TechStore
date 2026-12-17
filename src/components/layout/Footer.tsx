import Link from "next/link";
import Image from "next/image";
import { Github, Globe } from "lucide-react";

const footerLinks = [
  {
    title: "Shop",
    links: [
      { label: "All products", href: "/products" },
      { label: "Categories", href: "/categories" },
      { label: "Best sellers", href: "/products?bestSeller=true" },
      { label: "Featured", href: "/products?featured=true" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Your cart", href: "/cart" },
      { label: "Your profile and orders", href: "/profile" },
      { label: "Try the demo", href: "/#try-demo" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Image src="/logo.png" alt="TechStore" width={361} height={121} className="mb-3 h-8 w-auto" />
            <p className="max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-400">
              TechStore is an electronics storefront demo. All orders are for testing: no charges or shipping.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href="https://github.com/iamayham/TechStore"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-400 hover:text-brand-600 dark:border-slate-700 dark:text-slate-300"
              >
                <Github className="h-4 w-4" />
                Source code
              </a>
              <a
                href="https://ayhamdev.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-400 hover:text-brand-600 dark:border-slate-700 dark:text-slate-300"
              >
                <Globe className="h-4 w-4" />
                ayhamdev.com
              </a>
            </div>
          </div>

          {footerLinks.map((group) => (
            <div key={group.title}>
              <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">{group.title}</h3>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-slate-600 transition-colors hover:text-brand-600 dark:text-slate-400">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-col gap-2 border-t border-slate-200 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <p>&copy; {new Date().getFullYear()} TechStore demo <span aria-hidden="true">·</span>{" "}
            <a href="/image-credits.txt" className="underline underline-offset-2">Photo credits</a>
          </p>
          <p>
            Built by{" "}
            <a href="https://ayhamdev.com" target="_blank" rel="noopener noreferrer" className="font-medium text-slate-700 hover:text-brand-600 dark:text-slate-300">
              Ayham Kalsam
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

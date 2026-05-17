"use client";

const brands = ["Apple", "Samsung", "Sony", "Bose", "Anker", "Logitech", "Dell", "Nintendo"];

export default function TrustedBrands() {
  return (
    <section className="overflow-hidden border-y border-slate-200/70 bg-white py-8 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto mb-5 max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
          Curated from trusted tech ecosystems
        </p>
      </div>
      <div className="flex whitespace-nowrap">
        <div className="animate-[brand-scroll_24s_linear_infinite]">
          {[...brands, ...brands].map((brand, index) => (
            <span
              key={`${brand}-${index}`}
              className="mx-6 inline-flex text-xl font-bold text-slate-300 transition hover:text-brand-500 dark:text-slate-700"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
      <style jsx>{`
        @keyframes brand-scroll {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </section>
  );
}

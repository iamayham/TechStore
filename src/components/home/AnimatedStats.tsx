"use client";

import { motion } from "framer-motion";

const stats = [
  { value: "20+", label: "Premium products" },
  { value: "4.8", label: "Average rating" },
  { value: "2-3d", label: "Fast delivery" },
  { value: "24/7", label: "Support ready" },
];

export default function AnimatedStats() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-3 rounded-3xl premium-surface p-3 sm:grid-cols-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ delay: index * 0.08 }}
            className="rounded-2xl bg-slate-50 p-5 text-center dark:bg-slate-950/50"
          >
            <p className="text-2xl font-bold gradient-text sm:text-3xl">{stat.value}</p>
            <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

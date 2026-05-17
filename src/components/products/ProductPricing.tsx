"use client";

import Price from "@/components/ui/Price";

interface ProductPricingProps {
  price: number;
  compareAt: number | null;
}

export default function ProductPricing({ price, compareAt }: ProductPricingProps) {
  return (
    <div className="mb-6 flex items-baseline gap-3">
      <Price
        amount={price}
        compareAt={compareAt}
        className="text-3xl font-bold text-slate-900 dark:text-white"
        compareClassName="text-xl"
      />
    </div>
  );
}

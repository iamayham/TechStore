"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/hooks/useCurrency";
import { formatCurrency, type CurrencyCode } from "@/lib/currency";

interface PriceProps {
  amount: number;
  className?: string;
  compareAt?: number | null;
  compareClassName?: string;
}

export default function Price({ amount, className, compareAt, compareClassName }: PriceProps) {
  const { formatPrice } = useCurrency();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const format = (value: number) =>
    mounted ? formatPrice(value) : formatCurrency(value, "USD" as CurrencyCode);

  if (compareAt != null && compareAt > amount) {
    return (
      <span className={cn("inline-flex flex-wrap items-baseline gap-2", className)}>
        <span>{format(amount)}</span>
        <span className={cn("text-slate-400 line-through", compareClassName)}>
          {format(compareAt)}
        </span>
      </span>
    );
  }

  return <span className={className}>{format(amount)}</span>;
}

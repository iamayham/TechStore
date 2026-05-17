"use client";

import { useCallback } from "react";
import {
  CURRENCIES,
  CURRENCY_CODES,
  formatCurrency,
} from "@/lib/currency";
import { useCurrencyStore } from "@/store/currency";

export function useCurrency() {
  const currency = useCurrencyStore((s) => s.currency);
  const setCurrency = useCurrencyStore((s) => s.setCurrency);

  const formatPrice = useCallback(
    (amountUsd: number | string) => formatCurrency(amountUsd, currency),
    [currency]
  );

  return {
    currency,
    setCurrency,
    formatPrice,
    currencies: CURRENCY_CODES.map((code) => CURRENCIES[code]),
  };
}

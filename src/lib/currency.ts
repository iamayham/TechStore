/** Base prices in the database are stored in USD. */

export type CurrencyCode = "USD" | "SAR" | "PHP";

export interface CurrencyConfig {
  code: CurrencyCode;
  label: string;
  symbol: string;
  /** Multiply USD amount by this rate for display */
  rate: number;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: {
    code: "USD",
    label: "US Dollar",
    symbol: "$",
    rate: 1,
    locale: "en-US",
  },
  SAR: {
    code: "SAR",
    label: "Saudi Riyal",
    symbol: "ر.س",
    rate: 3.75,
    locale: "ar-SA",
  },
  PHP: {
    code: "PHP",
    label: "Philippine Peso",
    symbol: "₱",
    rate: 56,
    locale: "en-PH",
  },
};

/** Shown before a visitor picks a currency, on the server too, so the label and prices always match. */
export const DEFAULT_CURRENCY: CurrencyCode = "PHP";

export const CURRENCY_CODES = Object.keys(CURRENCIES) as CurrencyCode[];

export function isCurrencyCode(value: string): value is CurrencyCode {
  return value in CURRENCIES;
}

export function convertFromUsd(amountUsd: number, currency: CurrencyCode): number {
  return amountUsd * CURRENCIES[currency].rate;
}

export function formatCurrency(amountUsd: number | string, currency: CurrencyCode): string {
  const num = typeof amountUsd === "string" ? parseFloat(amountUsd) : amountUsd;
  const { locale, code } = CURRENCIES[currency];
  const converted = convertFromUsd(num, currency);

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    minimumFractionDigits: code === "PHP" ? 0 : 2,
    maximumFractionDigits: code === "PHP" ? 0 : 2,
  }).format(converted);
}

/** Free shipping threshold (stored/processed in USD) */
export const FREE_SHIPPING_THRESHOLD_USD = 50;
export const SHIPPING_FEE_USD = 9.99;

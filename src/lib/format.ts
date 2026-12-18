import { CurrencyCode } from "./types";

const CURRENCY_CONFIG: Record<CurrencyCode, { symbol: string; rate: number }> = {
  USD: { symbol: "$", rate: 1 },
  EUR: { symbol: "€", rate: 0.92 },
  GBP: { symbol: "£", rate: 0.79 },
};

export function formatMoney(cents: number, currency: CurrencyCode = "USD"): string {
  const cfg = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.USD;
  const converted = (cents / 100) * cfg.rate;
  return `${cfg.symbol}${converted.toLocaleString("en-US", {
    minimumFractionDigits: converted % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const FREE_SHIPPING_THRESHOLD_CENTS = 5500;
export const STANDARD_SHIPPING_CENTS = 800;

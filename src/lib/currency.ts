export const SUPPORTED_CURRENCIES = ["USD", "CUP", "EUR"] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const CURRENCY_COOKIE = "fr_currency";

export const CURRENCY_LABELS: Record<SupportedCurrency, string> = {
  USD: "USD · Dólar",
  CUP: "CUP · Peso cubano",
  EUR: "EUR · Euro",
};

/**
 * Rates expressed as CUP per 1 unit of each currency.
 * CUP is the pivot because the store owner sets rates against CUP.
 */
export interface CurrencyRates {
  USD: number;
  CUP: number;
  EUR: number;
}

export const DEFAULT_RATES: CurrencyRates = { USD: 970, CUP: 1, EUR: 1010 };

export function isSupportedCurrency(value: string | null | undefined): value is SupportedCurrency {
  if (!value) return false;
  return (SUPPORTED_CURRENCIES as readonly string[]).includes(value.toUpperCase());
}

export function normalizeCurrency(value: string | null | undefined, fallback: string = "USD"): SupportedCurrency {
  const upper = (value ?? "").trim().toUpperCase();
  if (isSupportedCurrency(upper)) return upper;
  const fb = (fallback ?? "").trim().toUpperCase();
  return isSupportedCurrency(fb) ? fb : "USD";
}

/** Reads the admin-configured rates from store settings, falling back to 970 / 1010. */
export function getCurrencyRates(settings: Record<string, string>): CurrencyRates {
  const usd = Number(String(settings.rateUSDCUP ?? "").replace(",", "."));
  const eur = Number(String(settings.rateEURCUP ?? "").replace(",", "."));
  return {
    USD: Number.isFinite(usd) && usd > 0 ? usd : DEFAULT_RATES.USD,
    EUR: Number.isFinite(eur) && eur > 0 ? eur : DEFAULT_RATES.EUR,
    CUP: 1,
  };
}

/** Units of `to` that equal 1 unit of `from`. */
export function exchangeRate(from: string, to: string, rates: CurrencyRates): number {
  const f = normalizeCurrency(from);
  const t = normalizeCurrency(to);
  return rates[f] / rates[t];
}

/** Converts integer cents from one currency to another (result is rounded to integer cents). */
export function convertCents(cents: number, from: string, to: string, rates: CurrencyRates): number {
  const f = normalizeCurrency(from);
  const t = normalizeCurrency(to);
  if (f === t) return Math.round(cents);
  return Math.round((cents * rates[f]) / rates[t]);
}

/** CUP is shown without decimals; USD and EUR use two. */
export function currencyFractionDigits(currency: string): number {
  return normalizeCurrency(currency) === "CUP" ? 0 : 2;
}

/** Formats integer cents of the given currency. */
export function formatMoney(cents: number, currency = "USD", locale = "es-MX"): string {
  const code = normalizeCurrency(currency, "USD");
  const digits = currencyFractionDigits(code);
  try {
    return new Intl.NumberFormat(locale || "es-MX", {
      style: "currency",
      currency: code,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(cents / 100);
  } catch {
    return `${code} ${(cents / 100).toFixed(digits)}`;
  }
}

/** Converts a base-currency amount (cents) and formats it in the display currency. */
export function formatConvertedMoney(
  baseCents: number,
  baseCurrency: string,
  displayCurrency: string,
  locale: string,
  rates: CurrencyRates,
): string {
  return formatMoney(convertCents(baseCents, baseCurrency, displayCurrency, rates), displayCurrency, locale);
}

/** Human-readable rate summary, e.g. "1 USD = 970 CUP · 1 EUR = 1,010 CUP". */
export function formatRateSummary(rates: CurrencyRates, locale = "es-MX"): string {
  const nf = new Intl.NumberFormat(locale || "es-MX", { maximumFractionDigits: 2 });
  return `1 USD = ${nf.format(rates.USD)} CUP · 1 EUR = ${nf.format(rates.EUR)} CUP`;
}

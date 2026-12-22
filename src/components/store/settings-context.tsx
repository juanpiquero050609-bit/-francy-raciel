"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  CURRENCY_COOKIE,
  convertCents,
  formatMoney,
  normalizeCurrency,
  type CurrencyRates,
  type SupportedCurrency,
} from "@/lib/currency";

interface StoreSettingsValue {
  /** Currency currently used to display prices. */
  currency: SupportedCurrency;
  /** Currency in which product prices, shipping and coupons are stored. */
  baseCurrency: SupportedCurrency;
  locale: string;
  rates: CurrencyRates;
  setCurrency: (currency: SupportedCurrency) => void;
  /** Converts base-currency cents into display-currency cents. */
  convert: (baseCents: number) => number;
  /** Converts base-currency cents and formats them in the display currency. */
  formatPrice: (baseCents: number) => string;
  /** Converts a display-currency amount (e.g. a price filter typed by the visitor) into base cents. */
  toBaseCents: (displayMajor: number) => number;
}

const StoreSettingsContext = createContext<StoreSettingsValue | undefined>(undefined);

export function StoreSettingsProvider({
  baseCurrency,
  initialCurrency,
  locale,
  rates,
  children,
}: {
  baseCurrency: string;
  initialCurrency: string;
  locale: string;
  rates: CurrencyRates;
  children: ReactNode;
}) {
  const router = useRouter();
  const base = normalizeCurrency(baseCurrency, "USD");
  const [currency, setCurrencyState] = useState<SupportedCurrency>(() =>
    normalizeCurrency(initialCurrency, base),
  );

  const setCurrency = useCallback(
    (next: SupportedCurrency) => {
      const normalized = normalizeCurrency(next, base);
      setCurrencyState(normalized);
      // Cookie lets server components render the same currency on the next request.
      document.cookie = `${CURRENCY_COOKIE}=${normalized}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
    },
    [base, router],
  );

  const value = useMemo<StoreSettingsValue>(() => {
    const convert = (baseCents: number) => convertCents(baseCents, base, currency, rates);
    return {
      currency,
      baseCurrency: base,
      locale,
      rates,
      setCurrency,
      convert,
      formatPrice: (baseCents) => formatMoney(convert(baseCents), currency, locale),
      toBaseCents: (displayMajor) =>
        convertCents(Math.round(displayMajor * 100), currency, base, rates),
    };
  }, [base, currency, locale, rates, setCurrency]);

  return <StoreSettingsContext.Provider value={value}>{children}</StoreSettingsContext.Provider>;
}

export function useStoreSettings() {
  const ctx = useContext(StoreSettingsContext);
  if (!ctx) throw new Error("useStoreSettings must be used within StoreSettingsProvider");
  return ctx;
}

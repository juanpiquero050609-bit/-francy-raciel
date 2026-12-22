"use client";

import { ChevronDown, Globe } from "lucide-react";
import { useStoreSettings } from "@/components/store/settings-context";
import { SUPPORTED_CURRENCIES, isSupportedCurrency } from "@/lib/currency";

export function CurrencySwitcher({ className = "" }: { className?: string }) {
  const { currency, setCurrency, rates } = useStoreSettings();

  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <span className="sr-only">Moneda de visualización</span>
      <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted" />
      <select
        value={currency}
        onChange={(e) => {
          if (isSupportedCurrency(e.target.value)) setCurrency(e.target.value);
        }}
        aria-label="Moneda de visualización"
        title={`Moneda: ${currency} · 1 USD = ${rates.USD} CUP · 1 EUR = ${rates.EUR} CUP`}
        className="cursor-pointer appearance-none rounded-full border border-brand-surface-alt bg-white py-1.5 pl-8 pr-7 text-xs font-semibold text-brand-primary outline-none transition-colors hover:border-brand-primary/30 focus:ring-2 focus:ring-brand-primary/30"
      >
        {SUPPORTED_CURRENCIES.map((code) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 h-3 w-3 text-muted" />
    </label>
  );
}

import { cookies } from "next/headers";
import { CURRENCY_COOKIE, normalizeCurrency, type SupportedCurrency } from "@/lib/currency";

/**
 * Display currency chosen by the visitor (cookie). Falls back to the store's
 * base currency. Only call from server components / server actions.
 */
export async function getDisplayCurrency(settings: Record<string, string>): Promise<SupportedCurrency> {
  const store = await cookies();
  return normalizeCurrency(store.get(CURRENCY_COOKIE)?.value, settings.currency || "USD");
}

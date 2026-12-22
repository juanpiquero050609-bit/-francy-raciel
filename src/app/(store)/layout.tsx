import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { getDisplayCurrency } from "@/lib/currency-server";
import { getCurrencyRates } from "@/lib/currency";
import { CartProvider } from "@/components/store/cart-context";
import { StoreSettingsProvider } from "@/components/store/settings-context";
import { CartDrawer } from "@/components/store/cart-drawer";
import { Header } from "@/components/store/header";
import { Footer } from "@/components/store/footer";
import { MessageCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [session, settings, categories] = await Promise.all([
    getSession(),
    getStoreSettings(),
    db.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { name: true, slug: true },
    }),
  ]);

  const whatsapp = settings.whatsappNumber?.replace(/\D/g, "");
  const displayCurrency = await getDisplayCurrency(settings);
  const rates = getCurrencyRates(settings);

  return (
    <StoreSettingsProvider
      baseCurrency={settings.currency}
      initialCurrency={displayCurrency}
      locale={settings.locale || "es-MX"}
      rates={rates}
    >
      <CartProvider>
        <div className="flex min-h-screen flex-col">
        <Header
          session={session}
          storeName={settings.storeName}
          tagline={settings.storeTagline || settings.shippingInfo}
          logoUrl={settings.logoUrl}
          categories={categories}
        />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} categories={categories} />
      </div>
        <CartDrawer />
        {whatsapp && (
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Escríbenos por WhatsApp"
            className="fixed bottom-5 right-5 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-green-600 text-white shadow-lg transition-transform hover:scale-105 hover:bg-green-700"
          >
            <MessageCircle className="h-6 w-6" />
          </a>
        )}
      </CartProvider>
    </StoreSettingsProvider>
  );
}

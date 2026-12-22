import { db } from "@/lib/db";
import { getStoreSettings } from "@/lib/settings";
import { getCurrentUser } from "@/lib/auth";
import { CheckoutClient } from "./checkout-client";

export const metadata = {
  title: "Pago",
  description: "Finaliza tu compra de forma segura.",
};

export default async function CheckoutPage() {
  const [methods, settings, user] = await Promise.all([
    db.paymentMethod.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    getStoreSettings(),
    getCurrentUser(),
  ]);

  return (
    <CheckoutClient
      paymentMethods={methods.map((m) => ({
        type: m.type,
        name: m.name,
        description: m.description,
        instructions: m.instructions,
      }))}
      shipping={{
        cost: Number(settings.shippingCost) || 0,
        freeThreshold: Number(settings.freeShippingThreshold) || 0,
        taxRate: Number(settings.taxRate) || 0,
      }}
      defaults={{
        name: user?.name ?? "",
        email: user?.email ?? "",
        phone: user?.phone ?? "",
        address: user?.address ?? "",
        city: user?.city ?? "",
        postalCode: user?.postalCode ?? "",
      }}
    />
  );
}

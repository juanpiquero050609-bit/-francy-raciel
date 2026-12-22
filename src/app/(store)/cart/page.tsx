import { db } from "@/lib/db";
import { CartClient } from "./cart-client";

export const metadata = {
  title: "Carrito",
  description: "Revisa tu carrito de compras.",
};

export default async function CartPage() {
  const methods = await db.paymentMethod.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: { name: true },
  });
  return <CartClient paymentMethods={methods.map((m) => m.name)} />;
}

import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { AddressForm } from "../forms";

export const metadata = { title: "Direcciones" };

export default async function AddressesPage() {
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/account/addresses");
  const user = await db.user.findUnique({ where: { id: session.id } });
  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      <AddressForm user={user} />
      <div className="rounded-2xl border border-brand-surface-alt bg-brand-surface p-5 text-sm text-muted">
        <p className="font-medium text-brand-primary">¿Necesitas otra dirección?</p>
        <p className="mt-1">Durante el checkout puedes escribir una dirección distinta sin modificar la de tu cuenta.</p>
      </div>
    </div>
  );
}

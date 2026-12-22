import Link from "next/link";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { formatDate, formatMoney } from "@/lib/utils";
import { getStoreSettings } from "@/lib/settings";
import { ProfileForm, PasswordForm } from "./forms";

export const metadata = { title: "Mi cuenta" };

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/account");

  const [user, settings] = await Promise.all([
    db.user.findUnique({
      where: { id: session.id },
      include: { orders: { orderBy: { createdAt: "desc" }, take: 3 } },
    }),
    getStoreSettings(),
  ]);
  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      <ProfileForm user={user} />
      <PasswordForm />

      <section className="rounded-2xl border border-brand-surface-alt bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-brand-primary">Pedidos recientes</h2>
          <Link href="/account/orders" className="text-sm font-medium text-brand-primary hover:underline">Ver todos</Link>
        </div>
        {user.orders.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">No tienes pedidos aún.</p>
        ) : (
          <ul className="divide-y divide-brand-surface-alt">
            {user.orders.map((order) => (
              <li key={order.id}>
                <Link href={`/account/orders/${order.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:bg-brand-surface/50">
                  <div>
                    <p className="font-mono text-sm font-semibold text-brand-primary">{order.orderNumber}</p>
                    <p className="text-xs text-muted">{formatDate(order.createdAt)} · {order.status}</p>
                  </div>
                  <span className="font-semibold">{formatMoney(order.total, order.currency || settings.currency)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

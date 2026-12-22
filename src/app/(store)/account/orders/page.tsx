import Link from "next/link";
import { redirect } from "next/navigation";
import { Package, ArrowRight } from "lucide-react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, formatMoney } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/store/order-status";

export const metadata = { title: "Mis pedidos" };

export default async function OrdersPage() {
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/account/orders");

  const orders = await db.order.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { items: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-2xl font-bold text-brand-primary">Mis pedidos</h1>
      {orders.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-brand-surface-alt bg-white py-16 text-center">
          <Package className="mb-3 h-9 w-9 text-brand-gold" />
          <p className="font-medium text-brand-primary">Aún no tienes pedidos</p>
          <p className="mb-5 text-sm text-muted">Cuando compres, tus pedidos aparecerán aquí.</p>
          <Link href="/products" className="rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-dark">
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/account/orders/${order.id}`}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-surface-alt bg-white p-5 transition-colors hover:border-brand-primary/30"
            >
              <div>
                <p className="font-mono text-sm font-bold text-brand-primary">{order.orderNumber}</p>
                <p className="mt-1 text-xs text-muted">
                  {formatDate(order.createdAt)} · {order._count.items} artículo{order._count.items !== 1 ? "s" : ""} · {order.paymentMethod}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <OrderStatusBadge status={order.status} />
                <span className="font-bold">{formatMoney(order.total, order.currency)}</span>
                <ArrowRight className="h-4 w-4 text-muted" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

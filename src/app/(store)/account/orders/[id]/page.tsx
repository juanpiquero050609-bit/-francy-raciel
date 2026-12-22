import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime, formatMoney } from "@/lib/utils";
import { OrderStatusBadge, OrderTimeline } from "@/components/store/order-status";

export const metadata = { title: "Detalle del pedido" };

type Params = Promise<{ id: string }>;

export default async function OrderDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/account/orders");

  const order = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!order || order.userId !== session.id) notFound();

  return (
    <div className="space-y-6">
      <Link href="/account/orders" className="flex items-center gap-1 text-sm text-muted hover:text-brand-primary">
        <ChevronLeft className="h-4 w-4" /> Mis pedidos
      </Link>

      <div className="rounded-2xl border border-brand-surface-alt bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-brand-surface-alt pb-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted">Pedido</p>
            <h1 className="font-mono text-xl font-bold text-brand-primary">{order.orderNumber}</h1>
            <p className="text-xs text-muted">{formatDateTime(order.createdAt)}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="py-5">
          <OrderTimeline status={order.status} />
        </div>

        <ul className="divide-y divide-brand-surface-alt border-y border-brand-surface-alt">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="text-sm font-semibold">{item.name}</p>
                {item.variant && <p className="text-xs text-muted">{item.variant}</p>}
                <p className="text-xs text-muted">{item.quantity} × {formatMoney(item.price, order.currency)}</p>
              </div>
              <span className="font-semibold">{formatMoney(item.total, order.currency)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 ml-auto grid max-w-xs gap-2 text-sm">
          <Row label="Subtotal" value={formatMoney(order.subtotal, order.currency)} />
          {order.discountTotal > 0 && <Row label={`Descuento ${order.couponCode ? `(${order.couponCode})` : ""}`} value={`− ${formatMoney(order.discountTotal, order.currency)}`} />}
          <Row label="Impuestos" value={formatMoney(order.taxTotal, order.currency)} />
          <Row label="Envío" value={order.shippingTotal === 0 ? "Gratis" : formatMoney(order.shippingTotal, order.currency)} />
          <div className="flex justify-between border-t border-brand-surface-alt pt-2 text-base font-bold text-brand-primary">
            <dt>Total</dt>
            <dd>{formatMoney(order.total, order.currency)}</dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-brand-surface-alt bg-white p-5 text-sm">
          <h2 className="mb-2 font-bold text-brand-primary">Entrega</h2>
          <p>{order.shippingAddress}</p>
          <p className="text-muted">{[order.shippingCity, order.shippingPostalCode].filter(Boolean).join(", ")}</p>
          {order.phone && <p className="mt-1 text-muted">Tel: {order.phone}</p>}
        </div>
        <div className="rounded-2xl border border-brand-surface-alt bg-white p-5 text-sm">
          <h2 className="mb-2 font-bold text-brand-primary">Pago</h2>
          <p>Método: {order.paymentMethod}</p>
          <p className="text-muted">Estado: {order.paymentStatus}</p>
          {order.notes && <p className="mt-2 text-muted">Notas: {order.notes}</p>}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

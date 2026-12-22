import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Mail, Phone, MapPin, CreditCard } from "lucide-react";
import { db } from "@/lib/db";
import { formatDateTime, formatMoney } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/store/order-status";
import { OrderAdminForms } from "@/components/admin/order-admin-forms";

export const metadata = { title: "Detalle del pedido" };

type Params = Promise<{ id: string }>;

export default async function AdminOrderDetail({ params }: { params: Params }) {
  const { id } = await params;
  const order = await db.order.findUnique({ where: { id }, include: { items: true, user: true } });
  if (!order) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/orders" className="flex items-center gap-1 text-sm text-gray-500 hover:text-brand-primary"><ChevronLeft className="h-4 w-4" /> Pedidos</Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-2xl font-bold text-brand-primary">{order.orderNumber}</h1>
          <OrderStatusBadge status={order.status} />
          <span className={`rounded px-2 py-0.5 text-xs font-bold ${order.paymentStatus === "COMPLETADO" ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}>{order.paymentStatus}</span>
        </div>
        <p className="text-sm text-gray-500">Creado el {formatDateTime(order.createdAt)}</p>
      </div>

      <OrderAdminForms orderId={order.id} status={order.status} paymentStatus={order.paymentStatus} adminNotes={order.adminNotes} />

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white xl:col-span-2">
          <h2 className="border-b border-gray-200 p-5 font-bold text-brand-primary">Artículos</h2>
          <ul className="divide-y divide-gray-100">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 px-5 py-3">
                <div>
                  <p className="font-medium">{item.name}</p>
                  {item.variant && <p className="text-xs text-gray-500">{item.variant}</p>}
                  <p className="text-xs text-gray-400">{item.quantity} × {formatMoney(item.price, order.currency)}</p>
                </div>
                <span className="font-semibold">{formatMoney(item.total, order.currency)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-gray-200 p-5 text-sm">
            <Row label="Subtotal" value={formatMoney(order.subtotal, order.currency)} />
            {order.discountTotal > 0 && <Row label={`Descuento ${order.couponCode ?? ""}`} value={`− ${formatMoney(order.discountTotal, order.currency)}`} />}
            <Row label="Impuestos" value={formatMoney(order.taxTotal, order.currency)} />
            <Row label="Envío" value={formatMoney(order.shippingTotal, order.currency)} />
            <div className="flex justify-between border-t border-gray-200 pt-2 text-lg font-bold text-brand-primary">
              <dt>Total</dt>
              <dd>{formatMoney(order.total, order.currency)}</dd>
            </div>
          </dl>
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 text-sm">
            <h2 className="mb-3 font-bold text-brand-primary">Cliente</h2>
            <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-gray-400" /> {order.email}</p>
            {order.phone && <p className="mt-1.5 flex items-center gap-2"><Phone className="h-4 w-4 text-gray-400" /> {order.phone}</p>}
            {order.user && (
              <Link href={`/admin/customers/${order.user.id}`} className="mt-2 inline-block text-xs font-medium text-brand-primary hover:underline">
                Ver ficha del cliente
              </Link>
            )}
          </section>
          <section className="rounded-2xl border border-gray-200 bg-white p-5 text-sm">
            <h2 className="mb-3 font-bold text-brand-primary">Entrega</h2>
            <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" /> {order.shippingAddress}</p>
            <p className="ml-6 text-gray-500">{[order.shippingCity, order.shippingPostalCode].filter(Boolean).join(", ")}</p>
          </section>
          <section className="rounded-2xl border border-gray-200 bg-white p-5 text-sm">
            <h2 className="mb-3 font-bold text-brand-primary">Pago</h2>
            <p className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-gray-400" /> {order.paymentMethod}</p>
            <p className="mt-1 text-gray-500">Estado: {order.paymentStatus}</p>
            {order.notes && <p className="mt-2 rounded-lg bg-gray-50 p-2 text-xs text-gray-500">Nota del cliente: {order.notes}</p>}
          </section>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-gray-500">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

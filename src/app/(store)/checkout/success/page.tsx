import Link from "next/link";
import { CheckCircle2, Package, ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { getStoreSettings } from "@/lib/settings";
import { formatMoney } from "@/lib/utils";
import { ClearCart } from "./clear-cart";

export const metadata = {
  title: "Compra confirmada",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ order?: string }>;

export default async function CheckoutSuccessPage({ searchParams }: { searchParams: SearchParams }) {
  const { order: orderNumber } = await searchParams;
  const [order, settings] = await Promise.all([
    orderNumber
      ? db.order.findUnique({ where: { orderNumber }, include: { items: true } })
      : null,
    getStoreSettings(),
  ]);

  function generateWhatsAppMessage(order: any): string {
    const items = order?.items?.map((item: any) =>
      `${item.name} × ${item.quantity}${item.variant ? ` (${item.variant})` : ''}`
    ).join(" | ") || "productos";

    const message = `
🛒 NUEVO PEDIDO FRANCY & RACIEL

📦 Pedido: ${order.orderNumber}
👤 Cliente: ${order.customerName || 'No especificado'}
📱 Teléfono: ${order.phone || 'No especificado'}

📋 Items:
${items}

💰 Total: ${order.currency ? `${order.currency} ` : ''}${order.total || 0}
💳 Pago: ${order.paymentMethod || 'No especificado'}
⏰ Estado: ${order.status || 'PENDIENTE'}

¡Hola! Tengo interés en este pedido, por favor contactarme.
`.trim();

    return message;
  }

  const whatsappUrl = order ? 
    `https://wa.me/+5352501331?text=${encodeURIComponent(generateWhatsAppMessage(order))}` 
    : "";

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <ClearCart />
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
        <CheckCircle2 className="h-9 w-9" />
      </div>
      <h1 className="mb-3 font-serif text-3xl font-bold text-brand-primary sm:text-4xl">¡Pedido recibido!</h1>
      <p className="mb-8 text-muted">
        Gracias por comprar en {settings.storeName}. Te contactaremos para coordinar el pago y la entrega.
      </p>

      {order ? (
        <div className="mb-8 rounded-2xl border border-brand-surface-alt bg-white p-6 text-left">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-brand-surface-alt pb-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted">Número de pedido</p>
              <p className="font-mono text-lg font-bold text-brand-primary">{order.orderNumber}</p>
            </div>
            <span className="rounded-full bg-brand-gold/20 px-3 py-1 text-xs font-semibold text-brand-gold-dark">
              {order.status}
            </span>
          </div>
          <ul className="space-y-2 text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span className="min-w-0">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-muted"> × {item.quantity}</span>
                  {item.variant && <span className="block text-xs text-muted">{item.variant}</span>}
                </span>
                <span className="whitespace-nowrap font-medium">{formatMoney(item.total, order.currency)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-brand-surface-alt pt-4 text-lg font-bold text-brand-primary">
            <span>Total</span>
            <span>{formatMoney(order.total, order.currency)}</span>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
            <Package className="h-4 w-4" /> Método de pago: {order.paymentMethod}. Estado del pago: {order.paymentStatus}.
          </p>
        </div>
      ) : (
        orderNumber && (
          <p className="mb-8 rounded-xl bg-brand-surface p-4 font-mono text-brand-primary">{orderNumber}</p>
        )
      )}

      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/products" className="rounded-xl border border-brand-surface-alt px-8 py-3 text-brand-primary hover:bg-brand-surface">
          Seguir comprando
        </Link>
        <Link href="/account/orders" className="inline-flex items-center justify-center gap-1 rounded-xl bg-brand-primary px-8 py-3 text-white hover:bg-brand-primary-dark">
          Ver mis pedidos <ArrowRight className="h-4 w-4" />
        </Link>

        {order && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-green-500 px-8 py-3 text-white hover:bg-green-600"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.5 2.5h-4.18a5.6 5.6 0 0 0-3.35 1.81l-.36 1.06L15.5 5.25a5.48 5.48 0 0 0-1.06.36l-.26.76-1.48.15a3.5 3.5 0 0 0-.51.29l-.68 1.75-1.73-.15a5.5 5.5 0 0 0-.2-.96l-.15-.44L6.75 12.05a7.1 7.1 0 0 0 1.53 5.53l.15.43-.56 1.85a5.46 5.46 0 0 0 .69 1.57l.82 2.14L9.3 23.65a2.96 2.96 0 0 0 2.88-1.13l1. 03-1.05a5.62 5.62 0 0 0 1.88-3.51l-.16-1.05.97-2.36a3.5 3.5 0 0 0-.3-2.07l-1.92-.15a5.47 5.47 0 0 0-1.07-.3l-.85-2.37a7.25 7.25 0 0 0-3.14-1.01l-.15-.44-.83-2.19a5.5 5.5 0 0 0-.7-.17l-1.29-3.96a3.5 3.5 0 0 0-1.67-.06l-.76.06L3.5 10.75a5.48 5.48 0 0 0-.36 1.06l.26.76 1.48.15a3.5 3.5 0 0 0 .51-.29l.68-1.75 1.73.15a5.5 5.5 0 0 0 .2.96l.15.44L5.25 19.75a7.1 7.1 0 0 0-1.53-5.53l-.15-.43.56-1.85a5.46 5.46 0 0 0-.69-1.57l-.82-2.14L3.24 1.85a2.96 2.96 0 0 0-2.88 1.13l-1.03 1.05a5.62 5.62 0 0 0-1.88 3.51l.16 1.05-.97 2.36a3.5 3.5 0 0 0 .3 2.07l1.92.15a5.47 5.47 0 0 0 1.07.3l.85 2.37a7.25 7.25 0 0 0 3.14 1.01l.15.44.83 2.19a5.5 5.5 0 0 0 .7.17l1.29 3.96a3.5 3.5 0 0 0 1.67.06l.76-.06zM12 5.38l3.14 1.81a3.48 3.48 0 0 1 .6 1.57l.16.44.83 2.19a5.5 5.5 0 0 0 .7.17l1.29 3.96a3.5 3.5 0 0 0 1.67.06l.76-.06H8.76l-.76.06a3.5 3.5 0 0 0-1.67-.06l-.85-2.37a5.47 5.47 0 0 0-1.07-.3l-.83-2.19-.15-.44L5.5 12.05a7.1 7.1 0 0 0-1.53 5.53l-.15.43.56 1.85a5.46 5.46 0 0 0 .69 1.57l.82 2.14l1.06-3.63a5.47 5.47 0 0 0 1.07-.3l.86-2.36.3-1.06a3.48 3.48 0 0 1-.6-1.57L12 5.38z" />
            </svg>
            Compartir en WhatsApp
          </a>
        )}
      </div>
    </div>
  );
}
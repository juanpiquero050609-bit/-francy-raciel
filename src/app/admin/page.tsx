import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate, formatMoney } from "@/lib/utils";
import { normalizeCurrency } from "@/lib/currency";
import { getStoreSettings } from "@/lib/settings";
import { OrderStatusBadge } from "@/components/store/order-status";
import { SalesChart } from "@/components/admin/sales-chart";
import { AlertTriangle, ArrowRight, CircleDollarSign, ReceiptText, Hourglass, Users, Package } from "lucide-react";

export const metadata = { title: "Panel de administración" };

export default async function AdminDashboard() {
  const since = new Date();
  since.setDate(since.getDate() - 13);
  since.setHours(0, 0, 0, 0);

  const [settings, salesOrders, totalOrders, pendingOrders, customerCount, productCount, publishedProducts, recentOrders, chartOrders, topProducts] =
    await Promise.all([
      getStoreSettings(),
      db.order.findMany({
        where: { status: { not: "CANCELADO" } },
        select: { total: true, exchangeRate: true },
      }),
      db.order.count(),
      db.order.count({ where: { status: "PENDIENTE" } }),
      db.user.count({ where: { role: "CUSTOMER" } }),
      db.product.count(),
      db.product.findMany({ where: { isPublished: true }, select: { stock: true, lowStockThreshold: true, name: true, slug: true } }),
      db.order.findMany({ take: 6, orderBy: { createdAt: "desc" }, include: { items: true } }),
      db.order.findMany({
        where: { createdAt: { gte: since }, status: { not: "CANCELADO" } },
        select: { createdAt: true, total: true, exchangeRate: true },
      }),
      db.product.findMany({ where: { isPublished: true }, orderBy: { soldCount: "desc" }, take: 5, select: { id: true, name: true, slug: true, soldCount: true, price: true } }),
    ]);

  const lowStock = publishedProducts.filter((p) => p.stock <= p.lowStockThreshold);
  const currency = normalizeCurrency(settings.currency);
  // Orders may be stored in USD, CUP or EUR; normalize to the base currency.
  const toBase = (order: { total: number; exchangeRate: number }) =>
    order.total / (order.exchangeRate > 0 ? order.exchangeRate : 1);
  const totalSales = Math.round(salesOrders.reduce((sum, o) => sum + toBase(o), 0));

  // Group by the server's local calendar day (toISOString would shift orders
  // created in the evening to the next UTC day).
  const localDayKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const days: { label: string; value: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = localDayKey(d);
    const value = chartOrders
      .filter((o) => localDayKey(o.createdAt) === key)
      .reduce((sum, o) => sum + toBase(o), 0);
    days.push({ label: `${d.getDate()}/${d.getMonth() + 1}`, value });
  }

  const stats = [
    { title: "Ventas totales", value: formatMoney(totalSales, currency), hint: `Pedidos no cancelados, convertidos a ${currency}`, Icon: CircleDollarSign, tone: "bg-green-50 text-green-700" },
    { title: "Pedidos recibidos", value: String(totalOrders), hint: "Histórico completo", Icon: ReceiptText, tone: "bg-blue-50 text-blue-700" },
    { title: "Pedidos pendientes", value: String(pendingOrders), hint: "Requieren atención", Icon: Hourglass, tone: "bg-orange-50 text-orange-600" },
    { title: "Clientes", value: String(customerCount), hint: "Cuentas registradas", Icon: Users, tone: "bg-brand-surface text-brand-primary" },
    { title: "Productos publicados", value: String(publishedProducts.length), hint: `${productCount} en total`, Icon: Package, tone: "bg-brand-surface text-brand-primary" },
    { title: "Bajo stock", value: String(lowStock.length), hint: "Requieren reposición", Icon: AlertTriangle, tone: "bg-red-50 text-red-600" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-brand-primary">Panel de control</h1>
          <p className="text-sm text-gray-500">Resumen real de {settings.storeName}.</p>
        </div>
        <span className="rounded-full bg-white px-4 py-1.5 text-xs font-medium text-gray-500 ring-1 ring-gray-200">
          {new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <div key={s.title} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{s.title}</p>
                <p className="mt-1 text-2xl font-bold text-gray-900">{s.value}</p>
              </div>
              <span className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${s.tone}`}>
                <s.Icon className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-2 text-xs text-gray-400">{s.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-gray-200 bg-white p-6 xl:col-span-2">
          <h2 className="mb-4 font-bold text-brand-primary">Ventas por día</h2>
          <SalesChart data={days} currency={currency} />
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 font-bold text-brand-primary">Más vendidos</h2>
          <ul className="space-y-3">
            {topProducts.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3">
                <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-brand-surface text-xs font-bold text-brand-primary">{i + 1}</span>
                <Link href={`/products/${p.slug}`} className="min-w-0 flex-1 truncate text-sm hover:underline">{p.name}</Link>
                <span className="whitespace-nowrap text-xs font-semibold text-gray-500">{p.soldCount} vendidos</span>
              </li>
            ))}
            {topProducts.length === 0 && <li className="text-sm text-gray-400">Sin ventas todavía.</li>}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white xl:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-200 p-5">
            <h2 className="font-bold text-brand-primary">Pedidos recientes</h2>
            <Link href="/admin/orders" className="flex items-center gap-1 text-xs font-medium text-brand-primary hover:underline">
              Ver todos <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs text-gray-500">
                  <th className="px-5 py-3 font-semibold">Pedido</th>
                  <th className="px-5 py-3 font-semibold">Cliente</th>
                  <th className="px-5 py-3 font-semibold">Fecha</th>
                  <th className="px-5 py-3 text-right font-semibold">Total</th>
                  <th className="px-5 py-3 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <Link href={`/admin/orders/${o.id}`} className="font-mono text-xs font-medium text-brand-primary hover:underline">{o.orderNumber}</Link>
                    </td>
                    <td className="max-w-40 truncate px-5 py-3 text-gray-600">{o.customerName || o.email}</td>
                    <td className="px-5 py-3 text-xs text-gray-500">{formatDate(o.createdAt)}</td>
                    <td className="px-5 py-3 text-right font-medium">{formatMoney(o.total, o.currency)}</td>
                    <td className="px-5 py-3"><OrderStatusBadge status={o.status} /></td>
                  </tr>
                ))}
                {recentOrders.length === 0 && (
                  <tr><td colSpan={5} className="px-5 py-10 text-center text-gray-400">Todavía no hay pedidos.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-orange-500" />
            <h2 className="font-bold text-brand-primary">Productos con pocas existencias</h2>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-gray-400">Todo el inventario está por encima del umbral.</p>
          ) : (
            <ul className="space-y-2.5">
              {lowStock.slice(0, 8).map((p) => (
                <li key={p.slug} className="flex items-center justify-between gap-2 text-sm">
                  <Link href={`/admin/products/${p.slug}`} className="min-w-0 truncate hover:underline">{p.name}</Link>
                  <span className={`rounded px-2 py-0.5 text-xs font-bold ${p.stock === 0 ? "bg-red-100 text-red-700" : "bg-orange-100 text-orange-700"}`}>
                    {p.stock}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

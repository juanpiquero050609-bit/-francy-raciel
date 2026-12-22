import Link from "next/link";
import { Search } from "lucide-react";
import { db } from "@/lib/db";
import { formatDate, formatMoney } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/store/order-status";
import { ORDER_STATUSES } from "@/lib/validations";

export const metadata = { title: "Pedidos" };

type SearchParams = Promise<{ q?: string; status?: string }>;

export default async function AdminOrders({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const status = sp.status ?? "";

  const orders = await db.order.findMany({
    where: {
      ...(q ? { OR: [{ orderNumber: { contains: q } }, { email: { contains: q } }, { customerName: { contains: q } }] } : {}),
      ...(status ? { status } : {}),
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-brand-primary">Pedidos</h1>
        <p className="text-sm text-gray-500">{orders.length} pedidos encontrados.</p>
      </div>

      <form className="flex flex-wrap gap-2 rounded-2xl border border-gray-200 bg-white p-3">
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input name="q" defaultValue={q} placeholder="Número de pedido, correo o cliente…" className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30" />
        </div>
        <select name="status" defaultValue={status} className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm">
          <option value="">Todos los estados</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className="rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-700">Filtrar</button>
        {(q || status) && <Link href="/admin/orders" className="self-center text-sm text-gray-500 hover:underline">Limpiar</Link>}
      </form>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500">
                <th className="px-5 py-3 font-semibold">Pedido</th>
                <th className="px-5 py-3 font-semibold">Cliente</th>
                <th className="px-5 py-3 font-semibold">Fecha</th>
                <th className="px-5 py-3 text-center font-semibold">Artículos</th>
                <th className="px-5 py-3 text-right font-semibold">Total</th>
                <th className="px-5 py-3 text-center font-semibold">Pago</th>
                <th className="px-5 py-3 text-center font-semibold">Estado</th>
                <th className="px-5 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3"><Link href={`/admin/orders/${o.id}`} className="font-mono text-xs font-semibold text-brand-primary hover:underline">{o.orderNumber}</Link></td>
                  <td className="px-5 py-3">
                    <p className="font-medium text-gray-800">{o.customerName || "Invitado"}</p>
                    <p className="text-xs text-gray-400">{o.email}</p>
                  </td>
                  <td className="px-5 py-3 text-xs text-gray-500">{formatDate(o.createdAt)}</td>
                  <td className="px-5 py-3 text-center text-gray-500">{o.items.length}</td>
                  <td className="px-5 py-3 text-right font-medium">{formatMoney(o.total, o.currency)}</td>
                  <td className="px-5 py-3 text-center">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${o.paymentStatus === "COMPLETADO" ? "bg-green-100 text-green-700" : o.paymentStatus === "PENDIENTE" ? "bg-orange-100 text-orange-700" : "bg-red-100 text-red-700"}`}>
                      {o.paymentStatus}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-center"><OrderStatusBadge status={o.status} /></td>
                  <td className="px-5 py-3 text-right"><Link href={`/admin/orders/${o.id}`} className="text-sm font-medium text-brand-primary hover:underline">Ver</Link></td>
                </tr>
              ))}
              {orders.length === 0 && <tr><td colSpan={8} className="px-5 py-12 text-center text-gray-400">No hay pedidos.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Mail, Phone, MapPin } from "lucide-react";
import { db } from "@/lib/db";
import { formatDate, formatMoney } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/store/order-status";
import { CustomerToggle } from "@/components/admin/customer-toggle";

export const metadata = { title: "Ficha del cliente" };

type Params = Promise<{ id: string }>;

export default async function AdminCustomerDetail({ params }: { params: Params }) {
  const { id } = await params;
  const user = await db.user.findUnique({
    where: { id },
    include: { orders: { orderBy: { createdAt: "desc" }, include: { items: true } } },
  });
  if (!user) notFound();

  const spent = user.orders.filter((o) => o.status !== "CANCELADO").reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/customers" className="flex items-center gap-1 text-sm text-gray-500 hover:text-brand-primary"><ChevronLeft className="h-4 w-4" /> Clientes</Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-3xl font-bold text-brand-primary">{user.name} {user.lastName ?? ""}</h1>
          <span className={`rounded px-2 py-0.5 text-xs font-bold ${user.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>{user.isActive ? "Activo" : "Inactivo"}</span>
          <CustomerToggle userId={user.id} isActive={user.isActive} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 text-sm">
          <h2 className="mb-3 font-bold text-brand-primary">Contacto</h2>
          <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-gray-400" /> {user.email}</p>
          <p className="mt-1.5 flex items-center gap-2"><Phone className="h-4 w-4 text-gray-400" /> {user.phone || "—"}</p>
          <p className="mt-1.5 flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" /> {[user.address, user.city, user.postalCode].filter(Boolean).join(", ") || "Sin dirección"}</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 text-sm">
          <h2 className="mb-3 font-bold text-brand-primary">Resumen</h2>
          <p>Pedidos: <strong>{user.orders.length}</strong></p>
          <p>Total comprado: <strong>{formatMoney(spent)}</strong></p>
          <p className="text-gray-500">Registro: {formatDate(user.createdAt)}</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 text-sm">
          <h2 className="mb-3 font-bold text-brand-primary">Cuenta</h2>
          <p>Rol: <strong>{user.role}</strong></p>
          <p>Estado: <strong>{user.isActive ? "Activo" : "Inactivo"}</strong></p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <h2 className="border-b border-gray-200 p-5 font-bold text-brand-primary">Pedidos del cliente</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500">
                <th className="px-5 py-3 font-semibold">Pedido</th>
                <th className="px-5 py-3 font-semibold">Fecha</th>
                <th className="px-5 py-3 text-center font-semibold">Artículos</th>
                <th className="px-5 py-3 text-right font-semibold">Total</th>
                <th className="px-5 py-3 text-center font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {user.orders.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3"><Link href={`/admin/orders/${o.id}`} className="font-mono text-xs font-semibold text-brand-primary hover:underline">{o.orderNumber}</Link></td>
                  <td className="px-5 py-3 text-xs text-gray-500">{formatDate(o.createdAt)}</td>
                  <td className="px-5 py-3 text-center">{o.items.length}</td>
                  <td className="px-5 py-3 text-right font-medium">{formatMoney(o.total, o.currency)}</td>
                  <td className="px-5 py-3 text-center"><OrderStatusBadge status={o.status} /></td>
                </tr>
              ))}
              {user.orders.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-gray-400">Sin pedidos.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

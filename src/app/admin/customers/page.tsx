import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { CustomerToggle } from "@/components/admin/customer-toggle";

export const metadata = { title: "Clientes" };

export default async function AdminCustomers() {
  const users = await db.user.findMany({
    where: { role: "CUSTOMER" },
    include: { _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-brand-primary">Clientes</h1>
        <p className="text-sm text-gray-500">{users.length} clientes registrados.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500">
                <th className="px-5 py-3 font-semibold">Nombre</th>
                <th className="px-5 py-3 font-semibold">Correo</th>
                <th className="px-5 py-3 font-semibold">Teléfono</th>
                <th className="px-5 py-3 text-center font-semibold">Pedidos</th>
                <th className="px-5 py-3 font-semibold">Registro</th>
                <th className="px-5 py-3 text-center font-semibold">Estado</th>
                <th className="px-5 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium">
                    <Link href={`/admin/customers/${u.id}`} className="hover:text-brand-primary hover:underline">
                      {u.name} {u.lastName ?? ""}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-gray-600">{u.email}</td>
                  <td className="px-5 py-3 text-gray-600">{u.phone || "—"}</td>
                  <td className="px-5 py-3 text-center font-medium">{u._count.orders}</td>
                  <td className="px-5 py-3 text-xs text-gray-500">{formatDate(u.createdAt)}</td>
                  <td className="px-5 py-3 text-center">
                    <span className={`rounded px-2 py-0.5 text-xs font-bold ${u.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                      {u.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right"><CustomerToggle userId={u.id} isActive={u.isActive} /></td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan={7} className="px-5 py-12 text-center text-gray-400">Aún no hay clientes registrados.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

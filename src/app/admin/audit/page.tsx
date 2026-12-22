import Link from "next/link";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Auditoría" };

const PAGE_SIZE = 30;

const ACTION_LABELS: Record<string, string> = {
  SEED_INIT: "Semilla inicial",
  PRODUCT_CREATE: "Producto creado",
  PRODUCT_UPDATE: "Producto actualizado",
  PRODUCT_DELETE: "Producto eliminado",
  CATEGORY_CREATE: "Categoría creada",
  CATEGORY_UPDATE: "Categoría actualizada",
  CATEGORY_DELETE: "Categoría eliminada",
  ORDER_STATUS_UPDATE: "Estado de pedido",
  PAYMENT_STATUS_UPDATE: "Estado de pago",
  ORDER_NOTES_UPDATE: "Notas de pedido",
  SETTING_UPDATE: "Configuración",
  SETTINGS_BULK_UPDATE: "Configuración (bloque)",
  LOGO_UPDATE: "Logotipo",
  PAYMENT_METHOD_UPDATE: "Método de pago",
  COUPON_CREATE: "Cupón creado",
  COUPON_UPDATE: "Cupón actualizado",
  COUPON_DELETE: "Cupón eliminado",
  FAQ_CREATE: "FAQ creada",
  FAQ_UPDATE: "FAQ actualizada",
  FAQ_DELETE: "FAQ eliminada",
  CUSTOMER_TOGGLE: "Cliente activado/desactivado",
  MESSAGE_DELETE: "Mensaje eliminado",
};

function actionTone(action: string) {
  if (action.includes("DELETE")) return "bg-red-50 text-red-700";
  if (action.includes("CREATE")) return "bg-green-50 text-green-700";
  if (action.includes("UPDATE") || action.includes("TOGGLE")) return "bg-blue-50 text-blue-700";
  return "bg-gray-100 text-gray-600";
}

type SearchParams = Promise<{ page?: string; action?: string }>;

export default async function AdminAudit({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const actionFilter = sp.action?.trim() || undefined;

  const where = actionFilter ? { action: actionFilter } : {};

  const [total, logs, actions] = await Promise.all([
    db.auditLog.count({ where }),
    db.auditLog.findMany({
      where,
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    db.auditLog.findMany({ distinct: ["action"], select: { action: true }, orderBy: { action: "asc" } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-brand-primary">Registro de auditoría</h1>
        <p className="text-sm text-gray-500">Historial de acciones administrativas ({total} registros).</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Link
          href="/admin/audit"
          className={`rounded-lg px-3 py-1.5 text-xs font-medium ${!actionFilter ? "bg-brand-primary text-white" : "bg-white text-gray-600 hover:bg-gray-100"}`}
        >
          Todas
        </Link>
        {actions.map((a) => (
          <Link
            key={a.action}
            href={`/admin/audit?action=${encodeURIComponent(a.action)}`}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${actionFilter === a.action ? "bg-brand-primary text-white" : "bg-white text-gray-600 hover:bg-gray-100"}`}
          >
            {ACTION_LABELS[a.action] ?? a.action}
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500">
                <th className="px-5 py-3 font-semibold">Fecha</th>
                <th className="px-5 py-3 font-semibold">Usuario</th>
                <th className="px-5 py-3 font-semibold">Acción</th>
                <th className="px-5 py-3 font-semibold">Entidad</th>
                <th className="px-5 py-3 font-semibold">Detalles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-5 py-3 text-xs text-gray-500">{formatDateTime(log.createdAt)}</td>
                  <td className="px-5 py-3">
                    {log.user ? (
                      <>
                        <p className="text-xs font-medium text-gray-700">{log.user.name}</p>
                        <p className="text-[11px] text-gray-400">{log.user.email}</p>
                      </>
                    ) : (
                      <span className="text-xs text-gray-400">Sistema</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ${actionTone(log.action)}`}>
                      {ACTION_LABELS[log.action] ?? log.action}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-gray-500">
                    {log.entity}
                    {log.entityId && <span className="block max-w-[140px] truncate text-[10px] text-gray-400">{log.entityId}</span>}
                  </td>
                  <td className="max-w-md px-5 py-3 text-xs text-gray-600">
                    <span className="line-clamp-2" title={log.details ?? undefined}>{log.details || "—"}</span>
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-gray-400">
                    No hay registros para este filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">
            Página {page} de {totalPages}
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`/admin/audit?page=${page - 1}${actionFilter ? `&action=${encodeURIComponent(actionFilter)}` : ""}`}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-600 hover:bg-gray-50"
              >
                Anterior
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`/admin/audit?page=${page + 1}${actionFilter ? `&action=${encodeURIComponent(actionFilter)}` : ""}`}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-600 hover:bg-gray-50"
              >
                Siguiente
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

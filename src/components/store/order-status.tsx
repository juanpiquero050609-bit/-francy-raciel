import { Check } from "lucide-react";

const STATUS: Record<string, { label: string; className: string }> = {
  PENDIENTE: { label: "Pendiente", className: "bg-orange-100 text-orange-700" },
  CONFIRMADO: { label: "Confirmado", className: "bg-blue-100 text-blue-700" },
  PREPARANDO: { label: "Preparando", className: "bg-indigo-100 text-indigo-700" },
  ENVIADO: { label: "Enviado", className: "bg-purple-100 text-purple-700" },
  ENTREGADO: { label: "Entregado", className: "bg-green-100 text-green-700" },
  CANCELADO: { label: "Cancelado", className: "bg-red-100 text-red-700" },
};

export const ORDER_STATUS_OPTIONS = Object.entries(STATUS).map(([value, s]) => ({ value, label: s.label }));

export function OrderStatusBadge({ status }: { status: string }) {
  const s = STATUS[status] ?? { label: status, className: "bg-gray-100 text-gray-700" };
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${s.className}`}>{s.label}</span>;
}

const FLOW = ["PENDIENTE", "CONFIRMADO", "PREPARANDO", "ENVIADO", "ENTREGADO"];

export function OrderTimeline({ status }: { status: string }) {
  if (status === "CANCELADO") {
    return <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">Este pedido fue cancelado.</p>;
  }
  const current = Math.max(FLOW.indexOf(status), 0);
  return (
    <ol className="flex flex-wrap items-center gap-2 text-xs">
      {FLOW.map((step, index) => {
        const done = index <= current;
        return (
          <li key={step} className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full ${
                done ? "bg-brand-primary text-white" : "bg-brand-surface-alt text-muted"
              }`}
            >
              {index < current ? <Check className="h-3.5 w-3.5" /> : index + 1}
            </span>
            <span className={done ? "font-medium text-brand-primary" : "text-muted"}>
              {STATUS[step]?.label ?? step}
            </span>
            {index < FLOW.length - 1 && <span className="mx-1 h-px w-4 bg-brand-surface-alt" />}
          </li>
        );
      })}
    </ol>
  );
}

import { formatMoney } from "@/lib/utils";

export function SalesChart({ data, currency }: { data: { label: string; value: number }[]; currency: string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div>
      <div className="mb-4 flex items-baseline justify-between">
        <p className="text-sm text-gray-500">Últimos 14 días</p>
        <p className="text-lg font-bold text-brand-primary">{formatMoney(total, currency)}</p>
      </div>
      <div className="flex h-48 items-end gap-1.5">
        {data.map((d) => (
          <div key={d.label} className="group flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${d.label}: ${formatMoney(d.value, currency)}`}>
            <div
              className="w-full rounded-t-md bg-gradient-to-t from-brand-primary to-brand-primary/60 transition-all group-hover:from-brand-gold-dark group-hover:to-brand-gold"
              style={{ height: `${Math.max((d.value / max) * 100, d.value > 0 ? 4 : 1)}%` }}
            />
            <span className="hidden text-[9px] text-gray-400 sm:block">{d.label.slice(0, 5)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

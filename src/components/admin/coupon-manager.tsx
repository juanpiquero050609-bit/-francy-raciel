"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Plus } from "lucide-react";
import { saveCouponAction, deleteCouponAction } from "@/app/actions/admin";
import { formatMoney } from "@/lib/utils";

interface Coupon {
  id: string;
  code: string;
  description: string | null;
  type: string;
  value: number;
  minSubtotal: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: Date | string | null;
  isActive: boolean;
}

const EMPTY = {
  id: "",
  code: "",
  description: "",
  type: "PERCENT",
  value: "",
  minSubtotal: "0",
  maxUses: "",
  expiresAt: "",
  isActive: true,
};

export function CouponManager({ coupons, currency }: { coupons: Coupon[]; currency: string }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState(false);
  const editing = Boolean(form.id);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const formData = new FormData(e.currentTarget);
    if (form.id) formData.set("id", form.id);
    const result = await saveCouponAction(formData);
    setPending(false);
    setFeedback(result.ok ? { type: "ok", text: result.message ?? "Guardado." } : { type: "error", text: result.error ?? "Error." });
    if (result.ok) {
      setForm(EMPTY);
      router.refresh();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar este cupón?")) return;
    const formData = new FormData();
    formData.set("id", id);
    const result = await deleteCouponAction(formData);
    setFeedback(result.ok ? { type: "ok", text: result.message ?? "Eliminado." } : { type: "error", text: result.error ?? "Error." });
    if (result.ok) router.refresh();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-5">
      <form onSubmit={handleSubmit} className="space-y-4 self-start rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-2">
        <h2 className="font-bold text-brand-primary">{editing ? "Editar cupón" : "Nuevo cupón"}</h2>
        {feedback && (
          <div className={`rounded-lg border p-3 text-sm ${feedback.type === "ok" ? "border-green-100 bg-green-50 text-green-800" : "border-red-100 bg-red-50 text-red-700"}`}>
            {feedback.text}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-brand-primary">Código</label>
            <input
              name="code"
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              required
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 font-mono text-sm uppercase"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-brand-primary">Descripción</label>
            <input
              name="description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Ej.: 10% en tu primera compra"
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-brand-primary">Tipo</label>
            <select
              name="type"
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm"
            >
              <option value="PERCENT">Porcentaje (%)</option>
              <option value="FIXED">Monto fijo</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-brand-primary">
              Valor {form.type === "PERCENT" ? "(%)" : `(${currency})`}
            </label>
            <input
              name="value"
              type="number"
              step="0.01"
              min="0"
              value={form.value}
              onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
              required
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-brand-primary">Mínimo de compra ({currency})</label>
            <input
              name="minSubtotal"
              type="number"
              step="0.01"
              min="0"
              value={form.minSubtotal}
              onChange={(e) => setForm((f) => ({ ...f, minSubtotal: e.target.value }))}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-brand-primary">Usos máximos</label>
            <input
              name="maxUses"
              type="number"
              min="1"
              value={form.maxUses}
              onChange={(e) => setForm((f) => ({ ...f, maxUses: e.target.value }))}
              placeholder="Ilimitado"
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-brand-primary">Caduca el</label>
            <input
              name="expiresAt"
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input
              name="isActive"
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="accent-[#72243A]"
            />
            Cupón activo
          </label>
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={pending} className="flex items-center gap-1.5 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50">
            {editing ? <Pencil className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {pending ? "Guardando…" : editing ? "Guardar" : "Crear cupón"}
          </button>
          {editing && <button type="button" onClick={() => setForm(EMPTY)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600">Cancelar</button>}
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white xl:col-span-3">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500">
              <th className="px-5 py-3 font-semibold">Código</th>
              <th className="px-5 py-3 font-semibold">Descuento</th>
              <th className="px-5 py-3 text-center font-semibold">Usos</th>
              <th className="px-5 py-3 text-center font-semibold">Estado</th>
              <th className="px-5 py-3 text-right font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {coupons.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-5 py-3">
                  <p className="font-mono font-semibold text-brand-primary">{c.code}</p>
                  {c.description && <p className="text-xs text-gray-400">{c.description}</p>}
                </td>
                <td className="px-5 py-3">{c.type === "PERCENT" ? `${c.value}%` : formatMoney(c.value, currency)}</td>
                <td className="px-5 py-3 text-center text-gray-500">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
                <td className="px-5 py-3 text-center">
                  <span className={`rounded px-2 py-0.5 text-xs font-bold ${c.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                    {c.isActive ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() =>
                        setForm({
                          id: c.id,
                          code: c.code,
                          description: c.description ?? "",
                          type: c.type,
                          value: c.type === "PERCENT" ? String(c.value) : String(c.value / 100),
                          minSubtotal: String(c.minSubtotal / 100),
                          maxUses: c.maxUses ? String(c.maxUses) : "",
                          expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString().slice(0, 10) : "",
                          isActive: c.isActive,
                        })
                      }
                      className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(c.id)} className="rounded-lg p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {coupons.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-gray-400">No hay cupones.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

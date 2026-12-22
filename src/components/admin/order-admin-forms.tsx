"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatusAction, updatePaymentStatusAction, updateOrderNotesAction } from "@/app/actions/admin";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/validations";

export function OrderAdminForms({
  orderId,
  status,
  paymentStatus,
  adminNotes,
}: {
  orderId: string;
  status: string;
  paymentStatus: string;
  adminNotes: string | null;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function run(action: (fd: FormData) => Promise<{ ok: boolean; message?: string; error?: string }>, formData: FormData) {
    setPending(true);
    setFeedback(null);
    const result = await action(formData);
    setPending(false);
    setFeedback(result.ok ? { type: "ok", text: result.message ?? "Guardado." } : { type: "error", text: result.error ?? "Error." });
    if (result.ok) router.refresh();
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div className={`rounded-lg border p-3 text-sm ${feedback.type === "ok" ? "border-green-100 bg-green-50 text-green-800" : "border-red-100 bg-red-50 text-red-700"}`}>
          {feedback.text}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <form onSubmit={(e) => { e.preventDefault(); run(updateOrderStatusAction, new FormData(e.currentTarget)); }} className="rounded-xl border border-gray-200 p-4">
          <label htmlFor="order-status" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500">Estado del pedido</label>
          <input type="hidden" name="orderId" value={orderId} />
          <div className="flex gap-2">
            <select id="order-status" name="status" defaultValue={status} className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm">
              {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button disabled={pending} className="rounded-lg bg-brand-primary px-3 py-2 text-xs font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50">Guardar</button>
          </div>
          <p className="mt-2 text-[11px] text-gray-400">Al cancelar se repone el stock. Al reactivar se vuelve a descontar.</p>
        </form>

        <form onSubmit={(e) => { e.preventDefault(); run(updatePaymentStatusAction, new FormData(e.currentTarget)); }} className="rounded-xl border border-gray-200 p-4">
          <label htmlFor="payment-status" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500">Estado del pago</label>
          <input type="hidden" name="orderId" value={orderId} />
          <div className="flex gap-2">
            <select id="payment-status" name="paymentStatus" defaultValue={paymentStatus} className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm">
              {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button disabled={pending} className="rounded-lg bg-brand-primary px-3 py-2 text-xs font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50">Guardar</button>
          </div>
        </form>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); run(updateOrderNotesAction, new FormData(e.currentTarget)); }} className="rounded-xl border border-gray-200 p-4">
        <label htmlFor="adminNotes" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500">Notas internas</label>
        <input type="hidden" name="orderId" value={orderId} />
        <textarea id="adminNotes" name="adminNotes" rows={3} defaultValue={adminNotes ?? ""} placeholder="Notas visibles solo para administración…" className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm" />
        <button disabled={pending} className="mt-2 rounded-lg bg-gray-900 px-3 py-2 text-xs font-semibold text-white hover:bg-gray-700 disabled:opacity-50">Guardar notas</button>
      </form>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updatePaymentMethodAction } from "@/app/actions/admin";

interface Method {
  id: string;
  type: string;
  name: string;
  description: string | null;
  instructions: string | null;
  isActive: boolean;
  sortOrder: number;
}

export function PaymentMethodsEditor({ methods }: { methods: Method[] }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    setPending(id);
    setFeedback(null);
    const result = await updatePaymentMethodAction(new FormData(e.currentTarget));
    setPending(null);
    setFeedback(result.ok ? { type: "ok", text: result.message ?? "Guardado." } : { type: "error", text: result.error ?? "Error." });
    if (result.ok) router.refresh();
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      <h2 className="font-bold text-brand-primary">Métodos de pago</h2>
      <p className="mb-4 text-sm text-gray-500">Activa, desactiva y edita las instrucciones de cada método.</p>
      {feedback && (
        <div className={`mb-4 rounded-lg border p-3 text-sm ${feedback.type === "ok" ? "border-green-100 bg-green-50 text-green-800" : "border-red-100 bg-red-50 text-red-700"}`}>
          {feedback.text}
        </div>
      )}
      <div className="space-y-3">
        {methods.map((m) => (
          <form key={m.id} onSubmit={(e) => handleSubmit(e, m.id)} className="rounded-xl border border-gray-200 p-4">
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="type" value={m.type} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded bg-brand-surface px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-primary">{m.type}</span>
                <span className="text-sm font-semibold">{m.name}</span>
              </div>
              <label className="flex items-center gap-2 text-xs text-gray-500">
                <input type="checkbox" name="isActive" defaultChecked={m.isActive} className="accent-[#72243A]" /> Activo
              </label>
            </div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <input name="name" defaultValue={m.name} required placeholder="Nombre visible" className="rounded-lg border border-gray-200 px-3 py-2 text-sm" />
              <input name="sortOrder" type="number" min="0" defaultValue={m.sortOrder} placeholder="Orden" className="rounded-lg border border-gray-200 px-3 py-2 text-sm" />
              <input name="description" defaultValue={m.description ?? ""} placeholder="Descripción" className="rounded-lg border border-gray-200 px-3 py-2 text-sm md:col-span-2" />
              <input name="instructions" defaultValue={m.instructions ?? ""} placeholder="Instrucciones para el cliente" className="rounded-lg border border-gray-200 px-3 py-2 text-sm md:col-span-2" />
            </div>
            {m.type === "DIGITAL" && (
              <p className="mt-2 text-[11px] text-orange-600">
                El pago digital requiere un proveedor externo. Mientras no esté integrado, el checkout lo rechaza aunque esté activo.
              </p>
            )}
            <button type="submit" disabled={pending === m.id} className="mt-3 rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-gray-700 disabled:opacity-50">
              {pending === m.id ? "Guardando…" : "Guardar método"}
            </button>
          </form>
        ))}
      </div>
    </section>
  );
}

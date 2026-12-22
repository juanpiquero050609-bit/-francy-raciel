"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Plus } from "lucide-react";
import { saveFaqAction, deleteFaqAction } from "@/app/actions/admin";

interface Faq {
  id: string;
  question: string;
  answer: string;
  isActive: boolean;
  sortOrder: number;
}

const EMPTY = { id: "", question: "", answer: "", isActive: true, sortOrder: "0" };

export function FaqManager({ faqs }: { faqs: Faq[] }) {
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
    const result = await saveFaqAction(formData);
    setPending(false);
    setFeedback(result.ok ? { type: "ok", text: result.message ?? "Guardado." } : { type: "error", text: result.error ?? "Error." });
    if (result.ok) {
      setForm(EMPTY);
      router.refresh();
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta pregunta?")) return;
    const formData = new FormData();
    formData.set("id", id);
    const result = await deleteFaqAction(formData);
    setFeedback(result.ok ? { type: "ok", text: result.message ?? "Eliminada." } : { type: "error", text: result.error ?? "Error." });
    if (result.ok) router.refresh();
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      <h2 className="font-bold text-brand-primary">Preguntas frecuentes</h2>
      <p className="mb-4 text-sm text-gray-500">Se muestran en la página pública de FAQ.</p>
      {feedback && (
        <div className={`mb-4 rounded-lg border p-3 text-sm ${feedback.type === "ok" ? "border-green-100 bg-green-50 text-green-800" : "border-red-100 bg-red-50 text-red-700"}`}>
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mb-5 space-y-3 rounded-xl border border-gray-100 bg-gray-50/60 p-4">
        <input
          name="question"
          value={form.question}
          onChange={(e) => setForm((f) => ({ ...f, question: e.target.value }))}
          placeholder="Pregunta"
          required
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
        />
        <textarea
          name="answer"
          value={form.answer}
          onChange={(e) => setForm((f) => ({ ...f, answer: e.target.value }))}
          placeholder="Respuesta"
          rows={3}
          required
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            Orden
            <input
              name="sortOrder"
              type="number"
              min="0"
              value={form.sortOrder}
              onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
              className="w-20 rounded-lg border border-gray-200 px-2 py-1 text-sm"
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              name="isActive"
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="accent-[#72243A]"
            />
            Visible
          </label>
          <button type="submit" disabled={pending} className="ml-auto flex items-center gap-1 rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50">
            {editing ? <Pencil className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {pending ? "Guardando…" : editing ? "Guardar" : "Añadir"}
          </button>
          {editing && (
            <button type="button" onClick={() => setForm(EMPTY)} className="text-xs text-gray-500 hover:underline">Cancelar</button>
          )}
        </div>
      </form>

      <ul className="divide-y divide-gray-100">
        {faqs.map((f) => (
          <li key={f.id} className="flex items-start justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">{f.question}</p>
              <p className="line-clamp-2 text-xs text-gray-500">{f.answer}</p>
              {!f.isActive && <span className="text-[10px] font-semibold uppercase text-orange-600">Oculta</span>}
            </div>
            <div className="flex flex-shrink-0 gap-1">
              <button onClick={() => setForm({ id: f.id, question: f.question, answer: f.answer, isActive: f.isActive, sortOrder: String(f.sortOrder) })} className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100" aria-label="Editar">
                <Pencil className="h-4 w-4" />
              </button>
              <button onClick={() => handleDelete(f.id)} className="rounded-lg p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
        {faqs.length === 0 && <li className="py-6 text-center text-sm text-gray-400">No hay preguntas.</li>}
      </ul>
    </section>
  );
}

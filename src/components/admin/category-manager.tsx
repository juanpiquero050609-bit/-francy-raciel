"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Plus } from "lucide-react";
import { saveCategoryAction, deleteCategoryAction } from "@/app/actions/admin";
import { slugify } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  productCount: number;
}

const EMPTY = { id: "", name: "", slug: "", description: "", sortOrder: "0", isActive: true };

export function CategoryManager({ categories }: { categories: Category[] }) {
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
    const result = await saveCategoryAction(formData);
    setPending(false);
    if (!result.ok) {
      setFeedback({ type: "error", text: result.error ?? "No se pudo guardar." });
      return;
    }
    setFeedback({ type: "ok", text: result.message ?? "Guardado." });
    setForm(EMPTY);
    router.refresh();
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta categoría?")) return;
    const formData = new FormData();
    formData.set("id", id);
    const result = await deleteCategoryAction(formData);
    setFeedback(result.ok ? { type: "ok", text: result.message ?? "Eliminada." } : { type: "error", text: result.error ?? "Error." });
    if (result.ok) router.refresh();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-5">
      <form onSubmit={handleSubmit} className="space-y-4 self-start rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-2">
        <h2 className="font-bold text-brand-primary">{editing ? "Editar categoría" : "Nueva categoría"}</h2>
        {feedback && (
          <div className={`rounded-lg border p-3 text-sm ${feedback.type === "ok" ? "border-green-100 bg-green-50 text-green-800" : "border-red-100 bg-red-50 text-red-700"}`}>
            {feedback.text}
          </div>
        )}
        <div>
          <label htmlFor="cat-name" className="mb-1 block text-sm font-medium text-brand-primary">Nombre</label>
          <input
            id="cat-name"
            name="name"
            value={form.name}
            required
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: editing ? f.slug : slugify(e.target.value) }))}
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </div>
        <div>
          <label htmlFor="cat-slug" className="mb-1 block text-sm font-medium text-brand-primary">Slug</label>
          <input
            id="cat-slug"
            name="slug"
            value={form.slug}
            required
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </div>
        <div>
          <label htmlFor="cat-description" className="mb-1 block text-sm font-medium text-brand-primary">Descripción</label>
          <textarea
            id="cat-description"
            name="description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </div>
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label htmlFor="cat-order" className="mb-1 block text-sm font-medium text-brand-primary">Orden</label>
            <input
              id="cat-order"
              name="sortOrder"
              type="number"
              min="0"
              value={form.sortOrder}
              onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
            />
          </div>
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input
              name="isActive"
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="accent-[#72243A]"
            />
            Activa
          </label>
        </div>
        <div className="flex gap-2 pt-2">
          <button type="submit" disabled={pending} className="flex items-center gap-1.5 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50">
            {editing ? <Pencil className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {pending ? "Guardando…" : editing ? "Guardar cambios" : "Crear categoría"}
          </button>
          {editing && (
            <button type="button" onClick={() => setForm(EMPTY)} className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white xl:col-span-3">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500">
              <th className="px-5 py-3 font-semibold">Nombre</th>
              <th className="px-5 py-3 font-semibold">Slug</th>
              <th className="px-5 py-3 text-center font-semibold">Productos</th>
              <th className="px-5 py-3 text-center font-semibold">Orden</th>
              <th className="px-5 py-3 text-center font-semibold">Estado</th>
              <th className="px-5 py-3 text-right font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-5 py-3 font-medium">{c.name}</td>
                <td className="px-5 py-3 text-gray-500">{c.slug}</td>
                <td className="px-5 py-3 text-center">{c.productCount}</td>
                <td className="px-5 py-3 text-center text-gray-500">{c.sortOrder}</td>
                <td className="px-5 py-3 text-center">
                  <span className={`rounded px-2 py-0.5 text-xs font-bold ${c.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                    {c.isActive ? "Activa" : "Inactiva"}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setForm({ id: c.id, name: c.name, slug: c.slug, description: c.description ?? "", sortOrder: String(c.sortOrder), isActive: c.isActive })}
                      className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 hover:text-brand-primary"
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
            {categories.length === 0 && <tr><td colSpan={6} className="px-5 py-10 text-center text-gray-400">No hay categorías.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

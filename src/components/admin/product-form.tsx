"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Plus, Trash2, X, GripVertical } from "lucide-react";
import { saveProductAction, deleteProductAction } from "@/app/actions/admin";
import { slugify } from "@/lib/utils";

interface ProductFormProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string | null;
  price: number;
  compareAtPrice: number | null;
  sku: string | null;
  stock: number;
  lowStockThreshold: number;
  categoryId: string;
  brand: string | null;
  tags: string | null;
  isPublished: boolean;
  isFeatured: boolean;
  isNew: boolean;
  images: { id: string; url: string; alt: string | null; isPrimary: boolean }[];
  variants: { id: string; name: string; value: string; sku: string | null; priceAdj: number | null; stock: number }[];
}

interface VariantRow {
  name: string;
  value: string;
  sku: string;
  priceAdj: string;
  stock: string;
}

export function ProductForm({
  product,
  categories,
}: {
  product?: ProductFormProduct;
  categories: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [images, setImages] = useState(product?.images ?? []);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [variants, setVariants] = useState<VariantRow[]>(
    product?.variants.map((v) => ({
      name: v.name,
      value: v.value,
      sku: v.sku ?? "",
      priceAdj: v.priceAdj ? String(v.priceAdj / 100) : "",
      stock: String(v.stock),
    })) ?? [],
  );

  const groupedNames = useMemo(() => [...new Set(variants.map((v) => v.name).filter(Boolean))], [variants]);

  function updateVariant(index: number, patch: Partial<VariantRow>) {
    setVariants((prev) => prev.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const form = e.currentTarget;
    const formData = new FormData(form);
    if (product) formData.set("id", product.id);

    for (const img of images) formData.append("keepImageIds", img.id);
    for (const url of imageUrls) formData.append("imageUrls", url);
    const files = (form.elements.namedItem("imageFiles") as HTMLInputElement | null)?.files;
    if (files) for (const file of Array.from(files)) formData.append("imageFiles", file);

    const variantsJson = variants
      .filter((v) => v.name.trim() && v.value.trim())
      .map((v) => ({
        name: v.name.trim(),
        value: v.value.trim(),
        sku: v.sku.trim() || undefined,
        priceAdj: v.priceAdj ? Math.round(Number(v.priceAdj) * 100) : undefined,
        stock: Math.max(0, Math.round(Number(v.stock) || 0)),
      }));
    formData.set("variantsJson", JSON.stringify(variantsJson));

    const result = await saveProductAction(formData);
    setPending(false);
    if (!result.ok) {
      setError(result.error ?? "No se pudo guardar.");
      return;
    }
    router.push(`/admin/products/${result.slug}`);
    router.refresh();
  }

  async function handleDelete() {
    if (!product || !confirm("¿Eliminar este producto? Esta acción no se puede deshacer.")) return;
    setPending(true);
    const formData = new FormData();
    formData.set("id", product.id);
    const result = await deleteProductAction(formData);
    setPending(false);
    if (!result.ok) {
      setError(result.error ?? "No se pudo eliminar.");
      return;
    }
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      {error && <div role="alert" className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <Section title="Información general">
        <div className="grid gap-5 md:grid-cols-2">
          <Text label="Nombre" name="name" defaultValue={product?.name} required onBlur={(value) => { if (!slug) setSlug(slugify(value)); }} />
          <Text label="Slug (URL)" name="slug" value={slug} onChange={setSlug} required hint="minúsculas, números y guiones" />
          <div className="md:col-span-2">
            <Textarea label="Descripción" name="description" defaultValue={product?.description} rows={4} required />
          </div>
          <div className="md:col-span-2">
            <Text label="Descripción corta" name="shortDescription" defaultValue={product?.shortDescription ?? ""} />
          </div>
        </div>
      </Section>

      <Section title="Precio e inventario">
        <div className="grid gap-5 md:grid-cols-3">
          <Text label="Precio (USD)" name="price" type="number" step="0.01" defaultValue={product ? (product.price / 100).toFixed(2) : ""} required />
          <Text label="Precio anterior" name="compareAtPrice" type="number" step="0.01" defaultValue={product?.compareAtPrice ? (product.compareAtPrice / 100).toFixed(2) : ""} hint="Para mostrar descuento" />
          <Text label="SKU" name="sku" defaultValue={product?.sku ?? ""} />
          <Text label="Stock" name="stock" type="number" min="0" defaultValue={String(product?.stock ?? 0)} required />
          <Text label="Umbral bajo stock" name="lowStockThreshold" type="number" min="0" defaultValue={String(product?.lowStockThreshold ?? 5)} />
        </div>
      </Section>

      <Section title="Categoría y etiquetas">
        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <label htmlFor="categoryId" className="mb-1 block text-sm font-medium text-brand-primary">Categoría</label>
            <select
              id="categoryId"
              name="categoryId"
              defaultValue={product?.categoryId ?? ""}
              required
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
            >
              <option value="" disabled>Selecciona…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <Text label="Marca" name="brand" defaultValue={product?.brand ?? ""} />
          <Text label="Etiquetas" name="tags" defaultValue={product?.tags ?? ""} hint="separadas por comas" />
        </div>
      </Section>

      <Section title="Imágenes">
        {images.length > 0 && (
          <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {images.map((img) => (
              <div key={img.id} className="group relative aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={img.alt ?? ""} className="h-full w-full object-cover" />
                {img.isPrimary && <span className="absolute left-1 top-1 rounded bg-brand-primary px-1.5 py-0.5 text-[9px] font-bold text-white">Principal</span>}
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((i) => i.id !== img.id))}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                  aria-label="Quitar imagen"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {imageUrls.length > 0 && (
          <ul className="mb-4 space-y-1">
            {imageUrls.map((url) => (
              <li key={url} className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-xs">
                <span className="truncate">{url}</span>
                <button type="button" onClick={() => setImageUrls((prev) => prev.filter((u) => u !== url))} className="ml-2 text-red-600">
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-brand-primary">Subir imágenes (JPG, PNG, WebP, AVIF · máx. 5 MB)</label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-sm text-gray-500 hover:border-brand-primary/40 hover:bg-brand-surface">
              <ImagePlus className="h-5 w-5" />
              <span>Seleccionar archivos</span>
              <input name="imageFiles" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="hidden" />
            </label>
          </div>
          <div>
            <label htmlFor="imageUrlInput" className="mb-1 block text-sm font-medium text-brand-primary">Añadir imagen por URL</label>
            <div className="flex gap-2">
              <input
                id="imageUrlInput"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="https://… o /images/…"
                className="min-w-0 flex-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
              />
              <button
                type="button"
                onClick={() => {
                  const url = imageUrlInput.trim();
                  if (/^(https?:\/\/|\/)/.test(url)) {
                    setImageUrls((prev) => [...prev, url]);
                    setImageUrlInput("");
                  }
                }}
                className="rounded-xl bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-dark"
              >
                Añadir
              </button>
            </div>
            <p className="mt-1 text-xs text-gray-400">La primera imagen será la principal si el producto no tiene ninguna.</p>
          </div>
        </div>
      </Section>

      <Section title="Variantes (tallas, colores…)">
        <p className="mb-3 text-sm text-gray-500">
          Cada variante tiene su propio stock y ajuste de precio. Si un producto tiene variantes, el cliente debe elegir una opción por cada grupo ({groupedNames.join(", ") || "sin grupos"}).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500">
                <th className="pb-2 pr-2 font-semibold">Grupo</th>
                <th className="pb-2 pr-2 font-semibold">Valor</th>
                <th className="pb-2 pr-2 font-semibold">SKU</th>
                <th className="pb-2 pr-2 font-semibold">Ajuste precio</th>
                <th className="pb-2 pr-2 font-semibold">Stock</th>
                <th className="pb-2" />
              </tr>
            </thead>
            <tbody>
              {variants.map((v, index) => (
                <tr key={index}>
                  <td className="pr-2 pb-2"><input value={v.name} onChange={(e) => updateVariant(index, { name: e.target.value })} placeholder="Talla" className="w-28 rounded-lg border border-gray-200 px-2 py-1.5 text-sm" /></td>
                  <td className="pr-2 pb-2"><input value={v.value} onChange={(e) => updateVariant(index, { value: e.target.value })} placeholder="M" className="w-24 rounded-lg border border-gray-200 px-2 py-1.5 text-sm" /></td>
                  <td className="pr-2 pb-2"><input value={v.sku} onChange={(e) => updateVariant(index, { sku: e.target.value })} className="w-28 rounded-lg border border-gray-200 px-2 py-1.5 text-sm" /></td>
                  <td className="pr-2 pb-2"><input value={v.priceAdj} onChange={(e) => updateVariant(index, { priceAdj: e.target.value })} type="number" step="0.01" placeholder="0.00" className="w-24 rounded-lg border border-gray-200 px-2 py-1.5 text-sm" /></td>
                  <td className="pr-2 pb-2"><input value={v.stock} onChange={(e) => updateVariant(index, { stock: e.target.value })} type="number" min="0" className="w-20 rounded-lg border border-gray-200 px-2 py-1.5 text-sm" /></td>
                  <td className="pb-2">
                    <button type="button" onClick={() => setVariants((prev) => prev.filter((_, i) => i !== index))} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50" aria-label="Eliminar variante">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          onClick={() => setVariants((prev) => [...prev, { name: prev[0]?.name ?? "Talla", value: "", sku: "", priceAdj: "", stock: "0" }])}
          className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
        >
          <Plus className="h-3.5 w-3.5" /> Añadir variante
        </button>
      </Section>

      <Section title="Publicación">
        <div className="flex flex-wrap gap-6">
          <Checkbox name="isPublished" label="Publicado" defaultChecked={product?.isPublished ?? true} />
          <Checkbox name="isFeatured" label="Destacado" defaultChecked={product?.isFeatured ?? false} />
          <Checkbox name="isNew" label="Nuevo" defaultChecked={product?.isNew ?? false} />
        </div>
      </Section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className="rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white hover:bg-brand-primary-dark disabled:opacity-50">
          {pending ? "Guardando…" : product ? "Guardar cambios" : "Crear producto"}
        </button>
        <button type="button" onClick={() => router.push("/admin/products")} className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50">
          Cancelar
        </button>
        {product && (
          <button type="button" onClick={handleDelete} disabled={pending} className="ml-auto rounded-xl border border-red-100 bg-red-50 px-5 py-3 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-50">
            Eliminar producto
          </button>
        )}
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 border-b border-gray-100 pb-3 font-bold text-brand-primary">
        <GripVertical className="h-4 w-4 text-gray-300" /> {title}
      </h2>
      {children}
    </section>
  );
}

function Text({
  label,
  name,
  type = "text",
  defaultValue,
  value,
  onChange,
  onBlur,
  required,
  step,
  min,
  hint,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: (value: string) => void;
  required?: boolean;
  step?: string;
  min?: string;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-brand-primary">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        step={step}
        min={min}
        required={required}
        {...(value !== undefined ? { value, onChange: (e) => onChange?.(e.target.value) } : { defaultValue })}
        onBlur={onBlur ? (e) => onBlur(e.target.value) : undefined}
        className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
      />
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}

function Textarea({ label, name, defaultValue, rows = 3, required }: { label: string; name: string; defaultValue?: string; rows?: number; required?: boolean }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-brand-primary">{label}</label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        required={required}
        className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
      />
    </div>
  );
}

function Checkbox({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      <input name={name} type="checkbox" defaultChecked={defaultChecked} className="rounded border-gray-300 accent-[#72243A]" />
      {label}
    </label>
  );
}

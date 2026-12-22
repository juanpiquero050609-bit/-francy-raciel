import Link from "next/link";
import { Search } from "lucide-react";
import { db } from "@/lib/db";
import { formatMoney } from "@/lib/utils";
import { getStoreSettings } from "@/lib/settings";

export const metadata = { title: "Productos" };

type SearchParams = Promise<{ q?: string; status?: string; category?: string }>;

export default async function AdminProducts({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const status = sp.status ?? "";
  const category = sp.category ?? "";

  const [products, categories, settings] = await Promise.all([
    db.product.findMany({
      where: {
        ...(q ? { OR: [{ name: { contains: q } }, { slug: { contains: q } }, { sku: { contains: q } }] } : {}),
        ...(status === "published" ? { isPublished: true } : status === "draft" ? { isPublished: false } : {}),
        ...(status === "lowstock" ? {} : {}),
        ...(category ? { category: { slug: category } } : {}),
      },
      include: { category: true, images: true, variants: true },
      orderBy: { createdAt: "desc" },
    }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } }),
    getStoreSettings(),
  ]);

  const rows = status === "lowstock" ? products.filter((p) => p.stock <= p.lowStockThreshold) : products;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold text-brand-primary">Productos</h1>
          <p className="text-sm text-gray-500">{products.length} productos · {products.filter((p) => p.isPublished).length} publicados</p>
        </div>
        <Link href="/admin/products/new" className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-dark">
          + Nuevo producto
        </Link>
      </div>

      <form className="flex flex-wrap items-center gap-2 rounded-2xl border border-gray-200 bg-white p-3">
        <div className="relative min-w-48 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Buscar por nombre, slug o SKU…"
            className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </div>
        <select name="category" defaultValue={category} className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm">
          <option value="">Todas las categorías</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
        <select name="status" defaultValue={status} className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm">
          <option value="">Todos los estados</option>
          <option value="published">Publicados</option>
          <option value="draft">Borradores</option>
          <option value="lowstock">Bajo stock</option>
        </select>
        <button className="rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-700">Filtrar</button>
        {(q || status || category) && <Link href="/admin/products" className="text-sm text-gray-500 hover:underline">Limpiar</Link>}
      </form>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500">
                <th className="px-5 py-3 font-semibold">Producto</th>
                <th className="px-5 py-3 font-semibold">Categoría</th>
                <th className="px-5 py-3 text-right font-semibold">Precio</th>
                <th className="px-5 py-3 text-center font-semibold">Stock</th>
                <th className="px-5 py-3 text-center font-semibold">Variantes</th>
                <th className="px-5 py-3 text-center font-semibold">Estado</th>
                <th className="px-5 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-100 text-[10px] text-gray-400">
                        {p.images.length > 0 ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.images[0].url} alt={p.name} className="h-full w-full object-cover" />
                        ) : "–"}
                      </div>
                      <div className="min-w-0">
                        <Link href={`/admin/products/${p.slug}`} className="block truncate font-medium text-gray-900 hover:text-brand-primary hover:underline">{p.name}</Link>
                        <span className="text-xs text-gray-400">{p.slug}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-gray-600">{p.category.name}</td>
                  <td className="px-5 py-3 text-right font-medium">{formatMoney(p.price, settings.currency)}</td>
                  <td className="px-5 py-3 text-center">
                    <span className={`rounded px-2 py-0.5 text-xs font-bold ${p.stock === 0 ? "bg-red-100 text-red-700" : p.stock <= p.lowStockThreshold ? "bg-orange-100 text-orange-700" : "bg-green-100 text-green-700"}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-center text-gray-500">{p.variants.length}</td>
                  <td className="px-5 py-3 text-center">
                    <span className={`rounded px-2 py-0.5 text-xs font-bold ${p.isPublished ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                      {p.isPublished ? "Publicado" : "Borrador"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/admin/products/${p.slug}`} className="text-sm font-medium text-brand-primary hover:underline">Editar</Link>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-12 text-center text-gray-400">No se encontraron productos.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

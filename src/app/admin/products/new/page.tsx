import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "Nuevo producto" };

export default async function NewProductPage() {
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/products" className="flex items-center gap-1 text-sm text-gray-500 hover:text-brand-primary"><ChevronLeft className="h-4 w-4" /> Productos</Link>
        <h1 className="mt-2 font-serif text-3xl font-bold text-brand-primary">Nuevo producto</h1>
      </div>
      {categories.length === 0 ? (
        <p className="rounded-xl border border-orange-100 bg-orange-50 p-4 text-sm text-orange-700">
          Crea al menos una categoría antes de añadir productos.
        </p>
      ) : (
        <ProductForm categories={categories} />
      )}
    </div>
  );
}

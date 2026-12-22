import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "Editar producto" };

type Params = Promise<{ slug: string }>;

export default async function EditProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { slug },
      include: { images: { orderBy: { sortOrder: "asc" } }, variants: true },
    }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/admin/products" className="flex items-center gap-1 text-sm text-gray-500 hover:text-brand-primary"><ChevronLeft className="h-4 w-4" /> Productos</Link>
          <h1 className="mt-2 font-serif text-3xl font-bold text-brand-primary">Editar producto</h1>
          <p className="text-sm text-gray-500">{product.name}</p>
        </div>
        <Link href={`/products/${product.slug}`} target="_blank" className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">
          Ver en tienda <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
      <ProductForm product={product} categories={categories} />
    </div>
  );
}

import { db } from "@/lib/db";
import { CategoryManager } from "@/components/admin/category-manager";

export const metadata = { title: "Categorías" };

export default async function AdminCategories() {
  const categories = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-brand-primary">Categorías</h1>
        <p className="text-sm text-gray-500">Organiza el catálogo por departamentos.</p>
      </div>
      <CategoryManager
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          isActive: c.isActive,
          sortOrder: c.sortOrder,
          productCount: c._count.products,
        }))}
      />
    </div>
  );
}

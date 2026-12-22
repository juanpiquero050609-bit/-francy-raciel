import { CatalogClient } from "@/components/store/catalog-client";
import { db } from "@/lib/db";

export const metadata = {
  title: "Catálogo",
  description: "Explora nuestra colección completa de moda y accesorios.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: { isPublished: true },
      include: { images: true, category: true, variants: { select: { id: true } } },
      orderBy: { createdAt: "desc" },
    }),
    db.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  return (
    <CatalogClient
      initialProducts={products}
      initialCategories={categories}
      initial={{
        q: one(sp.q)?.slice(0, 120),
        category: one(sp.category),
        min: one(sp.min),
        max: one(sp.max),
        sort: one(sp.sort),
      }}
    />
  );
}

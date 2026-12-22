import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { ProductDetailClient } from "@/components/store/product-detail-client";
import { ProductCard } from "@/components/store/product-card";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug },
    select: { name: true, shortDescription: true, description: true, images: { take: 1, select: { url: true } } },
  });
  if (!product) return { title: "Producto no encontrado" };
  const description = product.shortDescription || product.description.slice(0, 160);
  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      type: "website",
      images: product.images[0]?.url ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await db.product.findUnique({
    where: { slug },
    include: { images: { orderBy: { sortOrder: "asc" } }, category: true, variants: true },
  });
  if (!product || !product.isPublished) notFound();

  const relatedInclude = {
    images: true,
    category: true,
    variants: { select: { id: true } },
  } as const;

  const sameCategory = await db.product.findMany({
    where: { isPublished: true, categoryId: product.categoryId, id: { not: product.id } },
    include: relatedInclude,
    take: 4,
    orderBy: { soldCount: "desc" },
  });

  let related = sameCategory;
  if (related.length < 4) {
    const exclude = [product.id, ...related.map((p) => p.id)];
    const extra = await db.product.findMany({
      where: { isPublished: true, id: { notIn: exclude } },
      include: relatedInclude,
      take: 4 - related.length,
      orderBy: { createdAt: "desc" },
    });
    related = [...related, ...extra];
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription || product.description,
    sku: product.sku || product.id,
    brand: { "@type": "Brand", name: product.brand || "FRANCY & RACIEL" },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: (product.price / 100).toFixed(2),
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetailClient product={product} />
      {related.length > 0 && (
        <section className="border-t border-brand-surface-alt bg-brand-surface-alt/40 px-4 py-14 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-8 font-serif text-2xl font-bold text-brand-primary sm:text-3xl">También te puede gustar</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

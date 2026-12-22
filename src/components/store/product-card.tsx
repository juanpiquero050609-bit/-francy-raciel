"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Eye } from "lucide-react";
import { useCart } from "@/components/store/cart-context";
import { useStoreSettings } from "@/components/store/settings-context";
import { toast } from "react-hot-toast";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    description: string;
    shortDescription: string | null;
    price: number;
    compareAtPrice: number | null;
    stock: number;
    isNew: boolean;
    images: { url: string; isPrimary: boolean }[];
    category: { name: string; slug: string } | null;
    variants?: { id: string }[];
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { formatPrice } = useStoreSettings();
  const primary = product.images.find((img) => img.isPrimary) || product.images[0];
  const hasVariants = (product.variants?.length ?? 0) > 0;
  const discount = product.compareAtPrice && product.compareAtPrice > product.price
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const handleAdd = () => {
    if (hasVariants) {
      router.push(`/products/${product.slug}`);
      return;
    }
    if (product.stock <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: primary?.url,
      maxStock: product.stock,
    });
    toast.success("Agregado al carrito");
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-brand-surface-alt bg-white transition-all hover:-translate-y-0.5 hover:border-brand-primary/30 hover:shadow-lg">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden bg-brand-surface">
        {primary ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={primary.url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">Sin imagen</div>
        )}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
              -{discount}%
            </span>
          )}
          {product.isNew && (
            <span className="rounded-full bg-brand-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
              Nuevo
            </span>
          )}
        </div>
        {product.stock === 0 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-semibold uppercase text-white">
            Agotado
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
          {product.category?.name || "General"}
        </span>
        <Link href={`/products/${product.slug}`} className="mt-1">
          <h3 className="font-serif text-lg font-bold leading-snug text-brand-primary hover:underline">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 line-clamp-2 text-sm text-muted">
          {product.shortDescription || product.description}
        </p>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-bold text-foreground">{formatPrice(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-sm text-muted line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>
        <button
          onClick={handleAdd}
          disabled={product.stock === 0}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {hasVariants ? (
            <><Eye className="h-4 w-4" /> Elegir opciones</>
          ) : (
            <><ShoppingBag className="h-4 w-4" /> {product.stock === 0 ? "Agotado" : "Agregar"}</>
          )}
        </button>
      </div>
    </article>
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "@/components/store/cart-context";
import { useStoreSettings } from "@/components/store/settings-context";
import { ChevronLeft, ChevronRight, ShoppingCart, Minus, Plus, Truck, ShieldCheck, RotateCcw } from "lucide-react";
import { toast } from "react-hot-toast";

interface ProductVariant {
  id: string;
  name: string;
  value: string;
  sku: string | null;
  priceAdj: number | null;
  stock: number;
}

interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  isNew: boolean;
  brand: string | null;
  sku: string | null;
  category: { name: string; slug: string } | null;
  images: { id: string; url: string; alt: string | null; isPrimary: boolean }[];
  variants: ProductVariant[];
}

export function ProductDetailClient({ product }: { product: ProductDetail }) {
  const { addItem } = useCart();
  const { formatPrice, currency } = useStoreSettings();
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [activeImage, setActiveImage] = useState(0);

  const groups = useMemo(() => {
    const map = new Map<string, ProductVariant[]>();
    for (const v of product.variants) {
      map.set(v.name, [...(map.get(v.name) ?? []), v]);
    }
    return Array.from(map.entries());
  }, [product.variants]);

  const selectedVariants = useMemo(
    () => Object.values(selected).map((id) => product.variants.find((v) => v.id === id)).filter(Boolean) as ProductVariant[],
    [selected, product.variants],
  );

  const allChosen = groups.every(([name]) => Boolean(selected[name]));
  const variantAdj = selectedVariants.reduce((sum, v) => sum + (v.priceAdj ?? 0), 0);
  const unitPrice = product.price + variantAdj;
  const availableStock = selectedVariants.length
    ? Math.min(...selectedVariants.map((v) => v.stock))
    : product.stock;
  const effectiveStock = allChosen ? availableStock : product.stock;
  const image = product.images[activeImage] ?? product.images[0];

  const handleAdd = () => {
    if (groups.length > 0 && !allChosen) {
      toast.error("Selecciona todas las opciones del producto.");
      return;
    }
    if (effectiveStock <= 0) {
      toast.error("Producto agotado.");
      return;
    }
    if (quantity > effectiveStock) {
      toast.error(`Solo hay ${effectiveStock} unidad(es) disponible(s).`);
      return;
    }
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: unitPrice,
      image: (product.images.find((i) => i.isPrimary) ?? product.images[0])?.url,
      quantity,
      maxStock: effectiveStock,
      variantIds: selectedVariants.map((v) => v.id),
      variantLabel: selectedVariants.map((v) => `${v.name}: ${v.value}`).join(" · ") || undefined,
    });
    toast.success("Agregado al carrito");
  };

  return (
    <div className="px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted" aria-label="Ruta de navegación">
          <Link href="/" className="hover:text-brand-primary">Inicio</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/products" className="hover:text-brand-primary">Catálogo</Link>
          {product.category && (
            <>
              <ChevronRight className="h-3 w-3" />
              <Link href={`/products?category=${product.category.slug}`} className="hover:text-brand-primary">
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3 w-3" />
          <span className="text-brand-primary">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Gallery */}
          <div>
            <div className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-brand-surface-alt bg-brand-surface">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image.url} alt={image.alt || product.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-muted">Sin imagen</div>
              )}
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImage((i) => (i - 1 + product.images.length) % product.images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white"
                    aria-label="Imagen anterior"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setActiveImage((i) => (i + 1) % product.images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow hover:bg-white"
                    aria-label="Imagen siguiente"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold uppercase text-white">
                  -{Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}%
                </span>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="mt-3 grid grid-cols-5 gap-2">
                {product.images.map((img, index) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImage(index)}
                    className={`aspect-square overflow-hidden rounded-lg border-2 bg-brand-surface ${
                      index === activeImage ? "border-brand-primary" : "border-brand-surface-alt hover:border-brand-gold/60"
                    }`}
                    aria-label={`Ver imagen ${index + 1}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-gold-dark">
              {product.category?.name || "General"}
              {product.isNew && <span className="rounded-full bg-brand-primary/10 px-2 py-0.5 text-brand-primary">Nuevo</span>}
            </div>
            <h1 className="mt-2 font-serif text-3xl font-bold leading-tight text-brand-primary sm:text-4xl">
              {product.name}
            </h1>
            {product.brand && <p className="mt-1 text-sm text-muted">por {product.brand}</p>}

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-foreground">{formatPrice(unitPrice)}</span>
              {product.compareAtPrice && product.compareAtPrice > unitPrice && (
                <span className="text-lg text-muted line-through">{formatPrice(product.compareAtPrice)}</span>
              )}
              <span className="rounded-full bg-brand-surface px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-primary">
                {currency}
              </span>
            </div>

            <p className="mt-5 border-t border-brand-surface-alt pt-5 text-sm leading-relaxed text-foreground/90">
              {product.description}
            </p>

            {groups.length > 0 && (
              <div className="mt-5 space-y-5 border-t border-brand-surface-alt pt-5">
                {groups.map(([name, values]) => (
                  <fieldset key={name}>
                    <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-brand-primary">{name}</legend>
                    <div className="flex flex-wrap gap-2">
                      {values.map((v) => {
                        const active = selected[name] === v.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => setSelected((prev) => ({ ...prev, [name]: v.id }))}
                            disabled={v.stock === 0}
                            aria-pressed={active}
                            className={`rounded-lg border px-4 py-2 text-sm font-medium transition-all ${
                              active
                                ? "border-brand-primary bg-brand-primary text-white"
                                : "border-brand-surface-alt bg-white text-foreground hover:border-brand-primary/40"
                            } disabled:cursor-not-allowed disabled:opacity-40`}
                          >
                            {v.value}
                            {v.stock === 0 ? " (agotado)" : ""}
                            {v.priceAdj ? ` (${v.priceAdj > 0 ? "+" : ""}${formatPrice(v.priceAdj)})` : ""}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>
            )}

            <div className="mt-5 border-t border-brand-surface-alt pt-5">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center rounded-xl border border-brand-surface-alt">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="flex h-11 w-11 items-center justify-center hover:bg-brand-surface-alt disabled:opacity-40"
                    aria-label="Restar cantidad"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(q + 1, Math.max(effectiveStock, 1)))}
                    disabled={quantity >= effectiveStock}
                    className="flex h-11 w-11 items-center justify-center hover:bg-brand-surface-alt disabled:opacity-40"
                    aria-label="Sumar cantidad"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <p className={`text-xs font-medium ${effectiveStock > 0 ? "text-green-700" : "text-red-600"}`}>
                  {effectiveStock > 0 ? `Disponibles: ${effectiveStock}` : "Agotado"}
                </p>
                {product.sku && <p className="text-xs text-muted">SKU: {product.sku}</p>}
              </div>

              <button
                onClick={handleAdd}
                disabled={effectiveStock === 0}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary py-4 text-base font-semibold text-white transition-colors hover:bg-brand-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingCart className="h-5 w-5" /> Añadir al carrito
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl bg-brand-surface p-4 text-sm sm:grid-cols-3">
              <div className="flex items-center gap-2"><Truck className="h-4 w-4 text-brand-gold-dark" /> Envío rápido</div>
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand-gold-dark" /> Pago seguro</div>
              <div className="flex items-center gap-2"><RotateCcw className="h-4 w-4 text-brand-gold-dark" /> 7 días de cambio</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

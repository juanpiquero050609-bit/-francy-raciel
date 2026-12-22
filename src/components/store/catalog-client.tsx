"use client";

import { useMemo, useState } from "react";
import { SlidersHorizontal, X, Search, ChevronDown } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { useStoreSettings } from "@/components/store/settings-context";

interface CatalogProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  isNew: boolean;
  isFeatured: boolean;
  soldCount: number;
  tags: string | null;
  createdAt: string | Date;
  images: { url: string; isPrimary: boolean }[];
  category: { name: string; slug: string } | null;
  variants: { id: string }[];
}

interface CatalogClientProps {
  initialProducts: CatalogProduct[];
  initialCategories: { id: string; name: string; slug: string }[];
  initial: { q?: string; category?: string; min?: string; max?: string; sort?: string };
}

const SORTS = [
  { value: "featured", label: "Destacados" },
  { value: "price-asc", label: "Precio: menor a mayor" },
  { value: "price-desc", label: "Precio: mayor a menor" },
  { value: "newest", label: "Novedades" },
  { value: "popular", label: "Más populares" },
  { value: "offers", label: "Ofertas primero" },
];

export function CatalogClient({ initialProducts, initialCategories, initial }: CatalogClientProps) {
  const { toBaseCents, currency } = useStoreSettings();
  const [query, setQuery] = useState(initial.q ?? "");
  const [category, setCategory] = useState<string | null>(initial.category ?? null);
  const [minPrice, setMinPrice] = useState(initial.min ?? "");
  const [maxPrice, setMaxPrice] = useState(initial.max ?? "");
  const [sort, setSort] = useState(initial.sort ?? "featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const products = useMemo(() => {
    const q = query.trim().toLowerCase();
    let filtered = initialProducts.filter((p) => {
      if (!q) return true;
      return [p.name, p.description, p.shortDescription ?? "", p.tags ?? "", p.category?.name ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });

    if (category) filtered = filtered.filter((p) => p.category?.slug === category);

    const min = parseFloat(minPrice);
    if (!Number.isNaN(min)) {
      const minBase = toBaseCents(min);
      filtered = filtered.filter((p) => p.price >= minBase);
    }
    const max = parseFloat(maxPrice);
    if (!Number.isNaN(max)) {
      const maxBase = toBaseCents(max);
      filtered = filtered.filter((p) => p.price <= maxBase);
    }

    const sorted = [...filtered];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case "popular":
        sorted.sort((a, b) => b.soldCount - a.soldCount);
        break;
      case "offers":
        sorted.sort((a, b) => Number(b.compareAtPrice !== null) - Number(a.compareAtPrice !== null) || b.soldCount - a.soldCount);
        break;
      default:
        sorted.sort(
          (a, b) =>
            Number(b.isFeatured) - Number(a.isFeatured) ||
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
    }
    return sorted;
  }, [initialProducts, query, category, minPrice, maxPrice, sort, toBaseCents]);

  const hasFilters = Boolean(query || category || minPrice || maxPrice || sort !== "featured");

  const clearFilters = () => {
    setQuery("");
    setCategory(null);
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
  };

  const filterPanel = (
    <div className="space-y-7">
      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-primary">Categoría</h3>
        <div className="space-y-1">
          <FilterButton active={!category} onClick={() => setCategory(null)}>Todas</FilterButton>
          {initialCategories.map((c) => (
            <FilterButton key={c.id} active={category === c.slug} onClick={() => setCategory(c.slug)}>
              {c.name}
            </FilterButton>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-brand-primary">Precio ({currency})</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            inputMode="decimal"
            min="0"
            placeholder="Mín"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            aria-label="Precio mínimo"
            className="w-full rounded-lg border border-brand-surface-alt px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
          <span className="text-muted">–</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            placeholder="Máx"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            aria-label="Precio máximo"
            className="w-full rounded-lg border border-brand-surface-alt px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </div>
      </div>
      {hasFilters && (
        <button onClick={clearFilters} className="flex items-center gap-1.5 text-sm font-medium text-red-600 hover:underline">
          <X className="h-4 w-4" /> Limpiar filtros
        </button>
      )}
    </div>
  );

  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-gold-dark">Tienda</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-brand-primary sm:text-4xl">Catálogo completo</h1>
          <p className="text-sm text-muted">Explora todas nuestras piezas disponibles.</p>
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              placeholder="Buscar por nombre, categoría o etiqueta…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-xl border border-brand-surface-alt bg-white py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1 sm:flex-none">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Ordenar productos"
                className="h-full w-full appearance-none rounded-xl border border-brand-surface-alt bg-white py-3 pl-4 pr-10 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30 sm:w-56"
              >
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            </div>
            <button
              onClick={() => setFiltersOpen((v) => !v)}
              className="flex items-center gap-2 rounded-xl border border-brand-surface-alt bg-white px-4 py-3 text-sm font-medium lg:hidden"
              aria-expanded={filtersOpen}
            >
              <SlidersHorizontal className="h-4 w-4" /> Filtros
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          <aside className="hidden w-56 flex-shrink-0 lg:block">{filterPanel}</aside>

          <div className="min-w-0 flex-1">
            {filtersOpen && (
              <div className="mb-6 rounded-2xl border border-brand-surface-alt bg-white p-5 lg:hidden">
                {filterPanel}
              </div>
            )}
            <div className="mb-4 flex items-center justify-between text-sm text-muted">
              <span>{products.length} producto{products.length !== 1 ? "s" : ""}</span>
              {category && (
                <span className="rounded-full bg-brand-surface px-3 py-1 text-xs font-medium text-brand-primary">
                  {initialCategories.find((c) => c.slug === category)?.name ?? category}
                </span>
              )}
            </div>

            {products.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-surface-alt bg-white py-20 text-center">
                <Search className="mb-3 h-8 w-8 text-brand-gold" />
                <p className="font-medium text-brand-primary">No se encontraron productos</p>
                <p className="mb-4 text-sm text-muted">Prueba con otra búsqueda o quita los filtros.</p>
                <button onClick={clearFilters} className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-dark">
                  Ver todo el catálogo
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
        active ? "bg-brand-primary/10 font-semibold text-brand-primary" : "text-muted hover:bg-brand-surface-alt"
      }`}
    >
      {children}
    </button>
  );
}

import Link from "next/link";
import { ArrowRight, Star, Truck, ShieldCheck, RotateCcw, Headphones, MessageCircle, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { getStoreSettings } from "@/lib/settings";
import { ProductCard } from "@/components/store/product-card";

export const metadata = {
  title: "Inicio | FRANCY & RACIEL",
  description: "Descubre nuestra colección premium de moda y accesorios.",
};

const productInclude = {
  images: true,
  category: true,
  variants: { select: { id: true } },
} as const;

export default async function Home() {
  const now = new Date();
  const [featured, newest, offers, bestSellers, categories, coupon, settings] = await Promise.all([
    db.product.findMany({ where: { isPublished: true, isFeatured: true }, include: productInclude, take: 4, orderBy: { createdAt: "desc" } }),
    db.product.findMany({ where: { isPublished: true, isNew: true }, include: productInclude, take: 4, orderBy: { createdAt: "desc" } }),
    db.product.findMany({ where: { isPublished: true, compareAtPrice: { not: null } }, include: productInclude, take: 4, orderBy: { soldCount: "desc" } }),
    db.product.findMany({ where: { isPublished: true }, include: productInclude, take: 4, orderBy: [{ soldCount: "desc" }, { createdAt: "desc" }] }),
    db.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, take: 8, include: { _count: { select: { products: true } } } }),
    db.coupon.findFirst({ where: { isActive: true, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] }, orderBy: { createdAt: "desc" } }),
    getStoreSettings(),
  ]);

  const featuredList = featured.length ? featured : newest;

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-brand-surface-alt bg-brand-surface">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-gold/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-brand-primary/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-white/60 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-primary">
              <Sparkles className="h-3.5 w-3.5 text-brand-gold-dark" /> Nueva colección
            </span>
            <h1 className="mt-6 font-serif text-4xl font-bold leading-[1.08] text-brand-primary sm:text-6xl lg:text-7xl">
              Elegancia que<br />
              <span className="italic text-brand-gold-dark">define</span> tu estilo
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              {settings.storeDescription} Piezas seleccionadas con esmero, materiales de primera
              y atención personalizada en cada compra.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-8 py-4 font-semibold text-white transition-colors hover:bg-brand-primary-dark"
              >
                Ver colección <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-primary/25 bg-white/70 px-8 py-4 font-semibold text-brand-primary transition-colors hover:bg-white"
              >
                <MessageCircle className="h-4 w-4" /> Contáctanos
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
              <span className="flex items-center gap-1.5"><Truck className="h-4 w-4 text-brand-gold-dark" /> Envío rápido</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-brand-gold-dark" /> Compra protegida</span>
              <span className="flex items-center gap-1.5"><Star className="h-4 w-4 text-brand-gold-dark" /> Calidad premium</span>
            </div>
          </div>

          <div className="relative mx-auto hidden w-full max-w-md sm:block">
            <div className="relative overflow-hidden rounded-t-[11rem] rounded-b-3xl border border-brand-gold/30 bg-gradient-to-br from-brand-primary to-brand-primary-dark p-8 pb-10 shadow-2xl">
              <div className="absolute inset-3 rounded-t-[9.5rem] rounded-b-2xl border border-brand-gold/25" />
              <div className="relative flex flex-col items-center py-10 text-center text-white">
                <div className="flex h-24 w-24 items-center justify-center rounded-full border border-brand-gold/50 bg-white/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/brand-mark.svg" alt="" className="h-14 w-14 rounded-xl" />
                </div>
                <p className="mt-8 font-serif text-3xl font-semibold tracking-tight">{settings.storeName}</p>
                <p className="mt-2 text-[10px] uppercase tracking-[0.32em] text-brand-gold">Boutique premium</p>
                <div className="mt-8 h-px w-24 bg-brand-gold/50" />
                <p className="mt-6 max-w-[16rem] font-serif text-lg italic leading-relaxed text-white/80">
                  “{settings.storeTagline}”
                </p>
              </div>
            </div>
            <div className="absolute -left-14 top-20 max-w-[15rem] rounded-xl border border-brand-surface-alt bg-white px-4 py-3 shadow-lg">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Envío</p>
              <p className="text-sm font-bold leading-snug text-brand-primary">{settings.shippingInfo}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="border-b border-brand-surface-alt bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4">
          <Benefit icon={<Truck className="h-5 w-5" />} title="Envío rápido" text="3-5 días hábiles" />
          <Benefit icon={<ShieldCheck className="h-5 w-5" />} title="Pago seguro" text="Múltiples métodos" />
          <Benefit icon={<RotateCcw className="h-5 w-5" />} title="Devoluciones" text="7 días naturales" />
          <Benefit icon={<Headphones className="h-5 w-5" />} title="Atención personal" text="WhatsApp directo" />
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <SectionHeader eyebrow="Explora" title="Categorías" text="Encuentra tu estilo por departamento" href="/products" />
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {categories.map((category, index) => (
                <Link
                  key={category.id}
                  href={`/products?category=${category.slug}`}
                  className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl border border-brand-surface-alt bg-brand-surface p-5 transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className={`absolute inset-0 opacity-80 ${categoryTint(index)}`} />
                  <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full border border-white/20 bg-white/10" />
                  <div className="relative">
                    <p className="font-serif text-xl font-bold text-white drop-shadow-sm">{category.name}</p>
                    <p className="text-[11px] uppercase tracking-wider text-white/70">
                      {category._count.products} producto{category._count.products !== 1 ? "s" : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured */}
      <ProductSection
        eyebrow="Selección"
        title="Destacados"
        text="Nuestra selección favorita de la temporada"
        products={featuredList}
        showEmpty
      />

      {/* Promo */}
      {coupon && (
        <section className="px-4 py-4 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-gradient-to-r from-brand-primary to-brand-primary-dark px-8 py-10 text-white md:flex-row">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-gold">Oferta especial</p>
              <h2 className="mt-2 font-serif text-3xl font-bold md:text-4xl">{coupon.description || "Un detalle para ti"}</h2>
              <p className="mt-2 text-white/70">Usa el código en tu compra y recibe el descuento.</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="rounded-xl border border-dashed border-brand-gold/60 bg-white/10 px-6 py-3 font-mono text-lg font-bold tracking-[0.2em] text-brand-gold">
                {coupon.code}
              </span>
              <Link href="/products" className="rounded-xl bg-brand-gold px-6 py-3 text-sm font-bold text-brand-primary-dark hover:bg-white">
                Comprar
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* New arrivals */}
      <ProductSection
        eyebrow="Recién llegado"
        title="Novedades"
        text="Lo más reciente en nuestro catálogo"
        products={newest}
        alt
      />

      {/* Best sellers */}
      <ProductSection
        eyebrow="Favoritos"
        title="Más vendidos"
        text="Los productos que más enamoran a nuestros clientes"
        products={bestSellers}
      />

      {/* Offers */}
      <ProductSection
        eyebrow="Por tiempo limitado"
        title="Ofertas especiales"
        text="Precios especiales mientras dure el stock"
        products={offers}
        alt
      />

      {/* Contact CTA */}
      <section className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-7xl rounded-3xl border border-brand-surface-alt bg-white p-8 md:p-12">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-gold-dark">Estamos para ayudarte</p>
              <h2 className="mt-3 font-serif text-3xl font-bold text-brand-primary md:text-4xl">¿Tienes alguna duda?</h2>
              <p className="mt-3 text-muted">
                Escríbenos por WhatsApp o envíanos un mensaje. Te respondemos lo antes posible.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {settings.whatsappNumber && (
                  <a
                    href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white hover:bg-green-700"
                  >
                    <MessageCircle className="h-4 w-4" /> WhatsApp
                  </a>
                )}
                <Link href="/contact" className="inline-flex items-center gap-2 rounded-xl border border-brand-primary/20 px-6 py-3 text-sm font-semibold text-brand-primary hover:bg-brand-surface">
                  Formulario de contacto
                </Link>
              </div>
            </div>
            <dl className="grid gap-5 text-sm sm:grid-cols-2">
              <ContactItem label="Teléfono" value={settings.storePhone} />
              <ContactItem label="Correo" value={settings.contactEmail} />
              <ContactItem label="Dirección" value={settings.storeAddress} />
              <ContactItem label="Horario" value={settings.businessHours} />
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}

function Benefit({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-brand-surface text-brand-primary">{icon}</div>
      <div>
        <p className="text-sm font-semibold text-brand-primary">{title}</p>
        <p className="text-xs text-muted">{text}</p>
      </div>
    </div>
  );
}

function SectionHeader({ eyebrow, title, text, href }: { eyebrow: string; title: string; text: string; href: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-gold-dark">{eyebrow}</p>
        <h2 className="mt-1 font-serif text-3xl font-bold text-brand-primary">{title}</h2>
        <p className="text-sm text-muted">{text}</p>
      </div>
      <Link href={href} className="hidden items-center gap-1 text-sm font-medium text-brand-primary hover:underline sm:flex">
        Ver todo <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

function ProductSection({
  eyebrow,
  title,
  text,
  products,
  alt = false,
  showEmpty = false,
}: {
  eyebrow: string;
  title: string;
  text: string;
  products: Parameters<typeof ProductCard>[0]["product"][];
  alt?: boolean;
  showEmpty?: boolean;
}) {
  if (products.length === 0 && !showEmpty) return null;
  return (
    <section className={`px-4 py-16 sm:px-6 ${alt ? "border-y border-brand-surface-alt bg-brand-surface-alt/50" : ""}`}>
      <div className="mx-auto max-w-7xl">
        <SectionHeader eyebrow={eyebrow} title={title} text={text} href="/products" />
        {products.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-brand-surface-alt bg-white p-10 text-center text-sm text-muted">
            Aún no hay productos en esta sección. El administrador puede publicarlos desde el panel.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ContactItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-0.5 text-foreground">{value}</dd>
    </div>
  );
}

function categoryTint(index: number): string {
  const tints = [
    "bg-gradient-to-br from-[#72243A] to-[#4A182B]",
    "bg-gradient-to-br from-[#B8863D] to-[#8a5f24]",
    "bg-gradient-to-br from-[#6B5B63] to-[#3f3238]",
    "bg-gradient-to-br from-[#A45A6E] to-[#72243A]",
  ];
  return tints[index % tints.length];
}

export const dynamic = "force-dynamic";

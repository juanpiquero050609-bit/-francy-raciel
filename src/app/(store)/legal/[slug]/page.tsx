import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/settings";

const PAGES = {
  terms: { title: "Términos y condiciones", setting: "legalTerms" },
  privacy: { title: "Política de privacidad", setting: "legalPrivacy" },
  shipping: { title: "Envíos y devoluciones", setting: "legalShipping" },
} as const;

type Slug = keyof typeof PAGES;
type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const page = PAGES[slug as Slug];
  return { title: page?.title ?? "Información legal" };
}

export default async function LegalPage({ params }: { params: Params }) {
  const { slug } = await params;
  const page = PAGES[slug as Slug];
  if (!page) notFound();
  const settings = await getStoreSettings();
  const content = settings[page.setting] || "";

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-gold-dark">Información legal</p>
      <h1 className="mt-2 font-serif text-4xl font-bold text-brand-primary">{page.title}</h1>
      <p className="mt-2 text-sm text-muted">Última actualización: contenido gestionado por la tienda.</p>
      <div className="mt-8 whitespace-pre-line rounded-2xl border border-brand-surface-alt bg-white p-6 text-sm leading-relaxed text-foreground/90 sm:p-8">
        {content || "Contenido no configurado."}
      </div>
      <div className="mt-6 rounded-xl bg-brand-surface p-4 text-sm text-muted">
        ¿Dudas? Escríbenos a{" "}
        <a href={`mailto:${settings.contactEmail}`} className="font-medium text-brand-primary hover:underline">
          {settings.contactEmail}
        </a>{" "}
        o visítanos en {settings.storeAddress}.
      </div>
    </div>
  );
}

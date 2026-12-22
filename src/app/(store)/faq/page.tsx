import Link from "next/link";
import { db } from "@/lib/db";
import { getStoreSettings } from "@/lib/settings";
import { ChevronDown, MessageCircle } from "lucide-react";

export const metadata = {
  title: "Preguntas frecuentes",
  description: "Respuestas a las dudas más comunes de nuestros clientes.",
};

export default async function FAQPage() {
  const [faqs, settings] = await Promise.all([
    db.fAQ.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    getStoreSettings(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mb-10 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-gold-dark">Ayuda</p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-brand-primary">Preguntas frecuentes</h1>
        <p className="mt-2 text-muted">Todo lo que necesitas saber antes de comprar.</p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq) => (
          <details key={faq.id} className="group rounded-xl border border-brand-surface-alt bg-white">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 font-medium text-brand-primary [&::-webkit-details-marker]:hidden">
              {faq.question}
              <ChevronDown className="h-4 w-4 flex-shrink-0 text-brand-gold-dark transition-transform group-open:rotate-180" />
            </summary>
            <div className="border-t border-brand-surface-alt/60 px-6 pb-5 pt-3 text-sm leading-relaxed text-muted">
              {faq.answer}
            </div>
          </details>
        ))}
        {faqs.length === 0 && (
          <div className="py-20 text-center text-muted">
            <p>No hay preguntas frecuentes configuradas aún.</p>
          </div>
        )}
      </div>

      <div className="mt-14 rounded-2xl border border-brand-surface-alt bg-brand-surface p-8 text-center">
        <p className="text-muted">¿No encontraste lo que buscas?</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className="rounded-xl bg-brand-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-primary-dark">
            Contáctanos
          </Link>
          {settings.whatsappNumber && (
            <a
              href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-green-600 px-6 py-2.5 text-sm font-semibold text-green-700 hover:bg-green-50"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { Mail, Phone, MapPin, Music2, MessageCircle, Clock } from "lucide-react";
import { InstagramIcon, FacebookIcon } from "@/components/store/social-icons";
import { formatRateSummary, getCurrencyRates } from "@/lib/currency";

interface FooterProps {
  settings: Record<string, string>;
  categories: { name: string; slug: string }[];
}

export function Footer({ settings, categories }: FooterProps) {
  const rates = getCurrencyRates(settings);
  const rateSummary = formatRateSummary(rates, settings.locale || "es-MX");
  const socials = [
    { href: settings.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: settings.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: settings.tiktok, label: "TikTok", Icon: Music2 },
  ].filter((s) => s.href);

  return (
    <footer className="mt-auto bg-brand-primary text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-10 grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={settings.logoUrl || "/brand-mark.svg"} alt="" className="h-10 w-10" />
              <span className="font-serif text-lg font-semibold tracking-tight">
                {settings.storeName}
              </span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-white/65">{settings.storeDescription}</p>
            <div className="mt-5 flex gap-3">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="rounded-full border border-white/15 p-2 text-white/70 transition-colors hover:border-brand-gold hover:text-brand-gold"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold">Tienda</h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link href="/products" className="hover:text-white">Todo el catálogo</Link></li>
              {categories.filter((c) => c.slug !== "ofertas").slice(0, 5).map((c) => (
                <li key={c.slug}><Link href={`/products?category=${c.slug}`} className="hover:text-white">{c.name}</Link></li>
              ))}
              <li><Link href="/products?sort=offers" className="hover:text-white">Ofertas</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold">Ayuda</h3>
            <ul className="space-y-2.5 text-sm text-white/70">
              <li><Link href="/contact" className="hover:text-white">Contacto</Link></li>
              <li><Link href="/faq" className="hover:text-white">Preguntas frecuentes</Link></li>
              <li><Link href="/account/orders" className="hover:text-white">Mis pedidos</Link></li>
              <li><Link href="/legal/shipping" className="hover:text-white">Envíos y devoluciones</Link></li>
              <li><Link href="/legal/terms" className="hover:text-white">Términos y condiciones</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-white">Política de privacidad</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold">Contacto</h3>
            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-2.5"><Phone className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-gold" /><span>{settings.storePhone}</span></li>
              <li className="flex items-start gap-2.5"><Mail className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-gold" /><a href={`mailto:${settings.contactEmail}`} className="hover:text-white">{settings.contactEmail}</a></li>
              <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-gold" /><span>{settings.storeAddress}</span></li>
              <li className="flex items-start gap-2.5"><Clock className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-gold" /><span>{settings.businessHours}</span></li>
            </ul>
            {settings.whatsappNumber && (
              <a
                href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-green-600 px-4 py-2 text-xs font-semibold text-white hover:bg-green-700"
              >
                <MessageCircle className="h-4 w-4" /> Escríbenos por WhatsApp
              </a>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/45 md:flex-row">
          <span>© {new Date().getFullYear()} {settings.storeName}. Todos los derechos reservados.</span>
          <span className="text-center text-white/55">Precios en USD, CUP y EUR · {rateSummary}</span>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/legal/terms" className="hover:text-white">Términos</Link>
            <Link href="/legal/privacy" className="hover:text-white">Privacidad</Link>
            <Link href="/legal/shipping" className="hover:text-white">Envíos</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

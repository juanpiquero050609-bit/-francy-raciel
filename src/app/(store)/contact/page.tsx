import { getStoreSettings } from "@/lib/settings";
import { MessageCircle, Mail, Phone, MapPin, Clock, Music2 } from "lucide-react";
import { InstagramIcon, FacebookIcon } from "@/components/store/social-icons";
import { ContactForm } from "./contact-form";

export const metadata = {
  title: "Contacto",
  description: "Escríbenos por WhatsApp, correo o mediante el formulario de contacto.",
};

export default async function ContactPage() {
  const s = await getStoreSettings();
  const whatsapp = s.whatsappNumber.replace(/\D/g, "");

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-10 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-gold-dark">Estamos para ayudarte</p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-brand-primary">Contáctanos</h1>
        <p className="mt-2 text-muted">Resolvemos tus dudas sobre productos, pedidos, envíos y devoluciones.</p>
      </div>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="space-y-8">
          <div>
            <h2 className="mb-2 font-serif text-2xl font-bold text-brand-primary">Información comercial</h2>
            <p className="text-sm leading-relaxed text-muted">{s.storeDescription}</p>
          </div>

          <div className="space-y-4 text-sm">
            <Info icon={<Phone className="h-4 w-4" />} label="Teléfono" value={s.storePhone} />
            <Info icon={<Mail className="h-4 w-4" />} label="Correo electrónico" value={s.contactEmail} href={`mailto:${s.contactEmail}`} />
            <Info icon={<MapPin className="h-4 w-4" />} label="Dirección" value={s.storeAddress} />
            <Info icon={<Clock className="h-4 w-4" />} label="Horario" value={s.businessHours} />
          </div>

          <div>
            <h3 className="mb-3 font-bold text-brand-primary">Escríbenos por WhatsApp</h3>
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-green-700"
            >
              <MessageCircle className="h-5 w-5" /> WhatsApp
            </a>
          </div>

          <div>
            <h3 className="mb-3 font-bold text-brand-primary">Redes sociales</h3>
            <div className="flex gap-3">
              {s.instagram && <Social href={s.instagram} label="Instagram" icon={<InstagramIcon className="h-4 w-4" />} />}
              {s.facebook && <Social href={s.facebook} label="Facebook" icon={<FacebookIcon className="h-4 w-4" />} />}
              {s.tiktok && <Social href={s.tiktok} label="TikTok" icon={<Music2 className="h-4 w-4" />} />}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-surface-alt bg-white p-6 shadow-sm">
          <h2 className="mb-1 font-serif text-2xl font-bold text-brand-primary">Formulario de contacto</h2>
          <p className="mb-5 text-sm text-muted">Los mensajes llegan al panel de administración de la tienda.</p>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}

function Info({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href?: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-brand-surface text-brand-primary">{icon}</div>
      <div>
        <p className="text-[11px] uppercase tracking-wider text-muted">{label}</p>
        {href ? <a href={href} className="text-foreground hover:text-brand-primary">{value}</a> : <p className="text-foreground">{value}</p>}
      </div>
    </div>
  );
}

function Social({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-surface-alt text-brand-primary transition-colors hover:border-brand-primary hover:bg-brand-primary hover:text-white"
    >
      {icon}
    </a>
  );
}

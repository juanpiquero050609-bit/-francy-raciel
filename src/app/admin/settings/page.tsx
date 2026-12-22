import { db } from "@/lib/db";
import { getStoreSettings, SETTING_DEFINITIONS, SETTING_GROUPS } from "@/lib/settings";
import { SettingsEditor } from "@/components/admin/settings-editor";
import { PaymentMethodsEditor } from "@/components/admin/payment-methods-editor";
import { FaqManager } from "@/components/admin/faq-manager";
import { LogoUploader } from "@/components/admin/logo-uploader";

export const metadata = { title: "Configuración" };

export default async function AdminSettings() {
  const [settings, paymentMethods, faqs] = await Promise.all([
    getStoreSettings(),
    db.paymentMethod.findMany({ orderBy: { sortOrder: "asc" } }),
    db.fAQ.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-brand-primary">Configuración</h1>
        <p className="text-sm text-gray-500">Identidad, contacto, envíos, pagos y contenido legal de la tienda.</p>
      </div>

      <SettingsEditor
        settings={settings}
        definitions={SETTING_DEFINITIONS.map(({ key, label, help, group, type }) => ({ key, label, help, group, type }))}
        groups={SETTING_GROUPS}
      />

      <LogoUploader logoUrl={settings.logoUrl} />

      <PaymentMethodsEditor
        methods={paymentMethods.map((m) => ({
          id: m.id,
          type: m.type,
          name: m.name,
          description: m.description,
          instructions: m.instructions,
          isActive: m.isActive,
          sortOrder: m.sortOrder,
        }))}
      />

      <FaqManager
        faqs={faqs.map((f) => ({
          id: f.id,
          question: f.question,
          answer: f.answer,
          isActive: f.isActive,
          sortOrder: f.sortOrder,
        }))}
      />

      <section className="rounded-2xl border border-gray-200 bg-white p-5 text-sm text-gray-500">
        <h2 className="mb-2 font-bold text-brand-primary">Integraciones y pagos</h2>
        <p>
          Los pagos digitales requieren un proveedor externo (Stripe, PayPal, Mercado Pago…). Este proyecto no simula
          pagos reales: el método digital permanece bloqueado en el checkout hasta integrar y verificar un proveedor.
        </p>
        <p className="mt-2">
          Las imágenes se guardan en <code className="rounded bg-gray-100 px-1">public/uploads</code> en desarrollo y en
          Cloudinary si defines las variables de entorno correspondientes.
        </p>
      </section>
    </div>
  );
}

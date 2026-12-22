import { db } from "@/lib/db";
import { isSupportedCurrency } from "@/lib/currency";

export type SettingType = "text" | "textarea" | "url" | "email" | "tel" | "number";
export type SettingGroup = "store" | "contact" | "social" | "shipping" | "currencies" | "legal";

export interface SettingDefinition {
  key: string;
  label: string;
  help?: string;
  group: SettingGroup;
  type: SettingType;
  defaultValue: string;
}

/**
 * Single source of truth for editable store settings.
 * Values live in the StoreSetting key/value table; missing rows fall back to these defaults.
 */
export const SETTING_DEFINITIONS: SettingDefinition[] = [
  { key: "storeName", label: "Nombre comercial", group: "store", type: "text", defaultValue: "FRANCY & RACIEL" },
  { key: "logoUrl", label: "Logotipo (URL o ruta)", help: "Vacío usa la marca vectorial incluida", group: "store", type: "text", defaultValue: "" },
  { key: "storeTagline", label: "Eslogan", group: "store", type: "text", defaultValue: "Elegancia que define tu estilo" },
  { key: "storeDescription", label: "Descripción de la tienda", group: "store", type: "textarea", defaultValue: "Boutique premium de moda y accesorios con entrega rápida." },
  { key: "currency", label: "Moneda base de los precios", help: "Los precios de productos, envíos y cupones se guardan en esta moneda (USD, CUP o EUR). La tienda los convierte a la moneda que elija el cliente. Si la cambias, los precios existentes NO se convierten automáticamente.", group: "currencies", type: "text", defaultValue: "USD" },
  { key: "locale", label: "Región de formato", help: "Ej.: es-MX, es-ES, es-CU", group: "currencies", type: "text", defaultValue: "es-MX" },
  { key: "rateUSDCUP", label: "Tasa USD → CUP (CUP por 1 USD)", help: "Cuántos pesos cubanos equivale a 1 dólar. Por defecto 970.", group: "currencies", type: "number", defaultValue: "970" },
  { key: "rateEURCUP", label: "Tasa EUR → CUP (CUP por 1 EUR)", help: "Cuántos pesos cubanos equivale a 1 euro. Por defecto 1010.", group: "currencies", type: "number", defaultValue: "1010" },
  { key: "storePhone", label: "Teléfono", group: "contact", type: "tel", defaultValue: "+52 55 5123 4567" },
  { key: "whatsappNumber", label: "WhatsApp (solo dígitos, con código de país)", group: "contact", type: "tel", defaultValue: "5215551234567" },
  { key: "contactEmail", label: "Correo de contacto", group: "contact", type: "email", defaultValue: "contacto@francyraciel.com" },
  { key: "storeAddress", label: "Dirección", group: "contact", type: "text", defaultValue: "Av. Insurgentes 123, Col. Centro, 06000 Ciudad de México, CDMX" },
  { key: "businessHours", label: "Horario de atención", group: "contact", type: "text", defaultValue: "Lunes a viernes: 9:00 - 19:00" },
  { key: "instagram", label: "Instagram", group: "social", type: "url", defaultValue: "https://instagram.com/francyraciel" },
  { key: "facebook", label: "Facebook", group: "social", type: "url", defaultValue: "https://facebook.com/francyraciel" },
  { key: "tiktok", label: "TikTok", group: "social", type: "url", defaultValue: "https://tiktok.com/@francyraciel" },
  { key: "shippingInfo", label: "Información de entrega", group: "shipping", type: "textarea", defaultValue: "Envíos a todo México. Entrega en 3-5 días hábiles." },
  { key: "shippingCost", label: "Costo de envío (centavos)", help: "Ej.: 15000 = $150.00", group: "shipping", type: "number", defaultValue: "0" },
  { key: "freeShippingThreshold", label: "Envío gratis a partir de (centavos)", help: "0 desactiva el envío gratis por umbral", group: "shipping", type: "number", defaultValue: "0" },
  { key: "taxRate", label: "Impuesto (%)", help: "Se aplica sobre el subtotal después del descuento", group: "currencies", type: "number", defaultValue: "0" },
  {
    key: "legalTerms",
    label: "Términos y condiciones",
    group: "legal",
    type: "textarea",
    defaultValue:
      "TÉRMINOS Y CONDICIONES\n\nEste documento es una plantilla editable desde el panel de administración. Revísalo con asesoría legal antes de publicar tu tienda.\n\n1. Uso de la tienda\nAl realizar un pedido confirmas que la información proporcionada es veraz y que eres mayor de edad.\n\n2. Precios y disponibilidad\nLos precios se muestran en la moneda configurada e incluyen los impuestos que correspondan según la configuración. Los pedidos están sujetos a disponibilidad de stock, que se valida al confirmar la compra.\n\n3. Pedidos y pagos\nEl pedido queda en estado pendiente hasta que la tienda confirma el pago o la entrega según el método elegido.\n\n4. Propiedad intelectual\nLa marca, el logotipo y los contenidos de esta tienda pertenecen a sus titulares.\n\n5. Contacto\nPara cualquier reclamación usa los datos de contacto publicados en la tienda.",
  },
  {
    key: "legalPrivacy",
    label: "Política de privacidad",
    group: "legal",
    type: "textarea",
    defaultValue:
      "POLÍTICA DE PRIVACIDAD\n\nEste documento es una plantilla editable desde el panel de administración.\n\n1. Datos que recopilamos\nNombre, correo, teléfono y dirección de entrega cuando creas una cuenta o realizas un pedido. También guardamos los mensajes que envías mediante el formulario de contacto.\n\n2. Finalidad\nGestionar tu cuenta, procesar pedidos, coordinar entregas y responder consultas.\n\n3. Contraseñas\nSe almacenan cifradas mediante hash seguro; nunca en texto plano.\n\n4. Conservación y derechos\nPuedes solicitar acceso, rectificación o eliminación de tus datos escribiendo al correo de contacto de la tienda.\n\n5. Pagos\nNo almacenamos datos de tarjetas. Los pagos digitales se procesarían mediante un proveedor externo debidamente identificado.",
  },
  {
    key: "legalShipping",
    label: "Política de envíos y devoluciones",
    group: "legal",
    type: "textarea",
    defaultValue:
      "ENVÍOS Y DEVOLUCIONES\n\nEste documento es una plantilla editable desde el panel de administración.\n\n1. Envíos\nLos pedidos se entregan en la dirección indicada en el checkout. Los plazos y costos se muestran durante la compra y pueden variar según la ubicación.\n\n2. Seguimiento\nPuedes consultar el estado de tu pedido desde tu cuenta, en la sección Mis pedidos.\n\n3. Devoluciones\nPara solicitar un cambio o devolución contacta a la tienda dentro del plazo indicado en la información de entrega, conservando el producto en su empaque original.\n\n4. Productos dañados\nSi tu pedido llega dañado, envíanos fotografías y el número de pedido para gestionarlo.",
  },
];

export const SETTING_GROUPS: { id: SettingGroup; label: string; description: string }[] = [
  { id: "store", label: "Identidad de la tienda", description: "Nombre, eslogan y descripción comercial." },
  { id: "contact", label: "Contacto y ubicación", description: "Datos visibles en la tienda y el pie de página." },
  { id: "social", label: "Redes sociales", description: "Enlaces que aparecen en el pie de página." },
  { id: "shipping", label: "Envíos", description: "Costos e información de entrega." },
  { id: "currencies", label: "Monedas y tasas", description: "Moneda base, tasas de cambio USD/CUP/EUR e impuestos. Los clientes pueden ver los precios en USD, CUP o EUR." },
  { id: "legal", label: "Contenido legal", description: "Términos, privacidad y política de envíos." },
];

const defaultMap = Object.fromEntries(SETTING_DEFINITIONS.map((s) => [s.key, s.defaultValue]));

export async function getStoreSettings(): Promise<Record<string, string>> {
  const rows = await db.storeSetting.findMany();
  const fromDb = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return { ...defaultMap, ...fromDb };
}

export async function getSetting(key: string): Promise<string> {
  const settings = await getStoreSettings();
  return settings[key] ?? "";
}

export function getSettingDefinition(key: string): SettingDefinition | undefined {
  return SETTING_DEFINITIONS.find((s) => s.key === key);
}

export function isKnownSetting(key: string): boolean {
  return key in defaultMap;
}

/** Server-side validation for settings whose format matters to the store. */
export function validateSettingValue(key: string, value: string): string | null {
  switch (key) {
    case "currency":
      return isSupportedCurrency(value.trim())
        ? null
        : "La moneda base debe ser USD, CUP o EUR.";
    case "rateUSDCUP":
    case "rateEURCUP": {
      const n = Number(value.replace(",", "."));
      return Number.isFinite(n) && n > 0 && n <= 1_000_000
        ? null
        : "La tasa de cambio debe ser un número mayor que 0.";
    }
    case "taxRate": {
      const n = Number(value);
      return Number.isFinite(n) && n >= 0 && n <= 100
        ? null
        : "El impuesto debe estar entre 0 y 100.";
    }
    case "shippingCost":
    case "freeShippingThreshold": {
      const n = Number(value);
      return Number.isFinite(n) && n >= 0
        ? null
        : "El valor debe ser un número positivo (en centavos de la moneda base).";
    }
    default:
      return null;
  }
}

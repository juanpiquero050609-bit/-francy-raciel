import { z } from "zod";

const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());

const optionalString = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  z.string().trim().optional(),
);

const optionalNumber = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
  z.number().nonnegative().optional(),
);

export const ORDER_STATUSES = [
  "PENDIENTE",
  "CONFIRMADO",
  "PREPARANDO",
  "ENVIADO",
  "ENTREGADO",
  "CANCELADO",
] as const;

export const PAYMENT_STATUSES = ["PENDIENTE", "COMPLETADO", "RECHAZADO", "REEMBOLSADO"] as const;

export const PAYMENT_TYPES = ["EFECTIVO", "TRANSFERENCIA", "DIGITAL", "CONTRA_ENTREGA"] as const;

// ---------- Auth ----------
export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres").max(80),
    lastName: optionalString,
    email: z.string().trim().toLowerCase().email("Correo electrónico inválido"),
    phone: optionalString,
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .max(100, "La contraseña es demasiado larga"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Correo electrónico inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Correo electrónico inválido"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(20),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(100),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Contraseña actual requerida"),
    newPassword: z.string().min(8, "La nueva contraseña debe tener al menos 8 caracteres").max(100),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Nombre requerido").max(80),
  lastName: optionalString,
  phone: optionalString,
  address: optionalString,
  city: optionalString,
  postalCode: optionalString,
});

export const addressSchema = z.object({
  phone: optionalString,
  address: z.string().trim().min(5, "Dirección requerida").max(250),
  city: z.string().trim().min(2, "Ciudad requerida").max(100),
  postalCode: z.string().trim().min(2, "Código postal requerido").max(20),
});

// ---------- Checkout ----------
export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Nombre requerido").max(120),
  email: z.string().trim().toLowerCase().email("Correo inválido"),
  phone: z.string().trim().min(6, "Teléfono requerido").max(30),
  shippingAddress: z.string().trim().min(5, "Dirección requerida").max(250),
  shippingCity: z.string().trim().min(2, "Ciudad requerida").max(100),
  shippingPostalCode: z.string().trim().min(2, "Código postal requerido").max(20),
  paymentMethod: z.string().trim().min(1, "Método de pago requerido"),
  couponCode: optionalString,
  notes: z.string().trim().max(600).optional(),
});

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive().max(99),
  variantIds: z.array(z.string().min(1)).max(4).optional(),
});

// ---------- Catalog / admin ----------
export const variantInputSchema = z.object({
  name: z.string().trim().min(1, "Nombre de variante requerido").max(40),
  value: z.string().trim().min(1, "Valor requerido").max(60),
  sku: optionalString,
  priceAdj: z.number().int().optional(),
  stock: z.number().int().nonnegative(),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Nombre requerido").max(140),
  slug: z
    .string()
    .trim()
    .min(2, "Slug requerido")
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa minúsculas, números y guiones"),
  description: z.string().trim().min(10, "Descripción requerida").max(5000),
  shortDescription: optionalString,
  price: z.coerce.number().positive("El precio debe ser mayor que 0"),
  compareAtPrice: optionalNumber,
  sku: optionalString,
  stock: z.coerce.number().int().nonnegative("El stock no puede ser negativo"),
  lowStockThreshold: z.coerce.number().int().nonnegative().default(5),
  categoryId: z.string().min(1, "Categoría requerida"),
  brand: optionalString,
  tags: optionalString,
  isPublished: checkbox,
  isFeatured: checkbox,
  isNew: checkbox,
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Nombre requerido").max(80),
  slug: z
    .string()
    .trim()
    .min(2, "Slug requerido")
    .max(90)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa minúsculas, números y guiones"),
  description: optionalString,
  isActive: checkbox,
  sortOrder: z.coerce.number().int().nonnegative().default(0),
});

export const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(3, "Código requerido")
      .max(30)
      .regex(/^[A-Z0-9_-]+$/, "Solo letras, números, guion y guion bajo"),
    description: optionalString,
    type: z.enum(["PERCENT", "FIXED"]),
    value: z.coerce.number().positive("Valor requerido"),
    minSubtotal: z.coerce.number().nonnegative().default(0),
    maxUses: optionalNumber,
    expiresAt: optionalString,
    isActive: checkbox,
  })
  .refine((d) => d.type !== "PERCENT" || d.value <= 100, {
    message: "El porcentaje no puede superar 100",
    path: ["value"],
  });

export const paymentMethodSchema = z.object({
  type: z.enum(PAYMENT_TYPES),
  name: z.string().trim().min(2, "Nombre requerido").max(80),
  description: optionalString,
  instructions: optionalString,
  isActive: checkbox,
  sortOrder: z.coerce.number().int().nonnegative().default(0),
});

export const storeSettingSchema = z.object({
  key: z.string().min(1),
  value: z.string().max(2000),
});

export const faqSchema = z.object({
  question: z.string().trim().min(3, "Pregunta requerida").max(200),
  answer: z.string().trim().min(3, "Respuesta requerida").max(3000),
  isActive: checkbox,
  sortOrder: z.coerce.number().int().nonnegative().default(0),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Nombre requerido").max(80),
  email: z.string().trim().toLowerCase().email("Correo inválido"),
  phone: optionalString,
  subject: optionalString,
  message: z.string().trim().min(10, "El mensaje debe tener al menos 10 caracteres").max(2000),
});

export const orderStatusSchema = z.enum(ORDER_STATUSES);
export const paymentStatusSchema = z.enum(PAYMENT_STATUSES);

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type CouponInput = z.infer<typeof couponSchema>;
export type PaymentMethodInput = z.infer<typeof paymentMethodSchema>;
export type StoreSettingInput = z.infer<typeof storeSettingSchema>;
export type FAQInput = z.infer<typeof faqSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type VariantInput = z.infer<typeof variantInputSchema>;

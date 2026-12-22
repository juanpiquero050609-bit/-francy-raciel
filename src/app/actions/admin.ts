"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  productSchema,
  categorySchema,
  paymentMethodSchema,
  faqSchema,
  orderStatusSchema,
  paymentStatusSchema,
  couponSchema,
  variantInputSchema,
} from "@/lib/validations";
import { requireAdmin, auditLog } from "@/lib/auth";
import { saveImageUpload, UploadError } from "@/lib/uploads";
import { isKnownSetting, validateSettingValue } from "@/lib/settings";

export type AdminResult = {
  ok: boolean;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  slug?: string;
};

function fail(error: string, fieldErrors?: Record<string, string[] | undefined>): AdminResult {
  return { ok: false, error, fieldErrors };
}

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "");
}

// ---------------- Products ----------------

export async function saveProductAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const id = str(formData, "id") || null;

  const parsed = productSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return fail("Revisa los campos del producto.", parsed.error.flatten().fieldErrors);
  }
  const data = parsed.data;

  const category = await db.category.findUnique({ where: { id: data.categoryId } });
  if (!category) return fail("La categoría seleccionada no existe.");

  const duplicate = await db.product.findUnique({ where: { slug: data.slug } });
  if (duplicate && duplicate.id !== id) return fail("Ya existe un producto con ese slug.");

  let variants: z.infer<typeof variantInputSchema>[] = [];
  const variantsRaw = str(formData, "variantsJson");
  if (variantsRaw) {
    try {
      const variantsParsed = z.array(variantInputSchema).max(60).safeParse(JSON.parse(variantsRaw));
      if (!variantsParsed.success) return fail("Las variantes no son válidas.");
      variants = variantsParsed.data;
    } catch {
      return fail("Las variantes no son válidas.");
    }
  }

  const keepImageIds = formData.getAll("keepImageIds").map(String);
  const imageUrls = formData.getAll("imageUrls").map(String).map((u) => u.trim()).filter(Boolean);
  if (imageUrls.some((u) => !/^(https?:\/\/|\/)/.test(u))) {
    return fail("Las URLs de imagen deben comenzar por http(s):// o /.");
  }
  const imageFiles = formData
    .getAll("imageFiles")
    .filter((f): f is File => typeof f !== "string" && f.size > 0);

  const uploaded: string[] = [];
  try {
    for (const file of imageFiles) uploaded.push(await saveImageUpload(file, "products"));
  } catch (error) {
    return fail(error instanceof UploadError ? error.message : "No se pudo subir la imagen.");
  }

  const productData = {
    name: data.name,
    slug: data.slug,
    description: data.description,
    shortDescription: data.shortDescription || null,
    price: Math.round(data.price * 100),
    compareAtPrice: data.compareAtPrice ? Math.round(data.compareAtPrice * 100) : null,
    sku: data.sku || null,
    stock: data.stock,
    lowStockThreshold: data.lowStockThreshold ?? 5,
    categoryId: data.categoryId,
    brand: data.brand || null,
    tags: data.tags || null,
    isPublished: data.isPublished,
    isFeatured: data.isFeatured,
    isNew: data.isNew,
  };

  try {
    const product = await db.$transaction(async (tx) => {
      const saved = id
        ? await tx.product.update({ where: { id }, data: productData })
        : await tx.product.create({ data: productData });

      if (id) {
        await tx.productImage.deleteMany({
          where: { productId: id, id: { notIn: keepImageIds.length ? keepImageIds : ["__none__"] } },
        });
      }

      const existingCount = await tx.productImage.count({ where: { productId: saved.id } });
      const newImages = [
        ...imageUrls.map((url) => ({ url, isPrimary: false })),
        ...uploaded.map((url) => ({ url, isPrimary: false })),
      ];
      if (existingCount === 0 && newImages.length > 0) newImages[0].isPrimary = true;
      if (newImages.length > 0) {
        await tx.productImage.createMany({
          data: newImages.map((img, index) => ({
            productId: saved.id,
            url: img.url,
            isPrimary: img.isPrimary,
            sortOrder: existingCount + index,
          })),
        });
      }

      if (id) {
        await tx.productVariant.deleteMany({ where: { productId: id } });
      }
      if (variants.length > 0) {
        await tx.productVariant.createMany({
          data: variants.map((v) => ({
            productId: saved.id,
            name: v.name,
            value: v.value,
            sku: v.sku || null,
            priceAdj: v.priceAdj ?? null,
            stock: v.stock,
          })),
        });
      }
      return saved;
    });

    await auditLog({
      userId: admin.id,
      action: id ? "PRODUCT_UPDATE" : "PRODUCT_CREATE",
      entity: "Product",
      entityId: product.id,
      details: `${id ? "Actualizó" : "Creó"} producto ${product.name}`,
    });
    revalidatePath("/admin/products");
    revalidatePath("/products");
    return { ok: true, slug: product.slug, message: "Producto guardado." };
  } catch (error) {
    console.error("saveProductAction", error);
    return fail("No se pudo guardar el producto. Revisa el SKU (debe ser único).");
  }
}

export async function deleteProductAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const product = await db.product.findUnique({ where: { id }, include: { _count: { select: { orderItems: true } } } });
  if (!product) return fail("Producto no encontrado.");
  if (product._count.orderItems > 0) {
    return fail("Este producto tiene pedidos asociados. Despublícalo en lugar de eliminarlo.");
  }
  await db.product.delete({ where: { id } });
  await auditLog({ userId: admin.id, action: "PRODUCT_DELETE", entity: "Product", entityId: id, details: `Eliminó ${product.name}` });
  revalidatePath("/admin/products");
  revalidatePath("/products");
  return { ok: true, message: "Producto eliminado." };
}

export async function removeProductImageAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const imageId = str(formData, "imageId");
  const image = await db.productImage.findUnique({ where: { id: imageId } });
  if (!image) return fail("Imagen no encontrada.");
  await db.productImage.delete({ where: { id: imageId } });
  await auditLog({ userId: admin.id, action: "PRODUCT_IMAGE_DELETE", entity: "ProductImage", entityId: imageId });
  revalidatePath("/admin/products");
  return { ok: true, message: "Imagen eliminada." };
}

// ---------------- Categories ----------------

export async function saveCategoryAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const id = str(formData, "id") || null;
  const parsed = categorySchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return fail("Revisa los datos de la categoría.", parsed.error.flatten().fieldErrors);

  const duplicate = await db.category.findUnique({ where: { slug: parsed.data.slug } });
  if (duplicate && duplicate.id !== id) return fail("Ya existe una categoría con ese slug.");

  const category = id
    ? await db.category.update({ where: { id }, data: parsed.data })
    : await db.category.create({ data: parsed.data });
  await auditLog({ userId: admin.id, action: id ? "CATEGORY_UPDATE" : "CATEGORY_CREATE", entity: "Category", entityId: category.id, details: category.name });
  revalidatePath("/admin/categories");
  revalidatePath("/");
  return { ok: true, message: "Categoría guardada." };
}

export async function deleteCategoryAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const count = await db.product.count({ where: { categoryId: id } });
  if (count > 0) return fail("La categoría tiene productos asociados. Muévelos antes de eliminarla.");
  await db.category.delete({ where: { id } });
  await auditLog({ userId: admin.id, action: "CATEGORY_DELETE", entity: "Category", entityId: id });
  revalidatePath("/admin/categories");
  return { ok: true, message: "Categoría eliminada." };
}

// ---------------- Orders ----------------

export async function updateOrderStatusAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const orderId = str(formData, "orderId");
  const parsed = orderStatusSchema.safeParse(str(formData, "status"));
  if (!parsed.success) return fail("Estado inválido.");
  const status = parsed.data;

  try {
    await db.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
      if (!order) throw new Error("NOT_FOUND");
      if (order.status === status) return;

      if (status === "CANCELADO" && order.status !== "CANCELADO") {
        for (const item of order.items) {
          if (item.variantId) {
            for (const variantId of item.variantId.split(",").filter(Boolean)) {
              await tx.productVariant.update({ where: { id: variantId }, data: { stock: { increment: item.quantity } } }).catch(() => null);
            }
          } else {
            await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } }).catch(() => null);
          }
          await tx.product.update({ where: { id: item.productId }, data: { soldCount: { decrement: item.quantity } } }).catch(() => null);
        }
      } else if (order.status === "CANCELADO" && status !== "CANCELADO") {
        for (const item of order.items) {
          if (item.variantId) {
            for (const variantId of item.variantId.split(",").filter(Boolean)) {
              const res = await tx.productVariant.updateMany({
                where: { id: variantId, stock: { gte: item.quantity } },
                data: { stock: { decrement: item.quantity } },
              });
              if (res.count !== 1) throw new Error("STOCK");
            }
          } else {
            const res = await tx.product.updateMany({
              where: { id: item.productId, stock: { gte: item.quantity } },
              data: { stock: { decrement: item.quantity } },
            });
            if (res.count !== 1) throw new Error("STOCK");
          }
          await tx.product.update({ where: { id: item.productId }, data: { soldCount: { increment: item.quantity } } });
        }
      }

      await tx.order.update({ where: { id: orderId }, data: { status } });
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message === "STOCK") return fail("No hay stock suficiente para reactivar este pedido.");
    if (message === "NOT_FOUND") return fail("Pedido no encontrado.");
    console.error("updateOrderStatusAction", error);
    return fail("No se pudo actualizar el pedido.");
  }

  await auditLog({ userId: admin.id, action: "ORDER_STATUS_UPDATE", entity: "Order", entityId: orderId, details: `Estado → ${status}` });
  revalidatePath("/admin/orders");
  return { ok: true, message: "Estado actualizado." };
}

export async function updatePaymentStatusAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const orderId = str(formData, "orderId");
  const parsed = paymentStatusSchema.safeParse(str(formData, "paymentStatus"));
  if (!parsed.success) return fail("Estado de pago inválido.");
  await db.order.update({ where: { id: orderId }, data: { paymentStatus: parsed.data } });
  await auditLog({ userId: admin.id, action: "ORDER_PAYMENT_UPDATE", entity: "Order", entityId: orderId, details: `Pago → ${parsed.data}` });
  revalidatePath("/admin/orders");
  return { ok: true, message: "Estado de pago actualizado." };
}

export async function updateOrderNotesAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const orderId = str(formData, "orderId");
  const adminNotes = str(formData, "adminNotes").slice(0, 1000);
  await db.order.update({ where: { id: orderId }, data: { adminNotes } });
  await auditLog({ userId: admin.id, action: "ORDER_NOTES_UPDATE", entity: "Order", entityId: orderId });
  return { ok: true, message: "Notas guardadas." };
}

// ---------------- Settings ----------------

export async function saveSettingAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const key = str(formData, "key");
  const value = str(formData, "value");
  if (!isKnownSetting(key)) return fail("Configuración desconocida.");
  if (value.length > 5000) return fail("El valor es demasiado largo.");
  await db.storeSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  await auditLog({ userId: admin.id, action: "SETTING_UPDATE", entity: "StoreSetting", details: key });
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return { ok: true, message: "Configuración guardada." };
}

export async function updatePaymentMethodAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  const parsed = paymentMethodSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return fail("Revisa los datos del método de pago.", parsed.error.flatten().fieldErrors);
  const method = await db.paymentMethod.update({
    where: { id },
    data: {
      name: parsed.data.name,
      description: parsed.data.description || null,
      instructions: parsed.data.instructions || null,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
    },
  });
  await auditLog({ userId: admin.id, action: "PAYMENT_METHOD_UPDATE", entity: "PaymentMethod", entityId: method.id, details: method.name });
  revalidatePath("/admin/settings");
  revalidatePath("/checkout");
  return { ok: true, message: "Método de pago actualizado." };
}

// ---------------- Coupons ----------------

export async function saveCouponAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const id = str(formData, "id") || null;
  const parsed = couponSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return fail("Revisa los datos del cupón.", parsed.error.flatten().fieldErrors);
  const d = parsed.data;

  const duplicate = await db.coupon.findUnique({ where: { code: d.code } });
  if (duplicate && duplicate.id !== id) return fail("Ya existe un cupón con ese código.");

  const data = {
    code: d.code,
    description: d.description || null,
    type: d.type,
    value: d.type === "PERCENT" ? Math.round(d.value) : Math.round(d.value * 100),
    minSubtotal: Math.round(d.minSubtotal * 100),
    maxUses: d.maxUses ? Math.round(d.maxUses) : null,
    expiresAt: d.expiresAt ? new Date(`${d.expiresAt}T23:59:59`) : null,
    isActive: d.isActive,
  };

  const coupon = id ? await db.coupon.update({ where: { id }, data }) : await db.coupon.create({ data });
  await auditLog({ userId: admin.id, action: id ? "COUPON_UPDATE" : "COUPON_CREATE", entity: "Coupon", entityId: coupon.id, details: coupon.code });
  revalidatePath("/admin/coupons");
  revalidatePath("/");
  return { ok: true, message: "Cupón guardado." };
}

export async function deleteCouponAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  await db.coupon.delete({ where: { id } });
  await auditLog({ userId: admin.id, action: "COUPON_DELETE", entity: "Coupon", entityId: id });
  revalidatePath("/admin/coupons");
  return { ok: true, message: "Cupón eliminado." };
}

// ---------------- FAQs ----------------

export async function saveFaqAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const id = str(formData, "id") || null;
  const parsed = faqSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return fail("Revisa la pregunta y la respuesta.", parsed.error.flatten().fieldErrors);
  const faq = id ? await db.fAQ.update({ where: { id }, data: parsed.data }) : await db.fAQ.create({ data: parsed.data });
  await auditLog({ userId: admin.id, action: id ? "FAQ_UPDATE" : "FAQ_CREATE", entity: "FAQ", entityId: faq.id });
  revalidatePath("/admin/settings");
  revalidatePath("/faq");
  return { ok: true, message: "Pregunta guardada." };
}

export async function deleteFaqAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  await db.fAQ.delete({ where: { id } });
  await auditLog({ userId: admin.id, action: "FAQ_DELETE", entity: "FAQ", entityId: id });
  revalidatePath("/admin/settings");
  revalidatePath("/faq");
  return { ok: true, message: "Pregunta eliminada." };
}

// ---------------- Customers ----------------

export async function toggleCustomerActiveAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const userId = str(formData, "userId");
  if (userId === admin.id) return fail("No puedes desactivar tu propia cuenta.");
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) return fail("Cliente no encontrado.");
  await db.user.update({ where: { id: userId }, data: { isActive: !user.isActive } });
  await auditLog({ userId: admin.id, action: "CUSTOMER_TOGGLE", entity: "User", entityId: userId, details: `${user.email} → ${!user.isActive ? "activo" : "inactivo"}` });
  revalidatePath("/admin/customers");
  return { ok: true, message: "Cliente actualizado." };
}

// ---------------- Contact messages ----------------

export async function setMessageReadAction(formData: FormData): Promise<AdminResult> {
  await requireAdmin();
  const id = str(formData, "id");
  const isRead = str(formData, "isRead") === "true";
  await db.contactMessage.update({ where: { id }, data: { isRead } });
  revalidatePath("/admin/messages");
  return { ok: true };
}

export async function deleteMessageAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const id = str(formData, "id");
  await db.contactMessage.delete({ where: { id } });
  await auditLog({ userId: admin.id, action: "MESSAGE_DELETE", entity: "ContactMessage", entityId: id });
  revalidatePath("/admin/messages");
  return { ok: true, message: "Mensaje eliminado." };
}

// ---------------- Bulk settings & brand assets ----------------

export async function saveSettingsBulkAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const updates: { key: string; value: string }[] = [];
  for (const [name, raw] of formData.entries()) {
    if (!name.startsWith("setting_")) continue;
    const key = name.slice("setting_".length);
    const value = String(raw).trim();
    if (!isKnownSetting(key)) return fail(`Configuración desconocida: ${key}`);
    if (value.length > 5000) return fail(`El valor de ${key} es demasiado largo.`);
    const validationError = validateSettingValue(key, value);
    if (validationError) return fail(validationError);
    updates.push({ key, value });
  }
  if (updates.length === 0) return fail("No hay cambios para guardar.");

  await db.$transaction(
    updates.map((u) =>
      db.storeSetting.upsert({ where: { key: u.key }, update: { value: u.value }, create: u }),
    ),
  );
  await auditLog({ userId: admin.id, action: "SETTINGS_BULK_UPDATE", entity: "StoreSetting", details: updates.map((u) => u.key).join(", ") });
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return { ok: true, message: "Configuración guardada." };
}

export async function uploadLogoAction(formData: FormData): Promise<AdminResult> {
  const admin = await requireAdmin();
  const file = formData.get("logo");
  if (typeof file === "string" || !file || file.size === 0) return fail("Selecciona una imagen.");
  let url: string;
  try {
    url = await saveImageUpload(file, "brand");
  } catch (error) {
    return fail(error instanceof UploadError ? error.message : "No se pudo subir el logotipo.");
  }
  await db.storeSetting.upsert({ where: { key: "logoUrl" }, update: { value: url }, create: { key: "logoUrl", value: url } });
  await auditLog({ userId: admin.id, action: "LOGO_UPDATE", entity: "StoreSetting", details: url });
  revalidatePath("/", "layout");
  return { ok: true, message: "Logotipo actualizado." };
}

"use server";

import { z } from "zod";
import { checkoutSchema, cartItemSchema } from "@/lib/validations";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { computeTotals, generateOrderNumber, validateCoupon } from "@/lib/orders";
import {
  convertCents,
  exchangeRate,
  formatMoney,
  getCurrencyRates,
  normalizeCurrency,
} from "@/lib/currency";
import { getDisplayCurrency } from "@/lib/currency-server";

export type CheckoutResult = { ok: true; orderNumber: string } | { ok: false; error: string };

const cartArraySchema = z.array(cartItemSchema).min(1, "El carrito está vacío").max(50);

export async function checkoutAction(formData: FormData): Promise<CheckoutResult> {
  const parsed = checkoutSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Datos de compra inválidos." };
  }
  const data = parsed.data;

  let rawItems: unknown;
  try {
    rawItems = JSON.parse(String(formData.get("cartItems") ?? "[]"));
  } catch {
    return { ok: false, error: "El carrito no es válido." };
  }
  const cartParsed = cartArraySchema.safeParse(rawItems);
  if (!cartParsed.success) return { ok: false, error: "El carrito está vacío o no es válido." };

  const productIds = [...new Set(cartParsed.data.map((i) => i.productId))];
  const products = await db.product.findMany({
    where: { id: { in: productIds }, isPublished: true },
    include: { variants: true },
  });
  const productMap = new Map(products.map((p) => [p.id, p]));
  if (products.length !== productIds.length) {
    return { ok: false, error: "Uno o más productos ya no están disponibles." };
  }

  interface Line {
    productId: string;
    name: string;
    slug: string;
    quantity: number;
    unitPrice: number;
    variantIds: string[];
    variantLabel?: string;
  }
  const lines = new Map<string, Line>();

  for (const item of cartParsed.data) {
    const product = productMap.get(item.productId)!;
    const variantIds = [...new Set(item.variantIds ?? [])].sort();
    const key = `${product.id}::${variantIds.join(",")}`;

    if (product.variants.length > 0 && variantIds.length === 0) {
      return { ok: false, error: `Selecciona las opciones de ${product.name}.` };
    }

    const chosen = variantIds.map((id) => product.variants.find((v) => v.id === id));
    if (chosen.some((v) => !v)) {
      return { ok: false, error: `Una opción de ${product.name} ya no existe.` };
    }
    const variants = chosen.filter(Boolean) as typeof product.variants;
    const available = variants.length ? Math.min(...variants.map((v) => v.stock)) : product.stock;
    const unitPrice = product.price + variants.reduce((sum, v) => sum + (v.priceAdj ?? 0), 0);
    const existing = lines.get(key);
    const newQuantity = (existing?.quantity ?? 0) + item.quantity;
    if (newQuantity > available) {
      return { ok: false, error: `Stock insuficiente para ${product.name}. Disponible: ${available}.` };
    }
    lines.set(key, {
      productId: product.id,
      name: product.name,
      slug: product.slug,
      quantity: newQuantity,
      unitPrice,
      variantIds,
      variantLabel: variants.map((v) => `${v.name}: ${v.value}`).join(" · ") || undefined,
    });
  }

  const lineList = [...lines.values()];
  // All calculations below are done in the store's base currency. The browser
  // only sends product ids, variant ids and quantities.
  const subtotal = lineList.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);

  const paymentMethod = await db.paymentMethod.findUnique({ where: { type: data.paymentMethod } });
  if (!paymentMethod || !paymentMethod.isActive) {
    return { ok: false, error: "El método de pago seleccionado no está disponible." };
  }
  if (paymentMethod.type === "DIGITAL") {
    return {
      ok: false,
      error: "El pago digital aún no tiene un proveedor configurado. Elige otro método o contacta a la tienda.",
    };
  }

  let couponId: string | undefined;
  let couponCode: string | undefined;
  let discount = 0;
  if (data.couponCode) {
    const result = await validateCoupon(data.couponCode, subtotal);
    if (!result.ok || !result.coupon) return { ok: false, error: result.error ?? "Cupón inválido." };
    couponId = result.coupon.id;
    couponCode = result.coupon.code;
    discount = result.discount ?? 0;
  }

  const settings = await getStoreSettings();
  const baseCurrency = normalizeCurrency(settings.currency);
  const displayCurrency = await getDisplayCurrency(settings);
  const rates = getCurrencyRates(settings);
  const orderExchangeRate = exchangeRate(baseCurrency, displayCurrency, rates);

  const totals = computeTotals({
    subtotal,
    discount,
    shippingCost: Number(settings.shippingCost) || 0,
    freeShippingThreshold: Number(settings.freeShippingThreshold) || 0,
    taxRate: Number(settings.taxRate) || 0,
  });

  // Convert every component to the currency chosen by the customer. The order
  // stores the amounts in that currency plus the exchange rate used, so admin
  // statistics can always be normalized back to the base currency.
  const orderItems = lineList.map((line) => ({
    ...line,
    price: convertCents(line.unitPrice, baseCurrency, displayCurrency, rates),
    total: convertCents(line.unitPrice * line.quantity, baseCurrency, displayCurrency, rates),
  }));
  const subtotalOrder = orderItems.reduce((sum, line) => sum + line.total, 0);
  const discountOrder = Math.min(
    convertCents(totals.discountTotal, baseCurrency, displayCurrency, rates),
    subtotalOrder,
  );
  const taxOrder = convertCents(totals.taxTotal, baseCurrency, displayCurrency, rates);
  const shippingOrder = convertCents(totals.shippingTotal, baseCurrency, displayCurrency, rates);
  const totalOrder = subtotalOrder - discountOrder + taxOrder + shippingOrder;

  const session = await getSession();
  const orderNumber = generateOrderNumber();

  try {
    const order = await db.$transaction(async (tx) => {
      // Atomic stock guards prevent overselling under concurrent checkouts.
      for (const line of lineList) {
        if (line.variantIds.length > 0) {
          for (const variantId of line.variantIds) {
            const res = await tx.productVariant.updateMany({
              where: { id: variantId, stock: { gte: line.quantity } },
              data: { stock: { decrement: line.quantity } },
            });
            if (res.count !== 1) throw new Error(`STOCK:${line.name}`);
          }
        } else {
          const res = await tx.product.updateMany({
            where: { id: line.productId, stock: { gte: line.quantity } },
            data: { stock: { decrement: line.quantity } },
          });
          if (res.count !== 1) throw new Error(`STOCK:${line.name}`);
        }
        await tx.product.update({ where: { id: line.productId }, data: { soldCount: { increment: line.quantity } } });
      }

      if (couponId) {
        const now = new Date();
        const couponUpdate = await tx.coupon.updateMany({
          where: {
            id: couponId,
            isActive: true,
            AND: [
              { OR: [{ maxUses: null }, { usedCount: { lt: db.coupon.fields.maxUses } }] },
              { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
            ],
          },
          data: { usedCount: { increment: 1 } },
        });
        if (couponUpdate.count !== 1) throw new Error("COUPON");
      }

      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: session?.id ?? null,
          email: data.email,
          phone: data.phone,
          customerName: data.customerName,
          paymentMethod: paymentMethod.type,
          paymentStatus: "PENDIENTE",
          status: "PENDIENTE",
          couponCode,
          subtotal: subtotalOrder,
          discountTotal: discountOrder,
          taxTotal: taxOrder,
          shippingTotal: shippingOrder,
          total: totalOrder,
          currency: displayCurrency,
          exchangeRate: orderExchangeRate,
          shippingAddress: data.shippingAddress,
          shippingCity: data.shippingCity,
          shippingPostalCode: data.shippingPostalCode,
          notes: data.notes || null,
          items: {
            create: orderItems.map((line) => ({
              productId: line.productId,
              name: line.name,
              slug: line.slug,
              quantity: line.quantity,
              price: line.price,
              total: line.total,
              variant: line.variantLabel,
              variantId: line.variantIds.join(",") || null,
            })),
          },
        },
      });

      await tx.auditLog.create({
        data: {
          userId: session?.id ?? null,
          action: "ORDER_CREATE",
          entity: "Order",
          entityId: created.id,
          details: `Pedido ${orderNumber} por ${formatMoney(totalOrder, displayCurrency, settings.locale || "es-MX")}`,
        },
      });

      return created;
    });

    return { ok: true, orderNumber: order.orderNumber };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("STOCK:")) {
      return { ok: false, error: `Stock insuficiente para ${message.slice(6)}.` };
    }
    if (message === "COUPON") {
      return { ok: false, error: "El cupón ya no está disponible." };
    }
    console.error("checkoutAction failed", error);
    return { ok: false, error: "No se pudo procesar el pedido. Inténtalo de nuevo." };
  }
}

export async function validateCouponAction(code: string, subtotal: number) {
  const result = await validateCoupon(code, Math.max(0, Math.round(subtotal)));
  if (!result.ok || !result.coupon) return { ok: false as const, error: result.error ?? "Cupón inválido." };
  return {
    ok: true as const,
    code: result.coupon.code,
    discount: result.discount ?? 0,
    description: result.coupon.description ?? "",
  };
}

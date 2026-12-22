import { randomInt } from "node:crypto";
import { db } from "@/lib/db";
import type { Coupon } from "@prisma/client";

export interface OrderTotals {
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  shippingTotal: number;
  total: number;
}

export interface CouponResult {
  ok: boolean;
  coupon?: Coupon;
  discount?: number;
  error?: string;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const random = randomInt(0, 36 ** 5).toString(36).toUpperCase().padStart(5, "0");
  return `FR-${stamp}-${random}`;
}

export function couponDiscount(coupon: Pick<Coupon, "type" | "value">, subtotal: number): number {
  const raw =
    coupon.type === "PERCENT"
      ? Math.round((subtotal * Math.min(coupon.value, 100)) / 100)
      : coupon.value;
  return Math.min(Math.max(raw, 0), subtotal);
}

/** Validates a coupon server-side. Never trust the discount amount sent by the browser. */
export async function validateCoupon(code: string, subtotal: number): Promise<CouponResult> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { ok: false, error: "Ingresa un código de descuento." };

  const coupon = await db.coupon.findUnique({ where: { code: normalized } });
  if (!coupon || !coupon.isActive) return { ok: false, error: "El cupón no es válido." };

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) return { ok: false, error: "El cupón aún no está vigente." };
  if (coupon.expiresAt && coupon.expiresAt < now) return { ok: false, error: "El cupón ha expirado." };
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { ok: false, error: "El cupón alcanzó su límite de usos." };
  }
  if (subtotal < coupon.minSubtotal) {
    return { ok: false, error: "El subtotal no alcanza el mínimo para este cupón." };
  }

  return { ok: true, coupon, discount: couponDiscount(coupon, subtotal) };
}

export function computeTotals({
  subtotal,
  discount = 0,
  shippingCost = 0,
  freeShippingThreshold = 0,
  taxRate = 0,
}: {
  subtotal: number;
  discount?: number;
  shippingCost?: number;
  freeShippingThreshold?: number;
  taxRate?: number;
}): OrderTotals {
  const safeSubtotal = Math.max(subtotal, 0);
  const discountTotal = Math.min(Math.max(discount, 0), safeSubtotal);
  const taxable = safeSubtotal - discountTotal;
  const taxTotal = Math.round((taxable * Math.max(taxRate, 0)) / 100);
  const shippingTotal =
    freeShippingThreshold > 0 && taxable >= freeShippingThreshold ? 0 : Math.max(shippingCost, 0);
  const total = taxable + taxTotal + shippingTotal;
  return { subtotal: safeSubtotal, discountTotal, taxTotal, shippingTotal, total };
}

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ShieldCheck, Tag, X } from "lucide-react";
import { useCart } from "@/components/store/cart-context";
import { useStoreSettings } from "@/components/store/settings-context";
import { formatMoney } from "@/lib/currency";
import { checkoutAction, validateCouponAction } from "@/app/actions/checkout";

interface CheckoutClientProps {
  paymentMethods: { type: string; name: string; description: string | null; instructions: string | null }[];
  shipping: { cost: number; freeThreshold: number; taxRate: number };
  defaults: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  };
}

export function CheckoutClient({ paymentMethods, shipping, defaults }: CheckoutClientProps) {
  const router = useRouter();
  const { items, subtotal, itemCount, clear } = useCart();
  const { formatPrice, convert, currency, locale } = useStoreSettings();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [payment, setPayment] = useState(paymentMethods[0]?.type ?? "");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; description: string } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  const totals = useMemo(() => {
    const discount = coupon?.discount ?? 0;
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round((taxable * Math.max(shipping.taxRate, 0)) / 100);
    const shippingCost = shipping.freeThreshold > 0 && taxable >= shipping.freeThreshold ? 0 : shipping.cost;
    return { discount, tax, shippingCost, total: taxable + tax + shippingCost };
  }, [subtotal, coupon, shipping]);

  // Mirror the server's conversion order so the summary matches the order total.
  const displayTotals = useMemo(() => {
    const subtotalDisplay = items.reduce((sum, item) => sum + convert(item.price * item.quantity), 0);
    const discountDisplay = Math.min(convert(totals.discount), subtotalDisplay);
    const taxDisplay = convert(totals.tax);
    const shippingDisplay = convert(totals.shippingCost);
    return {
      subtotal: subtotalDisplay,
      discount: discountDisplay,
      tax: taxDisplay,
      shippingCost: shippingDisplay,
      total: subtotalDisplay - discountDisplay + taxDisplay + shippingDisplay,
    };
  }, [items, totals, convert]);

  const selectedMethod = paymentMethods.find((m) => m.type === payment);

  async function applyCoupon() {
    setCouponError(null);
    if (!couponInput.trim()) return;
    const result = await validateCouponAction(couponInput, subtotal);
    if (!result.ok) {
      setCoupon(null);
      setCouponError(result.error);
      return;
    }
    setCoupon({ code: result.code, discount: result.discount, description: result.description });
    setCouponInput("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsPending(true);
    try {
      const formData = new FormData(e.currentTarget);
      formData.set(
        "cartItems",
        JSON.stringify(
          items.map((i) => ({ productId: i.productId, quantity: i.quantity, variantIds: i.variantIds })),
        ),
      );
      formData.set("couponCode", coupon?.code ?? "");
      const result = await checkoutAction(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      clear();
      router.push(`/checkout/success?order=${encodeURIComponent(result.orderNumber)}`);
    } catch {
      setError("No se pudo procesar el pedido. Inténtalo de nuevo.");
    } finally {
      setIsPending(false);
    }
  }

  if (itemCount === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
        <h2 className="mb-2 font-serif text-2xl font-bold text-brand-primary">Carrito vacío</h2>
        <Link href="/products" className="rounded-xl bg-brand-primary px-8 py-3 font-semibold text-white hover:bg-brand-primary-dark">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/cart" className="mb-8 flex items-center gap-1 text-sm text-muted hover:text-brand-primary">
        <ChevronLeft className="h-4 w-4" /> Volver al carrito
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1 className="font-serif text-3xl font-bold text-brand-primary">Finalizar compra</h1>
          <p className="mb-6 text-muted">Completa tus datos para procesar el pedido.</p>

          {error && (
            <div role="alert" className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}
          {paymentMethods.length === 0 && (
            <div className="mb-5 rounded-xl border border-orange-100 bg-orange-50 p-4 text-sm text-orange-700">
              No hay métodos de pago activos. Contacta a la tienda para completar tu compra.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-brand-surface-alt bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-brand-primary">Datos de contacto</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Nombre completo" name="customerName" defaultValue={defaults.name} required autoComplete="name" />
              <Field label="Correo electrónico" name="email" type="email" defaultValue={defaults.email} required autoComplete="email" />
            </div>
            <Field label="Teléfono" name="phone" type="tel" defaultValue={defaults.phone} required autoComplete="tel" />

            <h2 className="border-t border-brand-surface-alt pt-5 text-sm font-bold uppercase tracking-wider text-brand-primary">Dirección de entrega</h2>
            <Field label="Dirección completa" name="shippingAddress" defaultValue={defaults.address} required autoComplete="street-address" />
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Ciudad" name="shippingCity" defaultValue={defaults.city} required autoComplete="address-level2" />
              <Field label="Código postal" name="shippingPostalCode" defaultValue={defaults.postalCode} required autoComplete="postal-code" />
            </div>

            <h2 className="border-t border-brand-surface-alt pt-5 text-sm font-bold uppercase tracking-wider text-brand-primary">Método de pago</h2>
            <div className="space-y-2">
              {paymentMethods.map((method) => (
                <label
                  key={method.type}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    payment === method.type ? "border-brand-primary bg-brand-primary/5" : "border-brand-surface-alt hover:border-brand-primary/30"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.type}
                    checked={payment === method.type}
                    onChange={() => setPayment(method.type)}
                    className="mt-1 accent-[#72243A]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-brand-primary">{method.name}</span>
                    {method.description && <span className="block text-xs text-muted">{method.description}</span>}
                  </span>
                </label>
              ))}
            </div>
            {selectedMethod?.instructions && (
              <p className="rounded-xl bg-brand-surface p-3 text-xs text-muted">{selectedMethod.instructions}</p>
            )}

            <div className="border-t border-brand-surface-alt pt-5">
              <label className="mb-2 block text-sm font-medium text-brand-primary">Notas del pedido (opcional)</label>
              <textarea
                name="notes"
                rows={3}
                placeholder="Indicaciones de entrega, referencias…"
                className="w-full rounded-xl border border-brand-surface-alt px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
              />
            </div>

            <label className="flex items-start gap-2 text-xs text-muted">
              <input type="checkbox" required className="mt-0.5 accent-[#72243A]" />
              <span>
                Acepto los{" "}
                <Link href="/legal/terms" className="font-medium text-brand-primary hover:underline">términos y condiciones</Link>{" "}
                y la{" "}
                <Link href="/legal/privacy" className="font-medium text-brand-primary hover:underline">política de privacidad</Link>.
              </span>
            </label>

            <button
              type="submit"
              disabled={isPending || paymentMethods.length === 0}
              className="w-full rounded-xl bg-brand-primary py-4 text-base font-semibold text-white transition-colors hover:bg-brand-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Procesando pedido…" : "Confirmar pedido"}
            </button>
            <p className="text-center text-[11px] text-muted">
              El total y el stock se verifican en el servidor al confirmar.
            </p>
          </form>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-28 space-y-5 rounded-2xl border border-brand-surface-alt bg-white p-6">
            <h2 className="text-lg font-bold text-brand-primary">Resumen del pedido</h2>
            <div className="max-h-64 space-y-3 overflow-y-auto">
              {items.map((item) => (
                <div key={`${item.productId}-${item.variantIds?.join(",") ?? ""}`} className="flex justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{item.name} <span className="text-muted">× {item.quantity}</span></p>
                    {item.variantLabel && <p className="text-xs text-muted">{item.variantLabel}</p>}
                  </div>
                  <span className="whitespace-nowrap font-medium">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-brand-surface-alt pt-4">
              {coupon ? (
                <div className="flex items-center justify-between rounded-xl bg-green-50 px-3 py-2 text-sm text-green-800">
                  <span className="flex items-center gap-1.5"><Tag className="h-4 w-4" /> {coupon.code}</span>
                  <button onClick={() => setCoupon(null)} className="rounded p-1 hover:bg-green-100" aria-label="Quitar cupón">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Código de descuento"
                    className="min-w-0 flex-1 rounded-xl border border-brand-surface-alt px-3 py-2 text-sm uppercase outline-none focus:ring-2 focus:ring-brand-primary/30"
                  />
                  <button type="button" onClick={applyCoupon} className="rounded-xl border border-brand-primary px-4 py-2 text-sm font-semibold text-brand-primary hover:bg-brand-surface">
                    Aplicar
                  </button>
                </div>
              )}
              {couponError && <p className="mt-2 text-xs text-red-600">{couponError}</p>}
            </div>

            <div className="space-y-2 border-t border-brand-surface-alt pt-4 text-sm">
              <Row label="Subtotal" value={formatMoney(displayTotals.subtotal, currency, locale)} />
              {displayTotals.discount > 0 && <Row label="Descuento" value={`− ${formatMoney(displayTotals.discount, currency, locale)}`} accent />}
              <Row label="Impuestos" value={formatMoney(displayTotals.tax, currency, locale)} />
              <Row
                label="Envío"
                value={displayTotals.shippingCost === 0 ? "Gratis" : formatMoney(displayTotals.shippingCost, currency, locale)}
              />
              <div className="flex justify-between border-t border-brand-surface-alt pt-3 text-xl font-bold text-brand-primary">
                <span>Total</span>
                <span>{formatMoney(displayTotals.total, currency, locale)}</span>
              </div>
              <p className="text-right text-[11px] text-muted">
                Moneda del pedido: <strong className="text-brand-primary">{currency}</strong>
              </p>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-brand-gold/20 bg-brand-gold/10 p-3 text-xs text-brand-gold-dark">
              <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0" />
              Tus datos están protegidos. No almacenamos información de tarjetas.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  required,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="block text-sm font-medium text-brand-primary">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        autoComplete={autoComplete}
        className="w-full rounded-xl border border-brand-surface-alt px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-primary/30"
      />
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{label}</span>
      <span className={accent ? "font-medium text-green-700" : "font-medium"}>{value}</span>
    </div>
  );
}

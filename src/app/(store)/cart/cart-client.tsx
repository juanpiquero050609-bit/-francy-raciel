"use client";

import Link from "next/link";
import { cartLineKey, useCart } from "@/components/store/cart-context";
import { useStoreSettings } from "@/components/store/settings-context";
import { ChevronLeft, Trash2, Minus, Plus, ShieldCheck, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";

export function CartClient({ paymentMethods }: { paymentMethods: string[] }) {
  const router = useRouter();
  const { items, subtotal, itemCount, removeItem, updateQuantity, clear } = useCart();
  const { formatPrice, currency } = useStoreSettings();

  if (itemCount === 0) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-brand-surface text-brand-gold">
          <ShoppingBag className="h-9 w-9" />
        </div>
        <h2 className="mb-2 font-serif text-2xl font-bold text-brand-primary">Tu carrito está vacío</h2>
        <p className="mb-8 text-muted">Agrega productos para comenzar tu compra.</p>
        <Link href="/products" className="rounded-xl bg-brand-primary px-8 py-3 font-semibold text-white hover:bg-brand-primary-dark">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/products" className="mb-8 flex items-center gap-1 text-sm text-muted hover:text-brand-primary">
        <ChevronLeft className="h-4 w-4" /> Seguir comprando
      </Link>

      <div className="grid gap-8 lg:grid-cols-4">
        <div className="space-y-4 lg:col-span-3">
          <div className="mb-2 flex items-end justify-between">
            <h1 className="font-serif text-3xl font-bold text-brand-primary">Tu carrito</h1>
            <span className="text-sm text-muted">{itemCount} artículo{itemCount !== 1 ? "s" : ""}</span>
          </div>

          {items.map((item) => {
            const key = cartLineKey(item);
            return (
              <div key={key} className="flex flex-wrap items-center gap-4 rounded-2xl border border-brand-surface-alt bg-white p-4">
                <Link href={`/products/${item.slug}`} className="h-24 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-brand-surface-alt bg-brand-surface">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  ) : null}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${item.slug}`} className="font-serif text-lg font-bold leading-snug text-brand-primary hover:underline">
                    {item.name}
                  </Link>
                  {item.variantLabel && <p className="text-xs text-muted">{item.variantLabel}</p>}
                  <p className="mt-1 text-sm text-muted">{formatPrice(item.price)} / unidad</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-xl border border-brand-surface-alt">
                    <button
                      onClick={() => updateQuantity(key, item.quantity - 1)}
                      className="flex h-10 w-10 items-center justify-center hover:bg-brand-surface-alt"
                      aria-label="Restar"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="px-3 text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(key, item.quantity + 1)}
                      disabled={item.quantity >= item.maxStock}
                      className="flex h-10 w-10 items-center justify-center hover:bg-brand-surface-alt disabled:opacity-40"
                      aria-label="Sumar"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="min-w-20 text-right font-bold">{formatPrice(item.price * item.quantity)}</span>
                  <button onClick={() => removeItem(key)} className="p-1 text-muted hover:text-red-600" aria-label="Eliminar">
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            );
          })}

          <button onClick={() => clear()} className="text-sm font-medium text-red-600 hover:underline">
            Vaciar carrito
          </button>
        </div>

        <aside className="lg:col-span-1">
          <div className="space-y-5 rounded-2xl border border-brand-surface-alt bg-white p-6">
            <h2 className="text-lg font-bold text-brand-primary">Resumen</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Envío</span>
                <span className="text-xs text-muted">Se calcula al pagar</span>
              </div>
              <div className="h-px bg-brand-surface-alt" />
              <div className="flex justify-between text-lg font-bold text-brand-primary">
                <span>Total</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-xl border border-brand-gold/20 bg-brand-gold/10 p-3 text-xs text-brand-gold-dark">
              <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0" />
              Pago seguro. El precio final y el stock se validan en el servidor. Importes en {currency}.
            </div>
            <button
              onClick={() => router.push("/checkout")}
              className="w-full rounded-xl bg-brand-primary py-4 text-base font-semibold text-white hover:bg-brand-primary-dark"
            >
              Ir al pago
            </button>
          </div>

          {paymentMethods.length > 0 && (
            <div className="mt-4 rounded-xl border border-brand-surface-alt bg-brand-surface p-4">
              <h3 className="mb-2 text-sm font-bold text-brand-primary">Métodos de pago</h3>
              <ul className="space-y-1.5 text-sm text-muted">
                {paymentMethods.map((name) => <li key={name}>• {name}</li>)}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

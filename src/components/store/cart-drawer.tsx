"use client";

import Link from "next/link";
import { cartLineKey, useCart } from "@/components/store/cart-context";
import { useStoreSettings } from "@/components/store/settings-context";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";

export function CartDrawer() {
  const { items, isOpen, setIsOpen, subtotal, updateQuantity, removeItem } = useCart();
  const { formatPrice } = useStoreSettings();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex justify-end" role="dialog" aria-modal="true" aria-label="Carrito de compras">
      <button
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={() => setIsOpen(false)}
        aria-label="Cerrar carrito"
      />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-brand-surface-alt px-5 py-4">
          <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-brand-primary">
            <ShoppingBag className="h-5 w-5" /> Tu carrito
          </h2>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-xl p-2 hover:bg-brand-surface-alt"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <ShoppingBag className="h-10 w-10 text-brand-gold" />
            <p className="font-medium text-brand-primary">Tu carrito está vacío</p>
            <p className="text-sm text-muted">Descubre nuestra colección y encuentra tu próxima pieza favorita.</p>
            <Link
              href="/products"
              onClick={() => setIsOpen(false)}
              className="rounded-xl bg-brand-primary px-6 py-3 text-sm font-semibold text-white hover:bg-brand-primary-dark"
            >
              Ir al catálogo
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {items.map((item) => {
                const key = cartLineKey(item);
                return (
                  <div key={key} className="flex gap-3">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="h-20 w-16 flex-shrink-0 overflow-hidden rounded-lg border border-brand-surface-alt bg-brand-surface"
                    >
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                      ) : null}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setIsOpen(false)}
                        className="line-clamp-2 text-sm font-semibold text-brand-primary hover:underline"
                      >
                        {item.name}
                      </Link>
                      {item.variantLabel && <p className="text-xs text-muted">{item.variantLabel}</p>}
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-brand-surface-alt">
                          <button
                            onClick={() => updateQuantity(key, item.quantity - 1)}
                            className="flex h-8 w-8 items-center justify-center hover:bg-brand-surface-alt"
                            aria-label="Restar"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(key, item.quantity + 1)}
                            disabled={item.quantity >= item.maxStock}
                            className="flex h-8 w-8 items-center justify-center hover:bg-brand-surface-alt disabled:opacity-40"
                            aria-label="Sumar"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-sm font-bold">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeItem(key)}
                      className="self-start p-1 text-muted hover:text-red-600"
                      aria-label="Eliminar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="space-y-4 border-t border-brand-surface-alt px-5 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Subtotal</span>
                <span className="text-lg font-bold text-brand-primary">{formatPrice(subtotal)}</span>
              </div>
              <p className="text-xs text-muted">Envío e impuestos se calculan al finalizar la compra.</p>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/cart"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl border border-brand-primary px-4 py-3 text-center text-sm font-semibold text-brand-primary hover:bg-brand-surface"
                >
                  Ver carrito
                </Link>
                <Link
                  href="/checkout"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl bg-brand-primary px-4 py-3 text-center text-sm font-semibold text-white hover:bg-brand-primary-dark"
                >
                  Finalizar compra
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

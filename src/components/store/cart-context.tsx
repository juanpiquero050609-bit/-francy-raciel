"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  price: number; // unit price in cents, including variant adjustments
  image?: string;
  quantity: number;
  variantIds?: string[];
  variantLabel?: string;
  maxStock: number;
}

type NewCartItem = Omit<CartItem, "quantity"> & { quantity?: number };

interface CartContextValue {
  items: CartItem[];
  addItem: (item: NewCartItem) => void;
  removeItem: (lineKey: string) => void;
  updateQuantity: (lineKey: string, quantity: number) => void;
  clear: () => void;
  subtotal: number;
  itemCount: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = "fr_cart_v2";

export function cartLineKey(item: Pick<CartItem, "productId" | "variantIds">): string {
  const variants = [...(item.variantIds ?? [])].sort().join(",");
  return `${item.productId}::${variants}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Hydration-safe restore: the server renders an empty cart, then the saved
  // cart is loaded from localStorage on mount.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // Corrupt storage: start with an empty cart.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage may be full or disabled; the cart still works in memory.
    }
  }, [items, loaded]);

  const addItem = useCallback((item: NewCartItem) => {
    const quantity = item.quantity ?? 1;
    const key = cartLineKey(item);
    setItems((prev) => {
      const existing = prev.find((i) => cartLineKey(i) === key);
      if (existing) {
        return prev.map((i) =>
          cartLineKey(i) === key
            ? { ...i, quantity: Math.min(i.quantity + quantity, Math.max(i.maxStock, 1)) }
            : i,
        );
      }
      return [...prev, { ...item, quantity: Math.min(quantity, Math.max(item.maxStock, 1)) }];
    });
    setIsOpen(true);
  }, []);

  const removeItem = useCallback((lineKey: string) => {
    setItems((prev) => prev.filter((i) => cartLineKey(i) !== lineKey));
  }, []);

  const updateQuantity = useCallback(
    (lineKey: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(lineKey);
        return;
      }
      setItems((prev) =>
        prev.map((i) =>
          cartLineKey(i) === lineKey ? { ...i, quantity: Math.min(quantity, Math.max(i.maxStock, 1)) } : i,
        ),
      );
    },
    [removeItem],
  );

  const clear = useCallback(() => setItems([]), []);

  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items]);
  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQuantity, clear, subtotal, itemCount, isOpen, setIsOpen }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

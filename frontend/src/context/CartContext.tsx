import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "../lib/types";

export interface CartLine {
  product: Product;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  count: number;
  total: number;
  add: (p: Product) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
}

const CartContext = createContext<CartState | null>(null);
const KEY = "matfit-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  // Sepet sayfa değişse ya da yenilense de korunur
  const [lines, setLines] = useState<CartLine[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch {
      return [];
    }
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines]);

  const value = useMemo<CartState>(() => {
    const maxFor = (p: Product) => (typeof p.stock === "number" ? p.stock : 99);
    return {
      lines,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      total: lines.reduce((s, l) => s + l.quantity * l.product.price, 0),
      add: (p) =>
        setLines((prev) => {
          const found = prev.find((l) => l.product._id === p._id);
          if (found)
            return prev.map((l) =>
              l.product._id === p._id ? { ...l, quantity: Math.min(l.quantity + 1, maxFor(p)) } : l
            );
          return [...prev, { product: p, quantity: 1 }];
        }),
      setQty: (id, qty) =>
        setLines((prev) =>
          prev
            .map((l) => (l.product._id === id ? { ...l, quantity: Math.min(qty, maxFor(l.product)) } : l))
            .filter((l) => l.quantity > 0)
        ),
      remove: (id) => setLines((prev) => prev.filter((l) => l.product._id !== id)),
      clear: () => setLines([]),
      open,
      setOpen,
    };
  }, [lines, open]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart, CartProvider içinde kullanılmalı");
  return ctx;
}

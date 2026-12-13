"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { cartKey, readCart, writeCart } from "./cart";
import type { CartLine } from "./types";

type CartCtx = {
  lines: CartLine[];
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQty: (productId: string, colorId: string | null, quantity: number) => void;
  remove: (productId: string, colorId: string | null) => void;
  clear: () => void;
  count: number;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLines(readCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) writeCart(lines);
  }, [lines, ready]);

  const add: CartCtx["add"] = useCallback((line, quantity = 1) => {
    setLines((prev) => {
      const key = cartKey(line);
      const existing = prev.find((l) => cartKey(l) === key);
      if (existing) {
        return prev.map((l) => (cartKey(l) === key ? { ...l, quantity: Math.min(20, l.quantity + quantity) } : l));
      }
      return [...prev, { ...line, quantity }];
    });
  }, []);

  const setQty: CartCtx["setQty"] = useCallback((productId, colorId, quantity) => {
    setLines((prev) =>
      prev
        .map((l) => (l.productId === productId && l.colorId === colorId ? { ...l, quantity } : l))
        .filter((l) => l.quantity > 0),
    );
  }, []);

  const remove: CartCtx["remove"] = useCallback((productId, colorId) => {
    setLines((prev) => prev.filter((l) => !(l.productId === productId && l.colorId === colorId)));
  }, []);

  const clear = useCallback(() => setLines([]), []);
  const count = useMemo(() => lines.reduce((n, l) => n + l.quantity, 0), [lines]);

  return <Ctx.Provider value={{ lines, add, setQty, remove, clear, count }}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

import type { CartLine } from "./types";

export const CART_KEY = "bissa-cart-v2";

export function cartKey(line: Pick<CartLine, "slug" | "colorCode">) {
  return `${line.slug}:${line.colorCode || "none"}`;
}

export function cartTotalQuantity(lines: CartLine[]) {
  return lines.reduce((n, l) => n + l.quantity, 0);
}

function merge(lines: CartLine[]) {
  const map = new Map<string, CartLine>();
  for (const line of lines) {
    if (!line.productId || line.quantity <= 0) continue;
    const key = cartKey(line);
    const prev = map.get(key);
    if (prev) map.set(key, { ...prev, quantity: Math.min(20, prev.quantity + line.quantity), productId: line.productId.length > prev.productId.length ? line.productId : prev.productId });
    else map.set(key, line);
  }
  return [...map.values()];
}

export function readCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_KEY) ?? localStorage.getItem("bissa-cart-v1");
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartLine[];
    return Array.isArray(parsed) ? merge(parsed) : [];
  } catch {
    return [];
  }
}

export function writeCart(lines: CartLine[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(lines));
}

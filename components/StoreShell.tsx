"use client";

import { CartProvider } from "@/lib/cart-context";
import type { Dict, Locale } from "@/lib/i18n";
import type { StoreProduct } from "@/lib/types";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Toast } from "./Toast";

export function StoreShell({
  lang,
  t,
  products,
  children,
}: {
  lang: Locale;
  t: Dict;
  products: StoreProduct[];
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <Header lang={lang} t={t} products={products} />
      {children}
      <Footer t={t} lang={lang} />
      <Toast />
    </CartProvider>
  );
}

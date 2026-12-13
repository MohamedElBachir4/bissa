"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/data";
import type { Dict, Locale } from "@/lib/i18n";
import { productName, type StoreProduct } from "@/lib/types";
import { Dialog } from "./Dialog";
import { Icon } from "./Icon";
import { navLinks } from "./navigation";
import { Photo } from "./Photo";
import { ProductLink } from "./ProductLink";
import { Wordmark } from "./Wordmark";

type Panel = "menu" | "search" | "cart" | null;

export function Header({ lang, t, products }: { lang: Locale; t: Dict; products: StoreProduct[] }) {
  const [panel, setPanel] = useState<Panel>(null);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const { lines, setQty, remove, count } = useCart();
  const close = () => setPanel(null);
  const other: Locale = lang === "ar" ? "fr" : "ar";
  const priceById = useMemo(() => new Map(products.map((p) => [p.id, p.price])), [products]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const q = query.trim().toLowerCase();
  const hits = products.filter((p) => {
    if (!q) return true;
    const hay = [p.name_ar, p.name_fr, ...p.colors.flatMap((c) => [c.color_name, c.color_name_ar, c.color_name_fr])]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });

  const subtotal = lines.reduce((n, l) => n + (priceById.get(l.productId) ?? l.unitPrice) * l.quantity, 0);

  const closeButton = (
    <button type="button" onClick={close} className="icon-btn -me-1" aria-label={t["a.close"]}>
      <Icon name="close" className="size-6" />
    </button>
  );

  return (
    <>
      <header className={`sticky top-0 z-30 border-b bg-paper/85 backdrop-blur-md transition-colors ${scrolled ? "border-cocoa/10" : "border-transparent"}`}>
        <div className="wrap grid h-[4.25rem] grid-cols-[1fr_auto_1fr] items-center lg:h-[5.25rem]">
          <div className="flex items-center">
            <button type="button" className="icon-btn -ms-1.5 lg:hidden" onClick={() => setPanel("menu")} aria-label={t["a.menu"]}>
              <Icon name="menu" className="size-6" />
            </button>
            <nav className="hidden gap-7 lg:flex">
              {navLinks(t, lang).map((l) => (
                <a key={l.href} className="navlink text-[13px] tracking-wide" href={l.href}>{l.label}</a>
              ))}
            </nav>
          </div>
          <a href={`/${lang}`} className="justify-self-center" aria-label="Bissa">
            <Wordmark className="h-10 max-w-[10rem] sm:h-12 sm:max-w-[13.5rem]" />
          </a>
          <div className="-me-1.5 flex items-center justify-end">
            <Link href={`/${other}`} hrefLang={other} className="icon-btn text-[11px] font-semibold tracking-wider" aria-label={t["a.lang"]}>
              {other.toUpperCase()}
            </Link>
            <button type="button" className="icon-btn" onClick={() => setPanel("search")} aria-label={t["a.search"]}>
              <Icon name="search" />
            </button>
            <button type="button" className="icon-btn" onClick={() => setPanel("cart")} aria-label={t["a.cart"]}>
              <Icon name="bag" />
              {count > 0 && (
                <span className="absolute top-1 end-1 grid min-w-4 rounded-full bg-cocoa px-1 text-[10px] leading-4 text-ivory">{count}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      <Dialog open={panel === "menu"} onClose={close} label={t["a.menu"]} className="m-0 h-dvh max-h-none w-[min(22rem,86vw)] rounded-none">
        <div className="flex items-center justify-between">
          <Wordmark className="h-10 max-w-[9rem]" />
          {closeButton}
        </div>
        <nav className="font-display mt-10 flex flex-col text-3xl">
          {navLinks(t, lang).map((l) => (
            <a key={l.href} className="border-b border-cocoa/10 py-4" href={l.href}>{l.label}</a>
          ))}
        </nav>
        <a href={`/${lang}#try-on`} className="btn btn-try viewfinder mt-10 w-full">
          <Icon name="camera" />
          <span>{t["hero.try"]}</span>
        </a>
      </Dialog>

      <Dialog open={panel === "search"} onClose={close} label={t["a.search"]} className="mx-auto mt-4 mb-auto max-h-[85dvh] w-full max-w-2xl rounded-[1.75rem]">
        <div className="flex items-center justify-between">
          <label htmlFor="q" className="font-display text-2xl">{t["s.label"]}</label>
          {closeButton}
        </div>
        <input id="q" type="search" autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t["s.ph"]}
          className="field mt-5" />
        <ul className="mt-3 divide-y divide-cocoa/10">
          {hits.map((p) => (
            <li key={p.id}>
              <ProductLink lang={lang} slug={p.slug} className="flex items-center gap-4 py-3 hover:opacity-70">
                <span className="photo h-16 w-13 shrink-0">{panel === "search" && <Photo src={p.main_image} alt="" sizes="52px" />}</span>
                <span className="font-display flex-1 text-xl">{productName(p, lang)}</span>
                <span className="text-sm"><bdi>{formatPrice(p.price, t.currency)}</bdi></span>
              </ProductLink>
            </li>
          ))}
          {hits.length === 0 && <li className="py-4 text-sm">{t["s.none"]}</li>}
        </ul>
      </Dialog>

      <Dialog open={panel === "cart"} onClose={close} label={t["a.cart"]} className="ms-auto me-0 my-0 h-dvh max-h-none w-[min(24rem,90vw)] rounded-none">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl">{t["c.title"]}</h2>
          {closeButton}
        </div>
        {lines.length === 0 ? (
          <div className="grid place-items-center pt-24 text-center">
            <Icon name="bag" className="size-12 text-cocoa" />
            <p className="mt-5 font-medium">{t["c.empty"]}</p>
            <p className="mt-2 text-sm font-light text-ink/70">{t["c.hint"]}</p>
            <a href={`/${lang}/collection`} className="btn btn-ink mt-8">{t["hero.shop"]}</a>
          </div>
        ) : (
          <div className="flex h-[calc(100%-3rem)] flex-col">
            <ul className="mt-6 flex-1 space-y-4 overflow-auto">
              {lines.map((l) => (
                <li key={`${l.productId}-${l.colorId}`} className="flex gap-3">
                  <span className="photo h-20 w-16 shrink-0"><Photo src={l.image} alt="" sizes="64px" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg">{lang === "ar" ? l.name_ar : l.name_fr}</p>
                    <p className="text-xs text-ink/60">{lang === "ar" ? l.colorNameAr : l.colorNameFr}</p>
                    <p className="mt-1 text-sm"><bdi>{formatPrice((priceById.get(l.productId) ?? l.unitPrice) * l.quantity, t.currency)}</bdi></p>
                    <div className="mt-2 flex items-center gap-2">
                      <button type="button" className="icon-btn size-8" aria-label={t["p.qty"]} onClick={() => setQty(l.productId, l.colorId, l.quantity - 1)}>
                        <Icon name="minus" className="size-4" />
                      </button>
                      <span className="w-6 text-center text-sm">{l.quantity}</span>
                      <button type="button" className="icon-btn size-8" onClick={() => setQty(l.productId, l.colorId, Math.min(20, l.quantity + 1))}>
                        <Icon name="plus" className="size-4" />
                      </button>
                      <button type="button" className="icon-btn size-8 ms-auto" aria-label={t["c.remove"]} onClick={() => remove(l.productId, l.colorId)}>
                        <Icon name="trash" className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-cocoa/10 pt-4">
              <p className="mb-4 flex justify-between text-sm">
                <span>{t["c.subtotal"]}</span>
                <bdi>{formatPrice(subtotal, t.currency)}</bdi>
              </p>
              <a href={`/${lang}/checkout`} className="btn btn-ink w-full">{t["c.checkout"]}</a>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}

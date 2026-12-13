"use client";

import { useMemo, useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/data";
import type { Dict, Locale } from "@/lib/i18n";
import { colorName, productName, type StoreProduct } from "@/lib/types";
import { showToast } from "./Toast";
import { Icon } from "./Icon";
import { Photo } from "./Photo";

export function ProductBuyBox({ product: p, lang, t }: { product: StoreProduct; lang: Locale; t: Dict }) {
  const { add } = useCart();
  const gallery = p.images.length ? p.images.map((i) => i.image_url) : [p.main_image];
  const [shot, setShot] = useState(0);
  const [colorId, setColorId] = useState(p.colors[0]?.id ?? null);
  const [qty, setQty] = useState(1);
  const color = p.colors.find((c) => c.id === colorId);
  // If every color qty is 0 but product stock > 0 (common admin omission), use product stock.
  const anyColorStock = p.colors.some((c) => c.available_quantity > 0);
  const colorStock = color
    ? color.available_quantity > 0
      ? color.available_quantity
      : anyColorStock
        ? 0
        : p.stock_quantity
    : p.stock_quantity;
  const max = Math.min(20, Math.max(0, p.stock_quantity), Math.max(0, colorStock));
  const inStock = max > 0;
  const name = productName(p, lang);
  const desc = lang === "ar" ? p.description_ar : p.description_fr;

  const colorLabel = useMemo(() => (color ? colorName(color, lang) : ""), [color, lang]);

  return (
    <div className="wrap grid gap-10 py-10 lg:grid-cols-2 lg:gap-16 lg:py-16">
      <div>
        <div className="photo aspect-[4/5]">
          <Photo src={gallery[shot]} alt={name} sizes="(min-width:1024px) 45vw, 100vw" />
        </div>
        {gallery.length > 1 && (
          <ul className="mt-3 grid grid-cols-5 gap-2">
            {gallery.map((src, i) => (
              <li key={src + i}>
                <button type="button" onClick={() => setShot(i)} aria-pressed={i === shot} className="photo aspect-square w-full ring-offset-2 aria-pressed:ring-2 aria-pressed:ring-cocoa">
                  <Photo src={src} alt="" sizes="80px" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="lg:pt-4">
        <a href={`/${lang}/collection`} className="navlink text-sm text-cocoa">{t["p.back"]}</a>
        <h1 className="font-display mt-5 text-4xl lg:text-5xl">{name}</h1>
        <p className="mt-4 text-xl text-cocoa"><bdi>{formatPrice(p.price, t.currency)}</bdi></p>
        <p className="mt-2 text-sm text-ink/70">
          {!inStock ? t["p.out"] : max <= 3 ? t["p.low"] : t["p.stock"]}
        </p>
        {p.colors.length > 0 && (
          <fieldset className="mt-8">
            <legend className="mb-3 text-sm">{t["p.colors"]}{colorLabel ? ` — ${colorLabel}` : ""}</legend>
            <div className="flex flex-wrap gap-2.5">
              {p.colors.map((c) => (
                <button key={c.id} type="button" onClick={() => { setColorId(c.id); setQty(1); }}
                  aria-pressed={c.id === colorId} aria-label={colorName(c, lang)}
                  className="size-9 rounded-full ring-1 ring-cocoa/20 ring-offset-2 ring-offset-paper aria-pressed:ring-2 aria-pressed:ring-cocoa"
                  style={{ background: c.color_code }} />
              ))}
            </div>
          </fieldset>
        )}
        <div className="mt-8 inline-flex items-center gap-1 rounded-full border border-cocoa/15 bg-ivory px-2">
          <span className="ps-3 text-sm text-ink/60">{t["p.qty"]}</span>
          <button type="button" className="icon-btn" disabled={!inStock} aria-label="−" onClick={() => setQty((n) => Math.max(1, n - 1))}>
            <Icon name="minus" />
          </button>
          <span className="w-8 text-center">{qty}</span>
          <button type="button" className="icon-btn" disabled={!inStock} aria-label="+" onClick={() => setQty((n) => Math.min(max, n + 1))}>
            <Icon name="plus" />
          </button>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button type="button" disabled={!inStock} className="btn btn-ink disabled:opacity-40"
            onClick={() => {
              add({
                productId: p.id,
                slug: p.slug,
                name_ar: p.name_ar,
                name_fr: p.name_fr,
                image: p.main_image,
                colorId,
                colorNameAr: color?.color_name_ar || color?.color_name || "",
                colorNameFr: color?.color_name_fr || color?.color_name || "",
                colorCode: color?.color_code || "",
                unitPrice: p.price,
              }, qty);
              showToast(t["p.added"]);
            }}>
            {t["p.add"]}
          </button>
          {p.try_on_enabled && (
            <a href={`/${lang}/try-on/${p.slug}`} className="btn btn-try viewfinder">
              <Icon name="camera" />
              {t["p.try"]}
            </a>
          )}
        </div>
        <div className="mt-12 rounded-[1.6rem] bg-ivory p-6 lg:p-8">
          <h2 className="font-medium">{t["p.desc"]}</h2>
          <p className="mt-3 max-w-md font-light leading-8 text-ink/75">{desc}</p>
        </div>
      </div>
    </div>
  );
}

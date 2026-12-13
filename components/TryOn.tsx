"use client";

import { useState } from "react";
import { photos } from "@/lib/data";
import type { Dict, Locale } from "@/lib/i18n";
import { productName, type StoreProduct } from "@/lib/types";
import { Icon } from "./Icon";
import { Photo } from "./Photo";
import { ProductLink } from "./ProductLink";

export function TryOn({ lang, t, products }: { lang: Locale; t: Dict; products: StoreProduct[] }) {
  const bags = products.filter((p) => p.try_on_enabled).slice(0, 10);
  const [picked, setPicked] = useState(0);
  const current = bags[picked] ?? bags[0];
  if (!current) return null;

  return (
    <section id="try-on" className="relative overflow-hidden bg-cocoa text-ivory">
      <span className="blob -end-20 top-10 size-64 bg-gold/20 opacity-80" aria-hidden="true" />
      <div className="wrap grid items-center gap-14 py-20 lg:grid-cols-2 lg:gap-24 lg:py-28">
        <div>
          <p className="kicker">{t["hero.try"]}</p>
          <h2 className="h-display mt-4">{t["try.title"]}</h2>
          <p className="mt-6 max-w-md font-light leading-8 text-ivory/75">{t["try.text"]}</p>
          <ol className="mt-10 max-w-md">
            {[t["try.s1"], t["try.s2"], t["try.s3"]].map((step, i) => (
              <li key={step} className="flex gap-5 border-t border-ivory/15 py-4">
                <span className="font-display text-2xl text-gold">{i + 1}</span>
                <span className="self-center text-sm">{step}</span>
              </li>
            ))}
          </ol>
          <ProductLink lang={lang} slug={current.slug} tryOn className="btn btn-light mt-8 w-full sm:w-auto">
            <Icon name="camera" />
            <span>{t["try.cta"]}</span>
          </ProductLink>
        </div>

        <figure className="mx-auto w-full max-w-[21rem] min-w-0">
          <div className="rounded-[2.75rem] border border-ivory/20 bg-ink/20 p-2.5">
            <div className="photo aspect-[9/17] rounded-[2.2rem]">
              <Photo src={photos.tryon} alt={t["try.alt"]} sizes="340px" />
              <div className="viewfinder pointer-events-none !absolute inset-x-6 top-8 bottom-32 text-ivory" aria-hidden="true" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent pt-12 pb-4">
                <p className="mb-3 text-center text-sm" aria-live="polite">{`${t["p.bag"]} ${productName(current, lang)}`}</p>
                <ul className="flex gap-3 overflow-x-auto px-4 py-1 [scrollbar-width:none]" aria-label={t["try.pick"]}>
                  {bags.map((p, i) => (
                    <li key={p.id} className="shrink-0">
                      <button type="button" onClick={() => setPicked(i)} aria-pressed={i === picked} aria-label={productName(p, lang)}
                        className="photo block size-14 cursor-pointer rounded-full ring-offset-2 ring-offset-cocoa transition aria-pressed:ring-2 aria-pressed:ring-ivory">
                        <Photo src={p.main_image} alt="" sizes="56px" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <figcaption className="mt-4 text-center text-xs text-ivory/55">{t["try.note"]}</figcaption>
        </figure>
      </div>
    </section>
  );
}

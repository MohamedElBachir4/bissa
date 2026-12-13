import type { Dict, Locale } from "@/lib/i18n";
import type { StoreProduct } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function Collection({ lang, t, products, intro = true }: { lang: Locale; t: Dict; products: StoreProduct[]; intro?: boolean }) {
  return (
    <section id="collection" className="wrap py-16 lg:py-28">
      {intro && (
      <div className="mb-10 flex flex-col gap-3 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="kicker mb-3">BISSA</p>
          <h2 className="h-display">{t["col.title"]}</h2>
        </div>
        <div className="max-w-sm">
          <p className="font-light text-ink/70">{t["col.text"]}</p>
          <a href={`/${lang}/collection`} className="navlink mt-3 inline-block text-sm text-cocoa">{t["col.all"]}</a>
        </div>
      </div>
      )}
      {products.length === 0 ? (
        <p className="text-sm text-ink/70">{t["col.empty"]}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-16">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} lang={lang} t={t} />
          ))}
        </ul>
      )}
    </section>
  );
}

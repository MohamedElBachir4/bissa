import { formatPrice } from "@/lib/data";
import type { Dict, Locale } from "@/lib/i18n";
import { colorName, productName, type StoreProduct } from "@/lib/types";
import { Icon } from "./Icon";
import { Photo } from "./Photo";
import { ProductLink } from "./ProductLink";

export function ProductCard({ product: p, lang, t }: { product: StoreProduct; lang: Locale; t: Dict }) {
  const names = p.colors.map((c) => colorName(c, lang)).join(lang === "ar" ? "، " : ", ");
  const name = productName(p, lang);

  return (
    <li className="group">
      <article className="card h-full transition-shadow duration-500 hover:shadow-[0_18px_40px_-24px_rgba(122,74,50,0.45)]">
        <div className="photo aspect-[4/5]">
          <Photo src={p.main_image} alt={`${t["p.bag"]} ${name}`} sizes="(min-width:1024px) 22vw, 46vw"
            className="transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
          {p.try_on_enabled && (
            <>
              <span className="absolute start-3 top-3 inline-flex size-8 items-center justify-center rounded-full bg-ivory/92 text-cocoa" title={t["p.try"]}>
                <Icon name="camera" className="size-4" />
              </span>
              <ProductLink lang={lang} slug={p.slug} tryOn aria-label={`${t["p.try"]}: ${name}`}
                className="absolute end-2 bottom-2 inline-flex min-h-10 items-center gap-2 rounded-full bg-ivory/95 px-3 text-xs font-medium text-cocoa transition duration-300 hover:bg-cocoa hover:text-ivory lg:inset-x-3 lg:bottom-3 lg:translate-y-2 lg:justify-center lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100">
                <Icon name="camera" className="size-4" />
                <span>{t["p.try"]}</span>
              </ProductLink>
            </>
          )}
        </div>
        <div className="px-1.5 pt-4 pb-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h3 className="font-display text-xl sm:text-2xl">{name}</h3>
            <p className="text-sm text-cocoa"><bdi>{formatPrice(p.price, t.currency)}</bdi></p>
          </div>
          <ul className="flex gap-1.5 pt-2" aria-label={`${t["p.colors"]}: ${names}`}>
            {p.colors.map((c) => (
              <li key={c.id} className="size-3 rounded-full ring-1 ring-cocoa/20" style={{ background: c.color_code }} title={colorName(c, lang)} />
            ))}
          </ul>
          <ProductLink lang={lang} slug={p.slug} className="navlink mt-2 inline-block self-start text-sm text-cocoa">{t["p.view"]}</ProductLink>
        </div>
      </article>
    </li>
  );
}

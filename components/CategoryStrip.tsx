import type { Dict, Locale } from "@/lib/i18n";
import type { Category } from "@/lib/types";
import { Photo } from "./Photo";

export function CategoryStrip({ lang, t, categories }: { lang: Locale; t: Dict; categories: Category[] }) {
  if (categories.length === 0) return null;
  return (
    <section className="wrap pb-2 lg:pb-6">
      <p className="kicker mb-3">ATELIER</p>
      <h2 className="mb-8 font-display text-3xl lg:text-4xl">{t["cat.title"]}</h2>
      <ul className="grid grid-cols-3 gap-3 lg:gap-6">
        {categories.map((c) => (
          <li key={c.id}>
            <a href={`/${lang}/collection?category=${c.id}`} className="group block">
              <div className="photo aspect-[4/5] sm:aspect-[4/3]">
                {c.image_url && <Photo src={c.image_url} alt="" sizes="30vw" className="transition-transform duration-700 group-hover:scale-105" />}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/55 to-transparent p-3 pt-10 text-sm font-medium text-ivory sm:p-4">
                  {lang === "ar" ? c.name_ar : c.name_fr}
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

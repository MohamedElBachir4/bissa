import { notFound } from "next/navigation";
import { Collection } from "@/components/Collection";
import { getCategories, getProducts } from "@/lib/catalog";
import { dictionaries, isLocale } from "@/lib/i18n";

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { category } = await searchParams;
  const t = dictionaries[lang];
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ categoryId: category }),
  ]);

  return (
    <main className="pb-8">
      <div className="wrap pt-10">
        <p className="kicker">ATELIER</p>
        <h1 className="h-display mt-3">{t["col.all"]}</h1>
        <ul className="mt-6 flex flex-wrap gap-2">
          <li>
            <a href={`/${lang}/collection`} className={`btn min-h-10 px-4 text-xs ${!category ? "btn-ink" : "btn-line"}`}>{t["col.all"]}</a>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <a href={`/${lang}/collection?category=${c.id}`} className={`btn min-h-10 px-4 text-xs ${category === c.id ? "btn-ink" : "btn-line"}`}>
                {lang === "ar" ? c.name_ar : c.name_fr}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <Collection lang={lang} t={t} products={products} intro={false} />
    </main>
  );
}

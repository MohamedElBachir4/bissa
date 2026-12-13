import { notFound } from "next/navigation";
import { BrandStory } from "@/components/BrandStory";
import { CategoryStrip } from "@/components/CategoryStrip";
import { Collection } from "@/components/Collection";
import { FinalCta } from "@/components/FinalCta";
import { Hero } from "@/components/Hero";
import { TryOn } from "@/components/TryOn";
import { WhyBissa } from "@/components/WhyBissa";
import { getCategories, getProducts } from "@/lib/catalog";
import { dictionaries, isLocale } from "@/lib/i18n";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];
  const [featured, categories, all] = await Promise.all([
    getProducts({ featured: true }),
    getCategories(),
    getProducts(),
  ]);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        {t.skip}
      </a>
      <span id="top" />
      <main id="main">
        <Hero t={t} lang={lang} />
        <CategoryStrip lang={lang} t={t} categories={categories} />
        <Collection lang={lang} t={t} products={featured} />
        <TryOn lang={lang} t={t} products={all} />
        <WhyBissa t={t} />
        <BrandStory t={t} />
        <FinalCta t={t} lang={lang} />
      </main>
    </>
  );
}

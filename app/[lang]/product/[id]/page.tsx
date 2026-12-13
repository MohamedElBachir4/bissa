import { notFound } from "next/navigation";
import { ProductBuyBox } from "@/components/ProductBuyBox";
import { getProductBySlug } from "@/lib/catalog";
import { dictionaries, isLocale } from "@/lib/i18n";
import { productName } from "@/lib/types";

export default async function ProductPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const product = await getProductBySlug(id);
  if (!product) notFound();
  const t = dictionaries[lang];

  return (
    <main>
      <ProductBuyBox product={product} lang={lang} t={t} />
    </main>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!isLocale(lang)) return {};
  const product = await getProductBySlug(id);
  if (!product) return {};
  return { title: `${productName(product, lang)} | BISSA` };
}

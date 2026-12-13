import { notFound } from "next/navigation";
import { VirtualTryOn } from "@/components/VirtualTryOn";
import { getProductBySlug, getTryOnProducts } from "@/lib/catalog";
import { dictionaries, isLocale } from "@/lib/i18n";

export default async function TryOnPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!isLocale(lang)) notFound();
  const product = await getProductBySlug(id);
  if (!product || !product.try_on_enabled) notFound();
  const catalog = await getTryOnProducts();
  return (
    <main>
      <VirtualTryOn lang={lang} t={dictionaries[lang]} product={product} catalog={catalog} />
    </main>
  );
}

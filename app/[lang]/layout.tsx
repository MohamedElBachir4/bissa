import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { HtmlLang } from "@/components/HtmlLang";
import { StoreShell } from "@/components/StoreShell";
import { getProducts } from "@/lib/catalog";
import { dictionaries, isLocale, locales } from "@/lib/i18n";

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#f3e8dc" };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = dictionaries[lang];
  return {
    title: t["meta.title"],
    description: t["meta.desc"],
    alternates: { languages: { ar: "/ar", fr: "/fr" } },
  };
}

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const products = await getProducts();

  return (
    <StoreShell lang={lang} t={dictionaries[lang]} products={products}>
      <HtmlLang lang={lang} />
      {children}
    </StoreShell>
  );
}

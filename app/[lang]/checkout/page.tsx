import { notFound } from "next/navigation";
import { CheckoutForm } from "@/components/CheckoutForm";
import { dictionaries, isLocale } from "@/lib/i18n";

export default async function CheckoutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <main>
      <CheckoutForm lang={lang} t={dictionaries[lang]} />
    </main>
  );
}

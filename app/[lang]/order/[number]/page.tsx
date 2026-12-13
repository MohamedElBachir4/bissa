import { notFound } from "next/navigation";
import { formatPrice } from "@/lib/data";
import { dictionaries, isLocale } from "@/lib/i18n";
import { Icon } from "@/components/Icon";

export default async function OrderOkPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string; number: string }>;
  searchParams: Promise<{ total?: string }>;
}) {
  const { lang, number } = await params;
  if (!isLocale(lang)) notFound();
  const t = dictionaries[lang];
  const { total } = await searchParams;
  const amount = total ? Number(total) : null;

  return (
    <main className="wrap max-w-xl py-24 text-center">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-blush text-cocoa">
        <Icon name="check" className="size-8" />
      </span>
      <h1 className="h-display mt-6">{t["ok.title"]}</h1>
      <p className="mt-4 font-light text-ink/70">{t["ok.text"]}</p>
      <div className="mt-8 rounded-[1.6rem] bg-ivory px-6 py-8">
        <p className="text-sm text-ink/55">{t["ok.number"]}</p>
        <p dir="ltr" className="font-display mt-1 text-2xl tracking-wide">{number}</p>
        {amount != null && !Number.isNaN(amount) && (
          <p className="mt-4 text-cocoa"><bdi>{t["ok.total"]}: {formatPrice(amount, t.currency)}</bdi></p>
        )}
      </div>
      <a href={`/${lang}`} className="btn btn-ink mt-10">{t["ok.home"]}</a>
    </main>
  );
}

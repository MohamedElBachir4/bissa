import { photos } from "@/lib/data";
import type { Dict, Locale } from "@/lib/i18n";
import { Photo } from "./Photo";

export function FinalCta({ t, lang }: { t: Dict; lang: Locale }) {
  return (
    <section className="wrap pb-16 lg:pb-24">
      <div className="grid overflow-hidden rounded-[2rem] bg-blush lg:grid-cols-2">
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center lg:py-28">
          <p className="kicker">{t.slogan}</p>
          <h2 className="h-display mt-4 max-w-lg">{t["cta.title"]}</h2>
          <p className="mt-5 font-light text-ink/75">{t["cta.text"]}</p>
          <a href={`/${lang}/collection`} className="btn btn-ink mt-9 min-w-52">{t["cta.btn"]}</a>
        </div>
        <div className="photo min-h-[22rem] rounded-none lg:min-h-[28rem]">
          <Photo src={photos.cta} alt={t["cta.alt"]} sizes="(min-width:1024px) 50vw, 100vw" />
        </div>
      </div>
    </section>
  );
}

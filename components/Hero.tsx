import { photos } from "@/lib/data";
import type { Dict, Locale } from "@/lib/i18n";
import { Icon } from "./Icon";
import { Photo } from "./Photo";

export function Hero({ t, lang }: { t: Dict; lang: Locale }) {
  return (
    <section className="relative overflow-hidden">
      <span className="blob -start-16 top-24 size-56 lg:size-80" aria-hidden="true" />
      <span className="blob end-[-4rem] bottom-10 size-40 bg-gold/30 lg:hidden" aria-hidden="true" />
      <div className="grid lg:min-h-[min(calc(100svh-5.25rem),52rem)] lg:grid-cols-[5fr_6fr]">
        <div className="order-2 flex items-center px-5 py-12 sm:px-8 lg:order-1 lg:px-12 xl:px-20">
          <div className="rise max-w-xl">
            <p className="kicker">{t["hero.kicker"]}</p>
            <h1 className="h-display mt-4 !text-[clamp(2.45rem,5.2vw,4.85rem)]">{t["hero.title"]}</h1>
            <p className="mt-6 max-w-md font-light leading-8 text-ink/75">{t["hero.text"]}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="#try-on" className="btn btn-try viewfinder order-1 sm:order-2">
                <Icon name="camera" />
                <span>{t["hero.try"]}</span>
              </a>
              <a href={`/${lang}/collection`} className="btn btn-ink order-2 sm:order-1">{t["hero.shop"]}</a>
            </div>
          </div>
        </div>
        <div className="relative order-1 px-5 pt-6 sm:px-8 lg:order-2 lg:flex lg:items-end lg:px-12 lg:pt-10 lg:pb-10">
          <div className="photo h-[58svh] min-h-80 w-full lg:h-[min(46rem,calc(100svh-7rem))]">
            <Photo src={photos.hero} alt={t["hero.alt"]} sizes="(min-width:1024px) 55vw, 100vw" preload />
            <div className="viewfinder hero-focus pointer-events-none !absolute inset-5 text-ivory [--l:2.5rem] lg:inset-8" aria-hidden="true" />
            <p className="absolute start-5 bottom-5 flex items-center gap-2 rounded-full bg-ivory/92 px-4 py-2 text-sm text-cocoa backdrop-blur lg:start-8 lg:bottom-8">
              <Icon name="camera" className="size-4" />
              <span>{t.slogan}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

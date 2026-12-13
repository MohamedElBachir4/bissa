import { photos } from "@/lib/data";
import type { Dict } from "@/lib/i18n";
import { Photo } from "./Photo";

export function BrandStory({ t }: { t: Dict }) {
  return (
    <section id="story" className="relative overflow-hidden">
      <span className="blob -end-24 top-20 size-72 bg-blush" aria-hidden="true" />
      <div className="wrap grid items-center gap-10 py-20 lg:grid-cols-12 lg:py-28">
        <div className="photo aspect-[4/5] lg:col-span-5">
          <Photo src={photos.story} alt={t["story.alt"]} sizes="(min-width:1024px) 40vw, 100vw" />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="kicker">BISSA</p>
          <h2 className="h-display mt-4">{t["story.title"]}</h2>
          <p className="mt-8 max-w-lg font-light leading-8 text-ink/75">{t["story.text"]}</p>
        </div>
      </div>
    </section>
  );
}

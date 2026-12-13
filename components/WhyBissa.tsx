import type { Dict } from "@/lib/i18n";
import { Icon, type IconName } from "./Icon";

export function WhyBissa({ t }: { t: Dict }) {
  const items: [IconName, string, string][] = [
    ["camera", t["why.1t"], t["why.1d"]],
    ["sparkle", t["why.2t"], t["why.2d"]],
    ["truck", t["why.3t"], t["why.3d"]],
    ["cash", t["why.4t"], t["why.4d"]],
  ];

  return (
    <section className="bg-sand/70">
      <div className="wrap py-20 lg:py-24">
        <p className="kicker text-center">BISSA</p>
        <h2 className="h-display mt-3 text-center">{t["why.title"]}</h2>
        <ul className="mt-14 grid grid-cols-2 gap-4 text-center lg:grid-cols-4 lg:gap-6">
          {items.map(([icon, title, text]) => (
            <li key={icon} className="rounded-[1.6rem] bg-ivory px-4 py-8">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-blush text-cocoa">
                <Icon name={icon} className="size-6" />
              </span>
              <h3 className="mt-5 font-medium">{title}</h3>
              <p className="mx-auto mt-2 max-w-60 text-sm font-light leading-7 text-ink/70">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

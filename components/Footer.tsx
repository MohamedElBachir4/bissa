import { site } from "@/lib/data";
import type { Dict, Locale } from "@/lib/i18n";
import { Icon } from "./Icon";
import { navLinks } from "./navigation";
import { Wordmark } from "./Wordmark";

export function Footer({ t, lang }: { t: Dict; lang: Locale }) {
  const { phone, email, instagram, facebook } = site.contact;
  const heading = "mb-4 text-sm font-semibold text-gold";

  return (
    <footer id="contact" className="bg-cocoa text-ivory">
      <div className="wrap pt-16 pb-8 lg:pt-24">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <a href={`/${lang}`} className="inline-block" aria-label="Bissa">
              <Wordmark className="h-14 max-w-[13rem] sm:h-16 sm:max-w-[16rem]" onDark />
            </a>
            <p className="kicker mt-5">{t.slogan}</p>
            <p className="mt-3 max-w-sm text-sm leading-7 text-ivory/70">{t["f.about"]}</p>
          </div>
          <nav>
            <h2 className={heading}>{t["f.nav"]}</h2>
            <ul className="space-y-3 text-sm">
              {navLinks(t, lang).map((l) => (
                <li key={l.href}><a className="navlink" href={l.href}>{l.label}</a></li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className={heading}>{t["f.contact"]}</h2>
            <ul className="space-y-3 text-sm">
              <li><a dir="ltr" className="navlink inline-block" href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</a></li>
              <li><a dir="ltr" className="navlink inline-block break-all" href={`mailto:${email}`}>{email}</a></li>
              <li className="text-ivory/65">{t["f.cod"]}</li>
            </ul>
          </div>
          <div>
            <h2 className={heading}>{t["f.follow"]}</h2>
            <div className="-ms-1.5 flex">
              <a href={instagram} className="icon-btn hover:bg-ivory/10" target="_blank" rel="noopener" aria-label="Instagram"><Icon name="instagram" className="size-6" /></a>
              <a href={facebook} className="icon-btn hover:bg-ivory/10" target="_blank" rel="noopener" aria-label="Facebook"><Icon name="facebook" className="size-6" /></a>
            </div>
          </div>
        </div>
        <p className="mt-16 border-t border-ivory/15 pt-6 text-xs text-ivory/55">© {new Date().getFullYear()} BISSA. {t["f.rights"]}</p>
      </div>
    </footer>
  );
}

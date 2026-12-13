import type { Dict, Locale } from "@/lib/i18n";

export const navLinks = (t: Dict, lang: Locale) => [
  { href: `/${lang}`, label: t["nav.home"] },
  { href: `/${lang}/collection`, label: t["nav.collection"] },
  { href: `/${lang}#story`, label: t["nav.about"] },
  { href: `/${lang}#contact`, label: t["nav.contact"] },
];

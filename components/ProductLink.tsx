"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import type { Locale } from "@/lib/i18n";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { lang: Locale; slug: string; tryOn?: boolean };

export function ProductLink({ lang, slug, tryOn, ...props }: Props) {
  const href = tryOn ? `/${lang}/try-on/${slug}` : `/${lang}/product/${slug}`;
  return <Link {...props} href={href} />;
}

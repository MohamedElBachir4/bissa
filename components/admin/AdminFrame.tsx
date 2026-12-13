"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Toast } from "@/components/Toast";
import { Wordmark } from "@/components/Wordmark";
import { adminCopy } from "@/lib/i18n";
import { createBrowserSupabase } from "@/lib/supabase/client";

type Lang = "ar" | "fr";

export function AdminFrame({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const isLogin = path === "/admin/login";
  const [ready, setReady] = useState(isLogin);
  const [lang, setLang] = useState<Lang>("ar");
  const [notice, setNotice] = useState<string | null>(null);
  const a = adminCopy[lang];

  useEffect(() => {
    const stored = localStorage.getItem("bissa-admin-lang");
    if (stored === "fr" || stored === "ar") setLang(stored);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    if (isLogin) return;
    const supabase = createBrowserSupabase();
    if (!supabase) {
      router.replace("/admin/login");
      return;
    }
    let cancelled = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        router.replace("/admin/login");
        return;
      }
      const { data } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
      if (cancelled) return;
      if (!data) {
        await supabase.auth.signOut();
        router.replace("/admin/login");
        return;
      }
      setReady(true);
      channel = supabase
        .channel("orders-admin")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, () => {
          setNotice(a.newOrder);
        })
        .subscribe((status) => {
          if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            setNotice(lang === "ar" ? "تعذّر الاشتراك في الطلبات الجديدة" : "Realtime indisponible");
          }
        });
    })();
    return () => {
      cancelled = true;
      if (channel) supabase.removeChannel(channel);
    };
  }, [isLogin, router, a.newOrder, lang]);

  const nav = [
    ["/admin", a.overview],
    ["/admin/products", a.products],
    ["/admin/categories", a.categories],
    ["/admin/orders", a.orders],
    ["/admin/customers", a.customers],
    ["/admin/inventory", a.inventory],
  ] as const;

  const isActive = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

  if (isLogin) return <>{children}</>;
  if (!ready) {
    return (
      <div className="grid min-h-dvh place-items-center bg-paper">
        <Wordmark className="h-10 max-w-[10rem] opacity-50" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-20 border-b border-cocoa/10 bg-ivory/90 backdrop-blur-md">
        <div className="wrap flex h-[4.25rem] items-center justify-between lg:h-20">
          <Link href="/admin" className="flex items-center gap-3" aria-label="Bissa">
            <Wordmark className="h-9 max-w-[9rem]" />
            <span className="hidden text-[11px] tracking-[0.2em] text-gold sm:inline">ATELIER</span>
          </Link>
          <div className="flex items-center gap-1">
            <button type="button" className="icon-btn text-xs font-semibold" onClick={() => {
              const next = lang === "ar" ? "fr" : "ar";
              setLang(next);
              localStorage.setItem("bissa-admin-lang", next);
            }}>{a.lang}</button>
            <button type="button" className="px-3 text-sm text-ink/60 hover:text-ink" onClick={async () => {
              await createBrowserSupabase()?.auth.signOut();
              router.replace("/admin/login");
            }}>{a.out}</button>
          </div>
        </div>
        <nav className="wrap flex gap-1 overflow-x-auto pb-3">
          {nav.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm transition-colors ${isActive(href) ? "bg-cocoa text-ivory" : "text-ink/70 hover:bg-sand hover:text-ink"}`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>
      {notice && (
        <div className="bg-cocoa text-paper">
          <div className="wrap flex items-center justify-between py-3 text-sm">
            <span>{notice}</span>
            <button type="button" className="icon-btn text-paper" onClick={() => setNotice(null)} aria-label="close">×</button>
          </div>
        </div>
      )}
      <div className="wrap py-10 lg:py-14">{children}</div>
      <Toast />
    </div>
  );
}

"use client";

import { useMemo, useRef, useState } from "react";
import { placeOrder } from "@/app/actions/order";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/data";
import type { Dict, Locale } from "@/lib/i18n";
import { wilayas } from "@/lib/wilayas";
import { showToast } from "./Toast";
import { Photo } from "./Photo";

const phoneRe = /^(?:\+213|0)[5-7]\d{8}$/;

export function CheckoutForm({ lang, t }: { lang: Locale; t: Dict }) {
  const { lines, clear } = useCart();
  const [step, setStep] = useState<1 | 2>(1);
  const [sending, setSending] = useState(false);
  const idempotency = useRef(crypto.randomUUID());
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    wilaya: "",
    city: "",
    address: "",
    notes: "",
  });

  const subtotal = useMemo(() => lines.reduce((n, l) => n + l.unitPrice * l.quantity, 0), [lines]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const field = "field";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName.trim() || !form.wilaya || !form.city.trim() || form.address.trim().length < 6) {
      showToast(t["chk.required"]);
      return;
    }
    if (!phoneRe.test(form.phone.replace(/\s/g, ""))) {
      showToast(t["chk.phoneerr"]);
      return;
    }
    setSending(true);
    const result = await placeOrder({
      fullName: form.fullName,
      phone: form.phone,
      wilaya: form.wilaya,
      city: form.city,
      address: form.address,
      notes: form.notes,
      items: lines.map((l) => ({ productId: l.productId, colorId: l.colorId, quantity: l.quantity })),
      idempotencyKey: idempotency.current,
    });
    setSending(false);
    if (!result.ok) {
      showToast(result.error === "noconfig" ? t["chk.noconfig"] : t["chk.err"]);
      return;
    }
    clear();
    window.location.href = `/${lang}/order/${result.orderNumber}?total=${result.total}`;
  }

  if (lines.length === 0) {
    return (
      <div className="wrap py-24 text-center">
        <p className="kicker">BISSA</p>
        <h1 className="h-display mt-3">{t["c.empty"]}</h1>
        <p className="mt-4 text-ink/70">{t["c.hint"]}</p>
        <a href={`/${lang}/collection`} className="btn btn-ink mt-8">{t["hero.shop"]}</a>
      </div>
    );
  }

  return (
    <div className="wrap max-w-3xl py-12 lg:py-20">
      <p className="kicker">{t["chk.cod"]}</p>
      <h1 className="h-display mt-3">{t["chk.title"]}</h1>
      <p className="mt-4 text-sm text-ink/60">{step === 1 ? t["chk.step1"] : t["chk.step2"]} — 2/2</p>

      {step === 1 && (
        <>
          <ul className="mt-10 divide-y divide-cocoa/10 rounded-[1.6rem] bg-ivory px-4">
            {lines.map((l) => (
              <li key={`${l.productId}-${l.colorId}`} className="flex items-center gap-4 py-4">
                <span className="photo h-20 w-16"><Photo src={l.image} alt="" sizes="64px" /></span>
                <div className="flex-1">
                  <p className="font-display text-xl">{lang === "ar" ? l.name_ar : l.name_fr}</p>
                  <p className="text-xs text-ink/60">{lang === "ar" ? l.colorNameAr : l.colorNameFr} × {l.quantity}</p>
                </div>
                <bdi className="text-sm">{formatPrice(l.unitPrice * l.quantity, t.currency)}</bdi>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex justify-between font-medium">
            <span>{t["c.subtotal"]}</span>
            <bdi>{formatPrice(subtotal, t.currency)}</bdi>
          </p>
          <button type="button" className="btn btn-ink mt-8" onClick={() => setStep(2)}>{t["chk.next"]}</button>
        </>
      )}

      {step === 2 && (
        <form className="mt-10 space-y-5 rounded-[1.6rem] bg-ivory p-6 lg:p-8" onSubmit={submit}>
          <label className="admin-label">{t["chk.name"]}
            <input required className={field} value={form.fullName} onChange={set("fullName")} autoComplete="name" />
          </label>
          <label className="admin-label">{t["chk.phone"]}
            <input required dir="ltr" className={field} value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="05xxxxxxxx" />
          </label>
          <label className="admin-label">{t["chk.wilaya"]}
            <select required className={field} value={form.wilaya} onChange={set("wilaya")}>
              <option value=""></option>
              {wilayas.map(([code, ar, fr]) => (
                <option key={code} value={`${code} ${lang === "ar" ? ar : fr}`}>
                  {code} — {lang === "ar" ? ar : fr}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-label">{t["chk.city"]}
            <input required className={field} value={form.city} onChange={set("city")} />
          </label>
          <label className="admin-label">{t["chk.address"]}
            <textarea required rows={3} className={field} value={form.address} onChange={set("address")} />
          </label>
          <label className="admin-label">{t["chk.notes"]}
            <textarea rows={2} className={field} value={form.notes} onChange={set("notes")} />
          </label>
          <p className="text-sm">{t["chk.pay"]}: {t["chk.cod"]}</p>
          <p className="font-medium"><bdi>{formatPrice(subtotal, t.currency)}</bdi></p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-line" onClick={() => setStep(1)}>{t["chk.back"]}</button>
            <button type="submit" disabled={sending} className="btn btn-ink">
              {sending ? t["chk.sending"] : t["chk.submit"]}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

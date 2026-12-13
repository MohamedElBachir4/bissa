"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Wordmark } from "@/components/Wordmark";
import { adminCopy } from "@/lib/i18n";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export default function AdminLoginPage() {
  const router = useRouter();
  const a = adminCopy.ar;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!isSupabaseConfigured()) {
      setError("أضيفي NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_ANON_KEY");
      return;
    }
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError || !data.user) {
      setError(a.err);
      return;
    }
    const { data: admin } = await supabase.from("admin_users").select("user_id").eq("user_id", data.user.id).maybeSingle();
    if (!admin) {
      await supabase.auth.signOut();
      setError(a.err);
      return;
    }
    router.replace("/admin");
  }

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden bg-cocoa text-ivory lg:flex lg:flex-col lg:justify-between lg:p-14">
        <Wordmark className="h-14 max-w-[14rem]" onDark />
        <div>
          <p className="text-sm tracking-[0.2em] text-gold">ATELIER</p>
          <p className="font-display mt-4 max-w-sm text-4xl leading-snug">جرّبيها قبل أن تطلبيها</p>
        </div>
        <p className="text-xs text-ivory/45">لوحة الإدارة</p>
      </div>
      <div className="flex flex-col justify-center bg-paper px-6 py-16 sm:px-12 lg:px-20">
        <Wordmark className="h-12 max-w-[12rem] lg:hidden" />
        <h1 className="font-display mt-8 text-4xl">{a.login}</h1>
        <p className="mt-3 text-sm text-ink/55">الدخول مخصّص لإدارة الطلبات والمنتجات.</p>
        <form className="mt-10 max-w-sm space-y-7" onSubmit={onSubmit}>
          <label className="admin-label">{a.email}
            <input className="admin-field" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="admin-label">{a.password}
            <input className="admin-field" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="text-sm text-cocoa">{error}</p>}
          <button className="btn btn-ink w-full" type="submit">{a.submit}</button>
        </form>
      </div>
    </main>
  );
}

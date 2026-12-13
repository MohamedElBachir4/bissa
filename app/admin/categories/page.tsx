"use client";

import { useEffect, useState } from "react";
import { PageHead } from "@/components/admin/ui";
import { adminCopy } from "@/lib/i18n";
import { createBrowserSupabase } from "@/lib/supabase/client";

type Row = { id: string; name_ar: string; name_fr: string; image_url: string | null; sort_order: number; is_active: boolean };

const blank = { name_ar: "", name_fr: "", image_url: "", sort_order: 0, is_active: true };

export default function AdminCategories() {
  const a = adminCopy.ar;
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);

  async function load() {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const { data } = await supabase.from("categories").select("*").order("sort_order");
    setRows((data as Row[]) ?? []);
  }

  useEffect(() => { void load(); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const payload = { ...form, image_url: form.image_url || null };
    if (editing) await supabase.from("categories").update(payload).eq("id", editing);
    else await supabase.from("categories").insert(payload);
    setForm(blank);
    setEditing(null);
    void load();
  }

  async function remove(id: string) {
    if (!confirm(a.delete + "?")) return;
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    await supabase.from("categories").delete().eq("id", id);
    void load();
  }

  return (
    <div>
      <PageHead title={a.categories} />
      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        <form className="admin-panel h-fit space-y-5 p-6" onSubmit={save}>
          <label className="admin-label">الاسم بالعربية<input className="admin-field" required value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} /></label>
          <label className="admin-label">Nom FR<input className="admin-field" required value={form.name_fr} onChange={(e) => setForm({ ...form, name_fr: e.target.value })} /></label>
          <label className="admin-label">صورة<input className="admin-field" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} /></label>
          <label className="admin-label">الترتيب<input className="admin-field" type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> {a.active}</label>
          <button className="btn btn-ink w-full" type="submit">{editing ? a.save : a.addCategory}</button>
        </form>
        <ul className="admin-panel divide-y divide-ink/10">
          {rows.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 px-5 py-4 text-sm">
              <span className="flex-1">
                <span className="block font-medium">{c.name_ar}</span>
                <span className="text-xs text-ink/45">{c.name_fr}</span>
              </span>
              <button type="button" className="text-xs hover:text-cocoa" onClick={() => { setEditing(c.id); setForm({ name_ar: c.name_ar, name_fr: c.name_fr, image_url: c.image_url ?? "", sort_order: c.sort_order, is_active: c.is_active }); }}>تعديل</button>
              <button type="button" className="text-xs text-ink/40 hover:text-cocoa" onClick={() => remove(c.id)}>{a.delete}</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHead } from "@/components/admin/ui";
import { formatPrice } from "@/lib/data";
import { adminCopy } from "@/lib/i18n";
import { createBrowserSupabase } from "@/lib/supabase/client";

type Row = { id: string; slug: string; name_ar: string; name_fr: string; price: number; stock_quantity: number; is_active: boolean; try_on_enabled: boolean };

export default function AdminProducts() {
  const a = adminCopy.ar;
  const [rows, setRows] = useState<Row[]>([]);

  async function load() {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const { data } = await supabase.from("products").select("id, slug, name_ar, name_fr, price, stock_quantity, is_active, try_on_enabled").order("created_at", { ascending: false });
    setRows((data as Row[]) ?? []);
  }

  useEffect(() => { void load(); }, []);

  async function toggle(id: string, field: "is_active" | "try_on_enabled", value: boolean) {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    await supabase.from("products").update({ [field]: value }).eq("id", id);
    void load();
  }

  async function remove(id: string) {
    if (!confirm(a.delete + "?")) return;
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    await supabase.from("products").delete().eq("id", id);
    void load();
  }

  async function setStock(id: string, stock_quantity: number) {
    const qty = Math.max(0, Math.floor(stock_quantity));
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    await supabase.from("products").update({ stock_quantity: qty }).eq("id", id);
    // Keep color quantities usable for checkout (color qty 0 blocks create_order).
    const { data: colors } = await supabase.from("product_colors").select("id, available_quantity").eq("product_id", id);
    for (const c of colors ?? []) {
      if ((c.available_quantity ?? 0) <= 0 && qty > 0) {
        await supabase.from("product_colors").update({ available_quantity: qty }).eq("id", c.id);
      }
    }
    void load();
  }

  async function syncColorStock() {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const { data } = await supabase
      .from("products")
      .select("id, stock_quantity, product_colors(id, available_quantity)");
    for (const p of data ?? []) {
      const stock = Number(p.stock_quantity) || 0;
      const colors = (p.product_colors as { id: string; available_quantity: number }[] | null) ?? [];
      for (const c of colors) {
        if (c.available_quantity <= 0 && stock > 0) {
          await supabase.from("product_colors").update({ available_quantity: stock }).eq("id", c.id);
        }
      }
    }
    void load();
  }

  return (
    <div>
      <PageHead
        title={a.products}
        action={
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-line" onClick={() => void syncColorStock()}>مزامنة الألوان</button>
            <Link href="/admin/products/new" className="btn btn-ink">{a.addProduct}</Link>
          </div>
        }
      />
      <div className="admin-panel overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-ink/10 bg-sand/40">
            <tr>
              <th className="admin-th ps-5">AR / FR</th>
              <th className="admin-th">DZD</th>
              <th className="admin-th">{a.inventory}</th>
              <th className="admin-th">{a.active}</th>
              <th className="admin-th">{a.tryOn}</th>
              <th className="admin-th" />
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-ink/10 last:border-0 hover:bg-sand/30">
                <td className="admin-td ps-5">
                  <Link href={`/admin/products/${p.id}`} className="font-medium hover:text-cocoa">{p.name_ar}</Link>
                  <span className="mt-0.5 block text-xs text-ink/45">{p.name_fr}</span>
                </td>
                <td className="admin-td"><bdi>{formatPrice(Number(p.price), "دج")}</bdi></td>
                <td className={`admin-td ${p.stock_quantity <= 5 ? "text-cocoa" : ""}`}>
                  <input
                    type="number"
                    min={0}
                    className="admin-field w-20 py-1"
                    defaultValue={p.stock_quantity}
                    key={`${p.id}-${p.stock_quantity}`}
                    onBlur={(e) => {
                      const next = Number(e.target.value);
                      if (!Number.isFinite(next) || next === p.stock_quantity) return;
                      void setStock(p.id, next);
                    }}
                  />
                </td>
                <td className="admin-td">
                  <input type="checkbox" checked={p.is_active} onChange={(e) => toggle(p.id, "is_active", e.target.checked)} />
                </td>
                <td className="admin-td">
                  <input type="checkbox" checked={p.try_on_enabled} onChange={(e) => toggle(p.id, "try_on_enabled", e.target.checked)} />
                </td>
                <td className="admin-td pe-5">
                  <button type="button" className="text-xs text-ink/45 hover:text-cocoa" onClick={() => remove(p.id)}>{a.delete}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

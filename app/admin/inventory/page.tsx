"use client";

import { useEffect, useState } from "react";
import { PageHead } from "@/components/admin/ui";
import { adminCopy } from "@/lib/i18n";
import { createBrowserSupabase } from "@/lib/supabase/client";

type Row = { id: string; name_ar: string; name_fr: string; stock_quantity: number };

export default function InventoryPage() {
  const a = adminCopy.ar;
  const [rows, setRows] = useState<Row[]>([]);

  async function load() {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const { data } = await supabase.from("products").select("id, name_ar, name_fr, stock_quantity").order("stock_quantity");
    setRows((data as Row[]) ?? []);
  }

  useEffect(() => { void load(); }, []);

  async function update(id: string, stock_quantity: number) {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    await supabase.from("products").update({ stock_quantity }).eq("id", id);
    void load();
  }

  return (
    <div>
      <PageHead title={a.inventory} />
      <p className="mb-6 text-sm text-ink/50">{a.lowStock}: ≤ 5</p>
      <ul className="admin-panel divide-y divide-ink/10">
        {rows.map((p) => (
          <li key={p.id} className="flex items-center gap-4 px-5 py-4 lg:px-6">
            <span className="flex-1">
              <span className="block font-medium">{p.name_ar}</span>
              <span className="text-xs text-ink/45">{p.name_fr}</span>
            </span>
            {p.stock_quantity <= 5 && <span className="admin-badge bg-gold/20 text-cocoa">{a.lowStock}</span>}
            <input
              className="w-20 border-b border-ink/20 bg-transparent py-1 text-center outline-none focus:border-ink"
              type="number"
              min={0}
              defaultValue={p.stock_quantity}
              onBlur={(e) => {
                const n = Number(e.target.value);
                if (n !== p.stock_quantity && n >= 0) void update(p.id, n);
              }}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

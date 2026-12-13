"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHead, StatusBadge } from "@/components/admin/ui";
import { adminCopy } from "@/lib/i18n";
import { createBrowserSupabase } from "@/lib/supabase/client";
import type { Customer, Order } from "@/lib/types";

export default function AdminCustomers() {
  const a = adminCopy.ar;
  const [rows, setRows] = useState<(Customer & { orders?: Order[] })[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    void supabase.from("customers").select("*, orders ( id, order_number, total_amount, status, created_at )").order("created_at", { ascending: false })
      .then(({ data }) => setRows((data as (Customer & { orders?: Order[] })[]) ?? []));
  }, []);

  return (
    <div>
      <PageHead title={a.customers} />
      <ul className="space-y-3">
        {rows.map((c) => (
          <li key={c.id} className="admin-panel">
            <button type="button" className="w-full p-5 text-start lg:p-6" onClick={() => setOpen(open === c.id ? null : c.id)}>
              <p className="font-medium">{c.full_name}</p>
              <p className="mt-1 text-sm text-ink/50" dir="ltr">{c.phone} — {c.wilaya}</p>
            </button>
            {open === c.id && (
              <div className="border-t border-ink/10 px-5 pb-5 text-sm lg:px-6">
                <p className="pt-4 text-ink/70">{c.city}</p>
                <p className="text-ink/70">{c.full_address}</p>
                <p className="mt-5 text-xs tracking-wide text-ink/45">{a.history}</p>
                <ul className="mt-2 space-y-2">
                  {(c.orders ?? []).map((o) => (
                    <li key={o.id} className="flex items-center justify-between gap-3">
                      <Link className="hover:text-cocoa" href={`/admin/orders/${o.id}`}>{o.order_number}</Link>
                      <StatusBadge status={o.status} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

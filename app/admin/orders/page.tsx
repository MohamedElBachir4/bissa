"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHead, StatusBadge } from "@/components/admin/ui";
import { formatPrice } from "@/lib/data";
import { adminCopy } from "@/lib/i18n";
import { createBrowserSupabase } from "@/lib/supabase/client";
import type { OrderStatus } from "@/lib/types";

type Row = { id: string; order_number: string; total_amount: number; status: OrderStatus; created_at: string; customers: { full_name: string; phone: string } | null };

export default function AdminOrders() {
  const a = adminCopy.ar;
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    void supabase
      .from("orders")
      .select("id, order_number, total_amount, status, created_at, customers ( full_name, phone )")
      .order("created_at", { ascending: false })
      .then(({ data }) => setRows((data as unknown as Row[]) ?? []));
  }, []);

  return (
    <div>
      <PageHead title={a.orders} />
      <div className="admin-panel overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-ink/10 bg-sand/40">
            <tr>
              <th className="admin-th ps-5">N°</th>
              <th className="admin-th">{a.customers}</th>
              <th className="admin-th">{a.status}</th>
              <th className="admin-th">DZD</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id} className="border-b border-ink/10 last:border-0 hover:bg-sand/30">
                <td className="admin-td ps-5">
                  <Link className="font-medium hover:text-cocoa" href={`/admin/orders/${o.id}`}>{o.order_number}</Link>
                </td>
                <td className="admin-td">
                  {o.customers?.full_name}
                  <span className="mt-0.5 block text-xs text-ink/45" dir="ltr">{o.customers?.phone}</span>
                </td>
                <td className="admin-td"><StatusBadge status={o.status} /></td>
                <td className="admin-td pe-5"><bdi>{formatPrice(Number(o.total_amount), "دج")}</bdi></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

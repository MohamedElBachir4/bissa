"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHead } from "@/components/admin/ui";
import { adminCopy } from "@/lib/i18n";
import { createBrowserSupabase } from "@/lib/supabase/client";

export default function AdminHome() {
  const a = adminCopy.ar;
  const [stats, setStats] = useState({ orders: 0, pending: 0, confirmed: 0, delivered: 0, products: 0, low: 0 });

  useEffect(() => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    (async () => {
      const [orders, products] = await Promise.all([
        supabase.from("orders").select("status"),
        supabase.from("products").select("stock_quantity"),
      ]);
      const os = orders.data ?? [];
      const ps = products.data ?? [];
      setStats({
        orders: os.length,
        pending: os.filter((o) => o.status === "pending").length,
        confirmed: os.filter((o) => o.status === "confirmed").length,
        delivered: os.filter((o) => o.status === "delivered").length,
        products: ps.length,
        low: ps.filter((p) => (p.stock_quantity ?? 0) <= 5).length,
      });
    })();
  }, []);

  const cards = [
    [a.totalOrders, stats.orders, "/admin/orders", ""],
    [a.pending, stats.pending, "/admin/orders", "text-cocoa"],
    [a.confirmed, stats.confirmed, "/admin/orders", ""],
    [a.completed, stats.delivered, "/admin/orders", ""],
    [a.totalProducts, stats.products, "/admin/products", ""],
    [a.lowStock, stats.low, "/admin/inventory", stats.low > 0 ? "text-cocoa" : ""],
  ] as const;

  return (
    <div>
      <PageHead title={a.overview} />
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5">
        {cards.map(([label, n, href, tone]) => (
          <li key={label}>
            <Link href={href} className="admin-panel block p-6 transition-colors hover:border-ink/25 lg:p-8">
              <p className="text-xs tracking-wide text-ink/50">{label}</p>
              <p className={`font-display mt-3 text-4xl lg:text-5xl ${tone}`}>{n}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

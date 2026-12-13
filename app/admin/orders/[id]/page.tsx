"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHead, StatusBadge } from "@/components/admin/ui";
import { showToast } from "@/components/Toast";
import { formatPrice } from "@/lib/data";
import { adminCopy } from "@/lib/i18n";
import { createBrowserSupabase } from "@/lib/supabase/client";
import type { Order, OrderItem, OrderStatus } from "@/lib/types";

const statuses: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const a = adminCopy.ar;
  const [order, setOrder] = useState<Order | null>(null);

  async function load() {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const { data } = await supabase
      .from("orders")
      .select("*, customers (*), order_items (*)")
      .eq("id", id)
      .single();
    setOrder(data as Order);
  }

  useEffect(() => { void load(); }, [id]);

  async function setStatus(status: OrderStatus) {
    const supabase = createBrowserSupabase();
    if (!supabase || !order) return;
    const { error } = await supabase.from("orders").update({ status }).eq("id", order.id);
    if (error) {
      showToast(error.message);
      return;
    }
    showToast(status);
    void load();
  }

  if (!order) return <p className="text-ink/40">…</p>;
  const customer = order.customers;
  const items = (order.order_items ?? []) as OrderItem[];

  return (
    <div className="max-w-4xl">
      <PageHead title={order.order_number} action={<Link href="/admin/orders" className="text-sm text-ink/50 hover:text-ink">{a.orders}</Link>} />
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <section className="admin-panel p-6 lg:p-8">
          <div className="flex items-center justify-between gap-3">
            <StatusBadge status={order.status} />
            <label className="admin-label m-0 w-44">{a.status}
              <select className="admin-field" value={order.status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
                {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
          </div>
          <ul className="mt-8 divide-y divide-ink/10">
            {items.map((it) => (
              <li key={it.id} className="flex justify-between gap-4 py-3 text-sm">
                <span>{it.product_name} {it.selected_color ? `· ${it.selected_color}` : ""} × {it.quantity}</span>
                <bdi>{formatPrice(Number(it.subtotal), "دج")}</bdi>
              </li>
            ))}
          </ul>
          <p className="mt-6 flex justify-between border-t border-ink/10 pt-4 font-medium">
            <span>{a.orders}</span>
            <bdi>{formatPrice(Number(order.total_amount), "دج")}</bdi>
          </p>
        </section>
        <aside className="admin-panel h-fit p-6 lg:p-8">
          <p className="admin-label">{a.customers}</p>
          {customer && (
            <div className="mt-4 space-y-2 text-sm">
              <p className="font-medium">{customer.full_name}</p>
              <p dir="ltr">{customer.phone}</p>
              <p className="text-ink/70">{customer.wilaya} — {customer.city}</p>
              <p className="text-ink/70">{customer.full_address}</p>
            </div>
          )}
          {order.notes && <p className="mt-6 border-t border-ink/10 pt-4 text-sm text-ink/60">{order.notes}</p>}
        </aside>
      </div>
    </div>
  );
}

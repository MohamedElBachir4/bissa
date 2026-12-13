"use server";

import { createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type OrderPayload = {
  fullName: string;
  phone: string;
  wilaya: string;
  city: string;
  address: string;
  notes: string;
  items: { productId: string; colorId: string | null; quantity: number }[];
  idempotencyKey: string;
};

export type OrderResult =
  | { ok: true; orderNumber: string; total: number }
  | { ok: false; error: "noconfig" | "invalid" | "stock" | "unknown" };

export async function placeOrder(payload: OrderPayload): Promise<OrderResult> {
  if (!isSupabaseConfigured()) return { ok: false, error: "noconfig" };
  const supabase = await createServerSupabase();
  if (!supabase) return { ok: false, error: "noconfig" };

  const { data, error } = await supabase.rpc("create_order", {
    p_full_name: payload.fullName.trim(),
    p_phone: payload.phone.replace(/\s/g, ""),
    p_wilaya: payload.wilaya.trim(),
    p_city: payload.city.trim(),
    p_full_address: payload.address.trim(),
    p_notes: payload.notes.trim(),
    p_items: payload.items.map((i) => ({
      product_id: i.productId,
      color_id: i.colorId,
      quantity: i.quantity,
    })),
    p_idempotency_key: payload.idempotencyKey,
  });

  if (error) {
    const msg = `${error.message ?? ""} ${error.details ?? ""} ${error.hint ?? ""}`;
    if (msg.includes("out_of_stock") || msg.includes("product_unavailable") || msg.includes("color_unavailable")) {
      return { ok: false, error: "stock" };
    }
    if (msg.includes("invalid_") || msg.includes("empty_cart")) {
      return { ok: false, error: "invalid" };
    }
    console.error("create_order failed", error);
    return { ok: false, error: "unknown" };
  }

  const row = data as { order_number: string; total_amount: number };
  return { ok: true, orderNumber: row.order_number, total: Number(row.total_amount) };
}

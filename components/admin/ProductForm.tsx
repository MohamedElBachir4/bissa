"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminCopy } from "@/lib/i18n";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { showToast } from "@/components/Toast";

type ColorDraft = { id?: string; color_name: string; color_name_ar: string; color_name_fr: string; color_code: string; available_quantity: number };

const empty = {
  slug: "",
  name_ar: "",
  name_fr: "",
  description_ar: "",
  description_fr: "",
  price: 0,
  category_id: "",
  main_image: "",
  is_featured: false,
  is_active: true,
  stock_quantity: 0,
  try_on_enabled: false,
  try_on_image: "",
  try_on_offset_x: 0,
  try_on_offset_y: -0.08,
  try_on_scale: 2.4,
  try_on_rotation: 0,
};

export function ProductForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const a = adminCopy.ar;
  const [form, setForm] = useState(empty);
  const [colors, setColors] = useState<ColorDraft[]>([{ color_name: "", color_name_ar: "", color_name_fr: "", color_code: "#7a4a2b", available_quantity: 1 }]);
  const [categories, setCategories] = useState<{ id: string; name_ar: string }[]>([]);
  const field = "admin-field";

  useEffect(() => {
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    void supabase.from("categories").select("id, name_ar").then(({ data }) => setCategories(data ?? []));
    if (!productId) return;
    void (async () => {
      const { data } = await supabase.from("products").select("*").eq("id", productId).single();
      if (data) {
        setForm({
          slug: data.slug,
          name_ar: data.name_ar,
          name_fr: data.name_fr,
          description_ar: data.description_ar,
          description_fr: data.description_fr,
          price: Number(data.price),
          category_id: data.category_id ?? "",
          main_image: data.main_image,
          is_featured: data.is_featured,
          is_active: data.is_active,
          stock_quantity: data.stock_quantity,
          try_on_enabled: data.try_on_enabled,
          try_on_image: data.try_on_image ?? "",
          try_on_offset_x: Number(data.try_on_offset_x),
          try_on_offset_y: Number(data.try_on_offset_y),
          try_on_scale: Number(data.try_on_scale),
          try_on_rotation: Number(data.try_on_rotation),
        });
      }
      const { data: cols } = await supabase.from("product_colors").select("*").eq("product_id", productId);
      if (cols?.length) {
        setColors(cols.map((c) => ({
          id: c.id,
          color_name: c.color_name,
          color_name_ar: c.color_name_ar ?? "",
          color_name_fr: c.color_name_fr ?? "",
          color_code: c.color_code,
          available_quantity: c.available_quantity,
        })));
      }
    })();
  }, [productId]);

  function set<K extends keyof typeof empty>(k: K, v: (typeof empty)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function upload(file: File, bucket: "product-images" | "try-on-images") {
    const supabase = createBrowserSupabase();
    if (!supabase) return "";
    const path = `${crypto.randomUUID()}-${file.name.replace(/\s+/g, "-")}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file);
    if (error) {
      showToast(error.message);
      return "";
    }
    showToast("تم رفع الصورة");
    return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createBrowserSupabase();
    if (!supabase) return;
    const payload = {
      ...form,
      category_id: form.category_id || null,
      try_on_image: form.try_on_image || null,
    };
    let id = productId;
    if (id) {
      await supabase.from("products").update(payload).eq("id", id);
    } else {
      const { data } = await supabase.from("products").insert(payload).select("id").single();
      id = data?.id;
    }
    if (!id) return;
    await supabase.from("product_images").delete().eq("product_id", id);
    if (form.main_image) {
      await supabase.from("product_images").insert({ product_id: id, image_url: form.main_image, is_primary: true, sort_order: 0 });
    }
    await supabase.from("product_colors").delete().eq("product_id", id);
    const colorRows = colors
      .filter((c) => c.color_name || c.color_name_ar || c.color_code)
      .map((c) => ({
        product_id: id,
        color_name: c.color_name || c.color_name_ar || "color",
        color_name_ar: c.color_name_ar,
        color_name_fr: c.color_name_fr,
        color_code: c.color_code,
        // Keep color stock in sync with product stock when left at 0
        available_quantity: c.available_quantity > 0 ? c.available_quantity : Math.max(0, form.stock_quantity),
      }));
    if (colorRows.length) {
      await supabase.from("product_colors").insert(colorRows);
    } else if (form.stock_quantity > 0) {
      await supabase.from("product_colors").insert({
        product_id: id,
        color_name: "default",
        color_name_ar: "افتراضي",
        color_name_fr: "Défaut",
        color_code: "#7a4a2b",
        available_quantity: form.stock_quantity,
      });
    }
    router.replace("/admin/products");
  }

  return (
    <form className="admin-panel max-w-3xl space-y-6 p-6 lg:p-10" onSubmit={save}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="admin-label">الاسم بالعربية<input className={field} required value={form.name_ar} onChange={(e) => set("name_ar", e.target.value)} /></label>
        <label className="admin-label">Nom FR<input className={field} required value={form.name_fr} onChange={(e) => set("name_fr", e.target.value)} /></label>
      </div>
      <label className="admin-label">Slug<input className={field} required value={form.slug} onChange={(e) => set("slug", e.target.value)} /></label>
      <label className="admin-label">الوصف AR<textarea className={field} rows={3} value={form.description_ar} onChange={(e) => set("description_ar", e.target.value)} /></label>
      <label className="admin-label">Description FR<textarea className={field} rows={3} value={form.description_fr} onChange={(e) => set("description_fr", e.target.value)} /></label>
      <div className="grid gap-5 sm:grid-cols-3">
        <label className="admin-label">السعر<input className={field} type="number" min={0} value={form.price} onChange={(e) => set("price", Number(e.target.value))} /></label>
        <label className="admin-label">المخزون<input className={field} type="number" min={0} value={form.stock_quantity} onChange={(e) => set("stock_quantity", Number(e.target.value))} /></label>
        <label className="admin-label">التصنيف
          <select className={field} value={form.category_id} onChange={(e) => set("category_id", e.target.value)}>
            <option value=""></option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}
          </select>
        </label>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="admin-label">صورة المنتج
          <input className={field} value={form.main_image} onChange={(e) => set("main_image", e.target.value)} />
          <input className="mt-3 text-xs" type="file" accept="image/*" onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const url = await upload(file, "product-images");
            if (url) set("main_image", url);
          }} />
        </label>
        <div>
          <label className="admin-label">صورة التجربة الافتراضية
            <input className={field} value={form.try_on_image} onChange={(e) => set("try_on_image", e.target.value)} />
            <input className="mt-3 text-xs" type="file" accept="image/png" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (file.type !== "image/png") {
                showToast("ارفعِ ملف PNG فقط بخلفية شفافة");
                return;
              }
              const url = await upload(file, "try-on-images");
              if (url) set("try_on_image", url);
            }} />
          </label>
          <p className="mt-2 text-xs leading-6 text-ink/55">
            ارفعي PNG بخلفية شفافة (ليس JPG). الحقيبة وحدها مقصوصة، بدون استوديو أو أرضية.
            يُفضّل عرض حوالي 1000–1500px، والحقيبة في المنتصف ومقبضها للأعلى.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={(e) => set("is_active", e.target.checked)} /> {a.active}</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_featured} onChange={(e) => set("is_featured", e.target.checked)} /> {a.featured}</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.try_on_enabled} onChange={(e) => set("try_on_enabled", e.target.checked)} /> {a.tryOn}</label>
      </div>
      <div className="border-t border-ink/10 pt-6">
        <p className="mb-4 text-sm font-medium">الألوان</p>
        <p className="mb-3 text-xs text-ink/50">عمود الكمية لكل لون — إذا تركتيه 0 يُستخدم مخزون المنتج تلقائيًا.</p>
        {colors.map((c, i) => (
          <div key={i} className="mb-3 grid grid-cols-2 items-end gap-2 sm:grid-cols-5">
            <input className={field} placeholder="AR" value={c.color_name_ar} onChange={(e) => setColors((all) => all.map((x, j) => j === i ? { ...x, color_name_ar: e.target.value, color_name: e.target.value } : x))} />
            <input className={field} placeholder="FR" value={c.color_name_fr} onChange={(e) => setColors((all) => all.map((x, j) => j === i ? { ...x, color_name_fr: e.target.value } : x))} />
            <input className="h-10 w-full cursor-pointer bg-transparent" type="color" value={c.color_code} onChange={(e) => setColors((all) => all.map((x, j) => j === i ? { ...x, color_code: e.target.value } : x))} />
            <input className={field} type="number" min={0} placeholder="الكمية" value={c.available_quantity} onChange={(e) => setColors((all) => all.map((x, j) => j === i ? { ...x, available_quantity: Number(e.target.value) } : x))} />
            <button type="button" className="text-xs text-ink/40 hover:text-cocoa" onClick={() => setColors((all) => all.filter((_, j) => j !== i))}>{a.delete}</button>
          </div>
        ))}
        <button type="button" className="text-sm text-cocoa" onClick={() => setColors((all) => [...all, { color_name: "", color_name_ar: "", color_name_fr: "", color_code: "#1b1816", available_quantity: Math.max(1, form.stock_quantity) }])}>+ لون</button>
      </div>
      <button className="btn btn-ink" type="submit">{a.save}</button>
    </form>
  );
}

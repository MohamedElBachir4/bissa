import { fallbackCategories, fallbackProducts } from "./seed-catalog";
import { createServerSupabase } from "./supabase/server";
import type { Category, ProductColor, ProductImage, StoreProduct } from "./types";

const PRODUCT_SELECT = `
  id, slug, name_ar, name_fr, description_ar, description_fr, price, category_id,
  main_image, is_featured, is_active, stock_quantity, try_on_enabled, try_on_image,
  try_on_offset_x, try_on_offset_y, try_on_scale, try_on_rotation,
  product_images ( id, product_id, image_url, is_primary, sort_order ),
  product_colors ( id, product_id, color_name, color_name_ar, color_name_fr, color_code, available_quantity ),
  categories ( id, name_ar, name_fr, image_url, sort_order, is_active )
`;

type Row = Omit<StoreProduct, "images" | "colors" | "category" | "price"> & {
  price: number | string;
  product_images: ProductImage[] | null;
  product_colors: ProductColor[] | null;
  categories: Category | Category[] | null;
};

function mapProduct(row: Row): StoreProduct {
  const images = [...(row.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const category = Array.isArray(row.categories) ? row.categories[0] : row.categories;
  return {
    id: row.id,
    slug: row.slug,
    name_ar: row.name_ar,
    name_fr: row.name_fr,
    description_ar: row.description_ar,
    description_fr: row.description_fr,
    price: Number(row.price),
    category_id: row.category_id,
    main_image: row.main_image,
    is_featured: row.is_featured,
    is_active: row.is_active,
    stock_quantity: row.stock_quantity,
    try_on_enabled: row.try_on_enabled,
    try_on_image: row.try_on_image,
    try_on_offset_x: Number(row.try_on_offset_x),
    try_on_offset_y: Number(row.try_on_offset_y),
    try_on_scale: Number(row.try_on_scale),
    try_on_rotation: Number(row.try_on_rotation),
    images,
    colors: row.product_colors ?? [],
    category: category ?? null,
  };
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return fallbackCategories;
  const { data, error } = await supabase
    .from("categories")
    .select("id, name_ar, name_fr, image_url, sort_order, is_active")
    .eq("is_active", true)
    .order("sort_order");
  if (error || !data) return [];
  return data as Category[];
}

export async function getProducts(opts?: { featured?: boolean; categoryId?: string }): Promise<StoreProduct[]> {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return fallbackProducts.filter((p) => {
      if (opts?.featured && !p.is_featured) return false;
      if (opts?.categoryId && p.category_id !== opts.categoryId) return false;
      return true;
    });
  }
  let query = supabase.from("products").select(PRODUCT_SELECT).eq("is_active", true).order("created_at");
  if (opts?.featured) query = query.eq("is_featured", true);
  if (opts?.categoryId) query = query.eq("category_id", opts.categoryId);
  const { data, error } = await query;
  if (error || !data) return [];
  return (data as Row[]).map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<StoreProduct | null> {
  const supabase = await createServerSupabase();
  if (!supabase) return fallbackProducts.find((p) => p.slug === slug) ?? null;
  const { data, error } = await supabase.from("products").select(PRODUCT_SELECT).eq("slug", slug).eq("is_active", true).maybeSingle();
  if (error || !data) return null;
  return mapProduct(data as Row);
}

export async function getTryOnProducts(): Promise<StoreProduct[]> {
  const all = await getProducts();
  return all.filter((p) => p.try_on_enabled).slice(0, 10);
}

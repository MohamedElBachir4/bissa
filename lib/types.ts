import type { Locale } from "./i18n";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type Category = {
  id: string;
  name_ar: string;
  name_fr: string;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
};

export type ProductColor = {
  id: string;
  product_id: string;
  color_name: string;
  color_name_ar: string | null;
  color_name_fr: string | null;
  color_code: string;
  available_quantity: number;
};

export type ProductImage = {
  id: string;
  product_id: string;
  image_url: string;
  is_primary: boolean;
  sort_order: number;
};

export type StoreProduct = {
  id: string;
  slug: string;
  name_ar: string;
  name_fr: string;
  description_ar: string;
  description_fr: string;
  price: number;
  category_id: string | null;
  main_image: string;
  is_featured: boolean;
  is_active: boolean;
  stock_quantity: number;
  try_on_enabled: boolean;
  try_on_image: string | null;
  try_on_offset_x: number;
  try_on_offset_y: number;
  try_on_scale: number;
  try_on_rotation: number;
  images: ProductImage[];
  colors: ProductColor[];
  category?: Category | null;
};

export type CartLine = {
  productId: string;
  slug: string;
  name_ar: string;
  name_fr: string;
  image: string;
  colorId: string | null;
  colorNameAr: string;
  colorNameFr: string;
  colorCode: string;
  quantity: number;
  unitPrice: number;
};

export type Customer = {
  id: string;
  full_name: string;
  phone: string;
  wilaya: string;
  city: string;
  full_address: string;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  selected_color: string | null;
  selected_color_code: string | null;
  subtotal: number;
};

export type Order = {
  id: string;
  order_number: string;
  customer_id: string;
  total_amount: number;
  status: OrderStatus;
  payment_method: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  customers?: Customer;
  order_items?: OrderItem[];
};

export const productName = (p: { name_ar: string; name_fr: string }, lang: Locale) =>
  lang === "ar" ? p.name_ar : p.name_fr;

export const colorName = (c: ProductColor, lang: Locale) =>
  (lang === "ar" ? c.color_name_ar : c.color_name_fr) || c.color_name;

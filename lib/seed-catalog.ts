import { colors, products as staticProducts } from "./data";
import type { Category, ProductColor, StoreProduct } from "./types";

const categorySeed: Category[] = [
  { id: "daily", name_ar: "يومية", name_fr: "Quotidien", image_url: staticProducts[0].img, sort_order: 1, is_active: true },
  { id: "evening", name_ar: "سهرة", name_fr: "Soirée", image_url: staticProducts[1].img, sort_order: 2, is_active: true },
  { id: "shoulder", name_ar: "كتف", name_fr: "Bandoulière", image_url: staticProducts[2].img, sort_order: 3, is_active: true },
];

const categoryByIndex = ["daily", "evening", "shoulder"] as const;

export const fallbackCategories = categorySeed;

export const fallbackProducts: StoreProduct[] = staticProducts.map((p, i) => {
  const productColors: ProductColor[] = p.colors.map((key, idx) => ({
    id: `${p.id}-${key}`,
    product_id: p.id,
    color_name: key,
    color_name_ar: colors[key].ar,
    color_name_fr: colors[key].fr,
    color_code: colors[key].hex,
    available_quantity: 8 - idx,
  }));
  return {
    id: p.id,
    slug: p.id,
    name_ar: p.ar,
    name_fr: p.fr,
    description_ar: "حقيبة نسائية أنيقة من مجموعة BISSA.",
    description_fr: "Sac pour femme élégant de la collection BISSA.",
    price: p.price,
    category_id: categoryByIndex[i % 3],
    main_image: p.img,
    is_featured: i < 8,
    is_active: true,
    stock_quantity: 12,
    try_on_enabled: true,
    try_on_image: p.img,
    try_on_offset_x: 0,
    try_on_offset_y: -0.08,
    try_on_scale: 2.4,
    try_on_rotation: 0,
    images: [{ id: `${p.id}-img`, product_id: p.id, image_url: p.img, is_primary: true, sort_order: 0 }],
    colors: productColors,
    category: categorySeed.find((c) => c.id === categoryByIndex[i % 3]) ?? null,
  };
});

/* كل ما تحتاجين لتعديله لاحقًا: الروابط، التواصل، الصور والمنتجات. */
import type { Locale } from "./i18n";

export const site = {
  // ضعي مسار صفحة المنتج عند إنشائها، مثال: "product". القيمة null تعرض تنبيه "قيد الإعداد".
  productPage: "product" as string | null,
  contact: {
  "phone": "0550 00 00 00",
  "email": "contact@bissa.example",
  "instagram": "https://instagram.com/",
  "facebook": "https://facebook.com/"
}, // قيم مؤقتة
};

// صور Unsplash (رخصة Unsplash). استبدليها بصور المتجر داخل public/ واكتبي المسار، مثال: "/bags/lina.webp"
export const photos = {
  "hero": "photo-1771072427512-74602f4fb49a",
  "tryon": "photo-1633450758429-f5d0ade72f97",
  "story": "photo-1764179690182-79465d8d4161",
  "cta": "photo-1643594504335-f7d75ae77f66"
};

export const colors = {
  brown: { hex: "#7a4a2b", ar: "بني", fr: "Marron" },
  black: { hex: "#1b1816", ar: "أسود", fr: "Noir" },
  beige: { hex: "#cbb394", ar: "بيج", fr: "Beige" },
  red: { hex: "#8e2b2b", ar: "أحمر", fr: "Rouge" },
  white: { hex: "#f4f1ea", ar: "أبيض", fr: "Blanc" },
  grey: { hex: "#8b8885", ar: "رمادي", fr: "Gris" },
  pink: { hex: "#d9a7a3", ar: "وردي", fr: "Rose" },
};

export type Product = { id: string; img: string; price: number; colors: (keyof typeof colors)[] } & Record<Locale, string>;

// الأسماء والأسعار والألوان أمثلة مؤقتة.
export const products: Product[] = [
  { id: "lina", img: "photo-1598532163257-ae3c6b2524b6", ar: "لينا", fr: "Lina", price: 6900, colors: ["brown","black","beige"] },
  { id: "nour", img: "photo-1584917865442-de89df76afd3", ar: "نور", fr: "Nour", price: 7500, colors: ["red","black"] },
  { id: "selma", img: "photo-1614179689702-355944cd0918", ar: "سلمى", fr: "Selma", price: 8200, colors: ["black","brown"] },
  { id: "meriem", img: "photo-1682745230951-8a5aa9a474a0", ar: "مريم", fr: "Meriem", price: 5900, colors: ["white","beige"] },
  { id: "yasmine", img: "photo-1691480250099-a63081ecfcb8", ar: "ياسمين", fr: "Yasmine", price: 6400, colors: ["brown","beige"] },
  { id: "amel", img: "photo-1605733513597-a8f8341084e6", ar: "أمل", fr: "Amel", price: 7800, colors: ["grey","black"] },
  { id: "rym", img: "photo-1681747685985-a401c271156c", ar: "ريم", fr: "Rym", price: 5500, colors: ["pink","white"] },
  { id: "ines", img: "photo-1624687943971-e86af76d57de", ar: "إيناس", fr: "Inès", price: 7200, colors: ["brown","black"] },
  { id: "hana", img: "photo-1711548244653-72219aa9ac27", ar: "هناء", fr: "Hana", price: 6800, colors: ["brown","beige"] },
  { id: "sara", img: "photo-1575202332411-b01fe9ace7a8", ar: "سارة", fr: "Sara", price: 7900, colors: ["grey","black"] },
];

export const featuredCount = 8;

export const productHref = (lang: Locale, id: string, tryOn = false) =>
  site.productPage ? `/${lang}/${site.productPage}/${id}${tryOn ? "#try-on" : ""}` : "#collection";

export const formatPrice = (n: number, currency: string) => `${new Intl.NumberFormat("fr-FR").format(n)} ${currency}`;

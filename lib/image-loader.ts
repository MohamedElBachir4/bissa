export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("photo-")) {
    return `https://images.unsplash.com/${src}?auto=format&fit=crop&w=${width}&q=${quality ?? 75}`;
  }
  if (src.startsWith("https://images.unsplash.com/")) {
    const join = src.includes("?") ? "&" : "?";
    return `${src}${join}auto=format&fit=crop&w=${width}&q=${quality ?? 75}`;
  }
  if (src.startsWith("http://") || src.startsWith("https://")) return src;
  return src;
}

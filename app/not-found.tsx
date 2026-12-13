import { Wordmark } from "@/components/Wordmark";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-6 text-center">
      <div>
        <Wordmark className="mx-auto h-14 max-w-[14rem]" />
        <p className="kicker mt-4">404</p>
        <p className="mt-6 text-sm">الصفحة غير موجودة / Page introuvable</p>
        <a href="/ar" className="btn btn-ink mt-8">العربية</a>
        <a href="/fr" className="btn btn-line mt-4 ms-2">Français</a>
      </div>
    </main>
  );
}

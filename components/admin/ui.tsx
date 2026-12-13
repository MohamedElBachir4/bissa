import type { OrderStatus } from "@/lib/types";

export function PageHead({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p dir="ltr" className="text-[11px] font-medium tracking-[0.28em] text-gold">ATELIER</p>
        <h1 className="font-display mt-1 text-3xl lg:text-4xl">{title}</h1>
      </div>
      {action}
    </div>
  );
}

export function StatusBadge({ status }: { status: OrderStatus | string }) {
  const tone: Record<string, string> = {
    pending: "bg-gold/20 text-cocoa",
    confirmed: "bg-cocoa text-paper",
    processing: "bg-sand text-ink",
    shipped: "bg-ink/80 text-paper",
    delivered: "bg-sand text-ink/70",
    cancelled: "bg-ink/10 text-ink/50",
  };
  return <span className={`admin-badge ${tone[status] ?? "bg-sand"}`}>{status}</span>;
}

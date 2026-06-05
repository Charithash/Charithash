import type { DeliveryQuote } from "@/lib/types";
import { TruckIcon } from "@/components/icons";

export default function DeliveryCard({ quote }: { quote: DeliveryQuote }) {
  return (
    <div className="animate-pop flex items-start gap-3 rounded-[var(--radius-card)] border border-teal/15 bg-teal-soft/50 p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-teal shadow-sm">
        <TruckIcon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <div className="text-xs font-semibold uppercase tracking-wide text-teal-deep">
          Delivery {quote.city ? `to ${quote.city}` : "quote"}
        </div>
        <div className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          {quote.rate && (
            <span className="font-display text-xl font-semibold text-terracotta">{quote.rate}</span>
          )}
          {quote.date && <span className="text-sm text-ink-soft">on {quote.date}</span>}
        </div>
        {quote.note && <p className="mt-1 text-xs leading-snug text-ink-soft">{quote.note}</p>}
      </div>
    </div>
  );
}

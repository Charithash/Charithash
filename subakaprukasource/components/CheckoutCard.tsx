import type { Checkout } from "@/lib/types";
import { CartIcon, ArrowOutIcon } from "@/components/icons";

export default function CheckoutCard({ checkout }: { checkout: Checkout }) {
  return (
    <div className="animate-pop overflow-hidden rounded-[var(--radius-card)] border border-saffron/30 bg-gradient-to-br from-white to-saffron/10 p-5 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-terracotta">
        <CartIcon className="h-4 w-4" />
        Ready to pay
      </div>

      <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        {checkout.total && (
          <span className="font-display text-2xl font-semibold text-ink">{checkout.total}</span>
        )}
        {checkout.orderNumber && (
          <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-xs font-medium text-ink-soft">
            Order #{checkout.orderNumber}
          </span>
        )}
      </div>

      {checkout.note && <p className="mt-1.5 text-sm leading-snug text-ink-soft">{checkout.note}</p>}

      <a
        href={checkout.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-terracotta px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-terracotta/90 active:scale-[0.98]"
      >
        Complete payment
        <ArrowOutIcon className="h-4 w-4" />
      </a>
    </div>
  );
}

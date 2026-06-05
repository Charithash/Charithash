"use client";

import { useRef } from "react";
import type { Product } from "@/lib/types";
import ProductCard from "@/components/ProductCard";
import { CartIcon } from "@/components/icons";

export default function ProductRail({ products }: { products: Product[] }) {
  const railRef = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: number) => {
    railRef.current?.scrollBy({ left: dir * 240, behavior: "smooth" });
  };

  const many = products.length > 2;

  return (
    <div className="animate-pop">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-ink-soft">
          <CartIcon className="h-4 w-4 text-teal" />
          {products.length} {products.length === 1 ? "find" : "finds"} from Kapruka
        </div>
        {many && (
          <div className="hidden gap-1 sm:flex">
            <RailButton label="Scroll left" onClick={() => scrollBy(-1)}>
              ‹
            </RailButton>
            <RailButton label="Scroll right" onClick={() => scrollBy(1)}>
              ›
            </RailButton>
          </div>
        )}
      </div>

      <div
        ref={railRef}
        className="rail flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1"
      >
        {products.map((p, i) => (
          <ProductCard key={(p.id ?? p.name) + i} product={p} />
        ))}
      </div>
    </div>
  );
}

function RailButton({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className="grid h-7 w-7 place-items-center rounded-full border border-black/10 bg-white text-base text-ink-soft transition hover:border-teal/40 hover:text-teal"
    >
      {children}
    </button>
  );
}

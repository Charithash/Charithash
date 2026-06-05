"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";
import { ArrowOutIcon } from "@/components/icons";

export default function ProductCard({ product }: { product: Product }) {
  const [broken, setBroken] = useState(false);
  const showImage = product.image && !broken;

  const Wrapper = product.url ? "a" : "div";
  const wrapperProps = product.url
    ? { href: product.url, target: "_blank", rel: "noopener noreferrer" }
    : {};

  return (
    <Wrapper
      {...wrapperProps}
      className="group flex w-[200px] shrink-0 snap-start flex-col overflow-hidden rounded-[var(--radius-card)] border border-black/5 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:w-[220px]"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-cream-deep">
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={() => setBroken(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-4xl opacity-60">🛍️</div>
        )}

        {product.inStock === false && (
          <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-semibold text-white">
            Out of stock
          </span>
        )}
        {product.url && (
          <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/85 text-teal-deep opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100">
            <ArrowOutIcon className="h-3.5 w-3.5" />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h4 className="line-clamp-2 text-sm font-medium leading-snug text-ink">{product.name}</h4>
        {product.description && (
          <p className="line-clamp-2 text-[11px] leading-snug text-ink-soft">{product.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between pt-1.5">
          {product.price ? (
            <span className="font-display text-base font-semibold text-terracotta">
              {product.price}
            </span>
          ) : (
            <span className="text-xs text-ink-soft">View price</span>
          )}
          {product.url && (
            <span className="text-[11px] font-medium text-teal opacity-0 transition group-hover:opacity-100">
              View →
            </span>
          )}
        </div>
      </div>
    </Wrapper>
  );
}

"use client";

/**
 * ProductGrid — catalogue rows, not tiles.
 *
 * Each item is a wide row: artwork on a curved thumbnail, name and meta in the
 * middle, price and action on the right. Hairlines separate rows; only the
 * thumbnail and the action carry radius. On phones the row stacks.
 */
import Link from "next/link";
import type { ReactNode } from "react";

export interface ProductRow {
  id: string;
  href: string;
  title: string;
  meta?: string;
  price: string;
  image?: string;
  badge?: string;
  action?: ReactNode;
}

export function ProductGrid({
  eyebrow = "Live inventory",
  heading,
  items,
  emptyLabel = "No listings in this collection yet.",
  className = "",
}: {
  eyebrow?: string;
  heading?: string;
  items: ProductRow[];
  emptyLabel?: string;
  className?: string;
}) {
  return (
    <section className={`mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-black/[.07] pb-5">
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-2 text-[11px] font-medium text-[var(--text-muted)]">
            {eyebrow}
          </p>
          {heading && (
            <h2 className="font-sans text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight tracking-[-0.025em] text-[var(--text)]">
              {heading}
            </h2>
          )}
        </div>
        <span className="font-mono text-[11px] tabular-nums text-[var(--text-faint)]">
          {items.length} items
        </span>
      </div>

      {items.length === 0 ? (
        <p className="py-12 text-center text-[13.5px] text-[var(--text-faint)]">{emptyLabel}</p>
      ) : (
        <ul className="divide-y divide-black/[.06]">
          {items.map((item) => (
            <li key={item.id}>
              <div className="group flex items-center gap-4 rounded-2xl px-2 py-4 transition-colors duration-300 hover:bg-white/[.72]">
                <Link
                  href={item.href}
                  className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-black/[.045] ring-1 ring-black/[.07] transition-shadow duration-300 group-hover:ring-[var(--accent)]/35 sm:h-[72px] sm:w-[72px]"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt=""
                      className="h-full w-full object-contain p-1 transition-transform duration-500 group-hover:scale-[1.06]"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-[11px] text-[var(--text-faint)]">
                      —
                    </span>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={item.href}
                      className="truncate font-sans text-[15px] font-semibold tracking-[-0.01em] text-[var(--text)] transition-colors hover:text-[var(--accent)]"
                    >
                      {item.title}
                    </Link>
                    {item.badge && (
                      <span className="rounded-full bg-[var(--accent)]/[.1] px-2 py-0.5 text-[10.5px] font-medium text-[var(--accent)]">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  {item.meta && <p className="mt-1 truncate text-[12.5px] text-[var(--text-faint)]">{item.meta}</p>}
                </div>

                <div className="flex shrink-0 items-center gap-3 sm:gap-5">
                  <span className="font-sans text-[16px] font-semibold tabular-nums text-[var(--text)]">
                    {item.price}
                  </span>
                  {item.action}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default ProductGrid;

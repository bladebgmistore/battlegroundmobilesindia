"use client";

/**
 * Features — a numbered, rule-separated list.
 *
 * Deliberately not a grid of outlined cards: the content is a spec sheet, so
 * it reads as one, with a counter in the margin and a hairline between rows.
 * Radius appears only on the icon well.
 */
import type { LucideIcon } from "lucide-react";

export interface FeatureItem {
  title: string;
  body: string;
  icon: LucideIcon;
}

export function Features({
  eyebrow = "What you get",
  heading,
  items,
  className = "",
}: {
  eyebrow?: string;
  heading?: string;
  items: FeatureItem[];
  className?: string;
}) {
  return (
    <section className={`mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 ${className}`}>
      <div className="flex flex-col gap-2 border-b border-black/[.07] pb-6">
        <p className="flex items-center gap-2 text-[11px] font-medium text-[var(--text-muted)]">
          {eyebrow}
        </p>
        {heading && (
          <h2 className="max-w-2xl text-balance font-sans text-[clamp(1.6rem,3.4vw,2.4rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--text)]">
            {heading}
          </h2>
        )}
      </div>

      <ul className="divide-y divide-black/[.06]">
        {items.map((item, i) => (
          <li key={item.title} className="group flex flex-col gap-3 rounded-2xl px-2 py-6 transition-colors duration-300 hover:bg-white/[.72] sm:flex-row sm:gap-8">
            <div className="flex items-center gap-3 sm:w-56 sm:shrink-0">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-black/[.035] text-[var(--accent)] ring-1 ring-black/[.06] transition-[background-color,box-shadow,transform] duration-300 group-hover:-translate-y-0.5 group-hover:bg-[var(--accent)]/[.1] group-hover:shadow-[0_0_0_4px_var(--glow)]">
                <item.icon className="h-4 w-4" strokeWidth={1.6} />
              </span>
              <span className="font-sans text-[15px] font-semibold tracking-[-0.01em] text-[var(--text)] sm:hidden">
                {item.title}
              </span>
            </div>
            <div className="min-w-0 sm:flex-1">
              <h3 className="hidden font-sans text-[15px] font-semibold tracking-[-0.01em] text-[var(--text)] sm:block">
                {item.title}
              </h3>
              <p className="mt-1 max-w-[58ch] text-[13.5px] leading-6 text-[var(--text-muted)]">{item.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Features;

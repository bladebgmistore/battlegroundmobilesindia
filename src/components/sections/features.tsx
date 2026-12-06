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
  index = "02",
  eyebrow = "What you get",
  heading,
  items,
  className = "",
}: {
  index?: string;
  eyebrow?: string;
  heading?: string;
  items: FeatureItem[];
  className?: string;
}) {
  return (
    <section className={`mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 ${className}`}>
      <div className="flex flex-col gap-2 border-b border-white/[.07] pb-6">
        <p className="flex items-center gap-2 font-mono text-[11px] font-medium text-[#9aa6bc]">
          <span className="text-[#ffb84d]">{index}</span>
          <span aria-hidden className="h-px w-5 bg-white/20" />
          {eyebrow}
        </p>
        {heading && (
          <h2 className="max-w-2xl text-balance font-display text-[clamp(1.6rem,3.4vw,2.4rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#f2f5fa]">
            {heading}
          </h2>
        )}
      </div>

      <ul className="divide-y divide-white/[.06]">
        {items.map((item, i) => (
          <li key={item.title} className="group flex flex-col gap-3 py-6 sm:flex-row sm:gap-8">
            <div className="flex items-center gap-3 sm:w-56 sm:shrink-0">
              <span className="font-mono text-[11px] font-medium tabular-nums text-[#7e8aa0]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/[.035] text-[#ffb84d] ring-1 ring-white/[.06] transition-colors group-hover:bg-[#ffb84d]/[.08]">
                <item.icon className="h-4 w-4" strokeWidth={1.6} />
              </span>
              <span className="font-display text-[15px] font-semibold tracking-[-0.01em] text-[#f2f5fa] sm:hidden">
                {item.title}
              </span>
            </div>
            <div className="min-w-0 sm:flex-1">
              <h3 className="hidden font-display text-[15px] font-semibold tracking-[-0.01em] text-[#f2f5fa] sm:block">
                {item.title}
              </h3>
              <p className="mt-1 max-w-[58ch] text-[13.5px] leading-6 text-[#9aa6bc]">{item.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Features;

"use client";

/**
 * Stats — a single row of figures on one hairline, split by vertical rules.
 * No boxes: numbers get weight from Fraunces + tabular figures, not from cards.
 */
export interface StatItem {
  value: string;
  label: string;
  hint?: string;
}

export function Stats({
  index = "03",
  eyebrow = "At a glance",
  items,
  className = "",
}: {
  index?: string;
  eyebrow?: string;
  items: StatItem[];
  className?: string;
}) {
  return (
    <section className={`mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 ${className}`}>
      <section className="relative overflow-hidden rounded-[26px] bg-white/[.028] px-6 py-8 backdrop-blur-xl sm:px-10 sm:py-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 120% at 0% 0%, rgba(255,184,77,.09), transparent 60%), radial-gradient(ellipse 60% 120% at 100% 100%, rgba(126,227,216,.07), transparent 60%)",
          }}
        />
        <div className="relative">
          <p className="flex items-center gap-2 font-mono text-[11px] font-medium text-[#9aa6bc]">
            <span className="text-[#ffb84d]">{index}</span>
            <span aria-hidden className="h-px w-5 bg-white/20" />
            {eyebrow}
          </p>

          <dl className="mt-7 grid grid-cols-2 gap-y-8 sm:grid-cols-4 sm:divide-x sm:divide-white/[.08]">
            {items.map((item) => (
              <div key={item.label} className="sm:px-5 sm:first:pl-0 sm:last:pr-0">
                <dd className="font-display text-[clamp(1.7rem,4vw,2.6rem)] font-semibold leading-none tracking-[-0.03em] text-[#f2f5fa] tabular-nums">
                  {item.value}
                </dd>
                <dt className="mt-2.5 font-mono text-[11px] font-medium text-[#7e8aa0]">{item.label}</dt>
                {item.hint && <p className="mt-1 text-[12px] leading-5 text-[#5e6a80]">{item.hint}</p>}
              </div>
            ))}
          </dl>
        </div>
      </section>
    </section>
  );
}

export default Stats;

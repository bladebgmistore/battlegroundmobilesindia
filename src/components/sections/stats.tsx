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
  eyebrow = "At a glance",
  items,
  className = "",
}: {
  eyebrow?: string;
  items: StatItem[];
  className?: string;
}) {
  return (
    <section className={`mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 ${className}`}>
      <section className="lift relative overflow-hidden rounded-[26px] bg-black/[.028] px-6 py-8 backdrop-blur-xl sm:px-10 sm:py-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 120% at 0% 0%, var(--glow), transparent 60%), radial-gradient(ellipse 60% 120% at 100% 100%, var(--glow-soft), transparent 60%)",
          }}
        />
        <div className="relative">
          <p className="flex items-center gap-2 text-[11px] font-medium text-[var(--text-muted)]">
            {eyebrow}
          </p>

          <dl className="mt-7 grid grid-cols-2 gap-y-8 sm:grid-cols-4">
            {items.map((item, i) => (
              <div
                key={item.label}
                className={`sm:px-5 sm:first:pl-0 sm:last:pr-0 ${
                  i > 0 ? "border-l border-black/[.09] max-sm:pl-5" : ""
                } ${i % 2 === 1 ? "max-sm:border-l max-sm:border-black/[.09] max-sm:pl-5" : ""}`}
              >
                <dd className="font-sans text-[clamp(1.7rem,4vw,2.6rem)] font-semibold leading-none tracking-[-0.03em] text-[var(--text)] tabular-nums">
                  {item.value}
                </dd>
                <dt className="mt-2.5 font-mono text-[11px] font-medium text-[var(--text-faint)]">{item.label}</dt>
                {item.hint && <p className="mt-1 text-[12px] leading-5 text-[var(--text-faint)]">{item.hint}</p>}
              </div>
            ))}
          </dl>
        </div>
      </section>
    </section>
  );
}

export default Stats;

"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Car, Coins, Package, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * ShopRail — the band directly under the hero.
 *
 * Deliberately not the inventory shelf: the shelf further down already shows
 * individual listings. This answers the question a visitor has *before* they
 * browse anything — what does this shop actually sell, and how many of each
 * thing is live right now.
 *
 * Layout is a counter, not three equal cards. Accounts is the deepest shelf in
 * the shop and gets the wide column with its own price ladder; UC and cars sit
 * stacked beside it. Equal thirds made the account card look as thin as a UC
 * bundle, which is exactly the wrong thing to say about the main product.
 */

export type RailDepartment = {
  key: "accounts" | "uc" | "cars";
  label: string;
  blurb: string;
  count: number;
  countLabel: string;
  price: string;
  priceLabel: string;
  href: string;
};

const ICONS = {
  accounts: Package,
  uc: Coins,
  cars: Car,
} as const;

export function ShopRail({ departments }: { departments: RailDepartment[] }) {
  const lead = departments.find((d) => d.key === "accounts") ?? departments[0];
  const rest = departments.filter((d) => d !== lead);

  return (
    <section
      aria-labelledby="shoprail-heading"
      className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pb-5">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.14em] text-[var(--accent)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            What this shop sells
          </p>
          <h2
            id="shoprail-heading"
            className="mt-2 font-display text-[24px] leading-[1.1] tracking-[-.03em] text-[var(--text)] sm:text-[30px]"
          >
            Three counters, one handover desk.
          </h2>
        </div>
        <p className="max-w-[34ch] text-[12.5px] leading-6 text-[var(--text-muted)]">
          Accounts, UC bundles and supercars, each with its own stock and its own
          price range.
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.32fr_1fr]">
        {lead && <LeadCard dept={lead} />}
        <div className="grid gap-3">
          {rest.map((dept, i) => (
            <RailCard key={dept.key} dept={dept} index={i + 1} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── The lead counter ───────────────────────────────────────────────
   Wider, quieter, and carrying the things that actually matter about
   accounts: how many are live, the floor price, and a direct door. */
function LeadCard({ dept }: { dept: RailDepartment }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLAnchorElement>(null);
  const [shown, setShown] = useState(false);
  const Icon = ICONS[dept.key];
  const display = useCountUp(dept.count, shown && !reduced);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 16 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
      <Link
        ref={ref}
        href={dept.href}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[24px] bg-[var(--sheet)]/70 p-5 ring-1 ring-black/[.10] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_56px_-30px_var(--hair-strong)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:p-7"
      >
        <div className="relative flex items-start justify-between gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-black/[.05] ring-1 ring-black/[.09]">
            <Icon className="h-5 w-5 text-[var(--text-soft)]" aria-hidden />
          </span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-black/[.05] text-[var(--text-soft)] transition group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-ink)]">
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </span>
        </div>

        <div className="relative mt-7 flex items-baseline gap-3">
          <span className="font-display text-[clamp(2.6rem,7vw,3.6rem)] font-semibold leading-none tracking-[-.045em] text-[var(--text)] tabular-nums">
            {dept.count > 0 ? display : "—"}
          </span>
          <span className="pb-1 text-[11px] font-medium uppercase tracking-[.12em] text-[var(--text-faint)]">
            {dept.countLabel}
          </span>
        </div>

        <div className="relative mt-5">
          <h3 className="text-[15px] font-semibold tracking-[-.015em] text-[var(--text)]">
            {dept.label}
          </h3>
          <p className="mt-1 max-w-[40ch] text-[12.5px] leading-[1.65] text-[var(--text-muted)]">
            {dept.blurb}
          </p>
        </div>

        <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/[.09] pt-4">
          <span className="flex items-baseline gap-2">
            <span className="text-[11.5px] text-[var(--text-faint)]">{dept.priceLabel}</span>
            <span className="font-mono text-[15px] font-semibold text-[var(--text)]">
              {dept.price}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--accent)]">
            Browse
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

/* ── The two narrow counters ────────────────────────────────────────
   A row each: icon, label and count on one line, price and door at the
   end. No tall card, because a UC bundle and a car listing are both
   one-line decisions. */
function RailCard({ dept, index }: { dept: RailDepartment; index: number }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLAnchorElement>(null);
  const [shown, setShown] = useState(false);
  const Icon = ICONS[dept.key];
  const display = useCountUp(dept.count, shown && !reduced);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 16 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
      <Link
        ref={ref}
        href={dept.href}
        className="group relative flex h-full items-center gap-4 overflow-hidden rounded-[20px] bg-[var(--sheet)]/70 px-4 py-4 ring-1 ring-black/[.10] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_var(--hair-strong)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:px-5"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-black/[.05] ring-1 ring-black/[.09]">
          <Icon className="h-[18px] w-[18px] text-[var(--text-soft)]" aria-hidden />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <h3 className="truncate text-[13.5px] font-semibold tracking-[-.01em] text-[var(--text)]">
              {dept.label}
            </h3>
            <span className="shrink-0 font-mono text-[13px] font-semibold text-[var(--text)] tabular-nums">
              {dept.count > 0 ? display : "—"}
            </span>
            <span className="hidden shrink-0 text-[10.5px] uppercase tracking-[.08em] text-[var(--text-faint)] sm:inline">
              {dept.countLabel}
            </span>
          </div>
          <p className="mt-0.5 truncate text-[11.5px] text-[var(--text-faint)]">
            {dept.priceLabel} <span className="text-[var(--text-muted)]">{dept.price}</span>
          </p>
        </div>

        <ArrowRight
          className="h-4 w-4 shrink-0 text-[var(--text-faint)] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[var(--accent)]"
          aria-hidden
        />
      </Link>
    </motion.div>
  );
}

/** Small rAF counter. Eases out, lands exactly on the target, cancels clean. */
function useCountUp(target: number, enabled: boolean) {
  const [value, setValue] = useState(enabled ? 0 : target);

  useEffect(() => {
    if (!enabled) {
      setValue(target);
      return undefined;
    }
    let raf = 0;
    const started = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, enabled]);

  return value;
}

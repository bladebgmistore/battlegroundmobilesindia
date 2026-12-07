"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Car, Coins, Package, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * ShopRail — the band directly under the hero.
 *
 * Deliberately not the inventory shelf: the shelf further down already shows
 * individual listings. This answers the question a visitor has *before* they
 * browse anything — what does this shop actually sell, and how many of each
 * thing is live right now. Three departments, each opening onto its own page.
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

const ART = {
  accounts: {
    Icon: Package,
    tint: "linear-gradient(150deg, rgba(184,53,31,.10), rgba(184,53,31,.02) 60%)",
    ring: "rgba(184,53,31,.28)",
  },
  uc: {
    Icon: Coins,
    tint: "linear-gradient(150deg, rgba(217,99,63,.13), rgba(217,99,63,.02) 60%)",
    ring: "rgba(217,99,63,.30)",
  },
  cars: {
    Icon: Car,
    tint: "linear-gradient(150deg, rgba(58,55,48,.10), rgba(58,55,48,.02) 60%)",
    ring: "rgba(58,55,48,.22)",
  },
} as const;

export function ShopRail({ departments }: { departments: RailDepartment[] }) {
  return (
    <section
      aria-labelledby="shoprail-heading"
      className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 pb-5">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.14em] text-[#B8351F]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            What this shop sells
          </p>
          <h2
            id="shoprail-heading"
            className="mt-2 font-display text-[24px] leading-[1.1] tracking-[-.03em] text-[#101010] sm:text-[30px]"
          >
            Three counters, one handover desk.
          </h2>
        </div>
        <p className="max-w-[34ch] text-[12.5px] leading-6 text-[#6B6558]">
          Accounts, UC bundles and supercars, each with its own stock and its own
          price range.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {departments.map((dept, i) => (
          <RailCard key={dept.key} dept={dept} index={i} />
        ))}
      </div>
    </section>
  );
}

function RailCard({ dept, index }: { dept: RailDepartment; index: number }) {
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLAnchorElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);

  /* Counts animate from zero once, when the card first comes into view. The
     number is the only thing that moves, so the card never feels busy. */
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const display = useCountUp(dept.count, shown && !reduced);

  /* Pointer-tracked sheen. Coarse pointers never fire this, so touch gets the
     static card and nothing is lost. */
  const onMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = cardRef.current?.getBoundingClientRect();
    const g = glowRef.current;
    if (!r || !g) return;
    g.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    g.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
    g.style.opacity = "1";
  };
  const onLeave = () => {
    if (glowRef.current) glowRef.current.style.opacity = "0";
  };

  const art = ART[dept.key];
  const { Icon } = art;

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 16 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link
        ref={cardRef}
        href={dept.href}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[22px] bg-white/70 p-4 ring-1 ring-black/[.10] transition-shadow duration-300 hover:shadow-[0_20px_46px_-26px_rgba(58,44,26,.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8351F]"
      >
        <span
          ref={glowRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(18rem 12rem at var(--mx,50%) var(--my,0%), rgba(184,53,31,.09), transparent 70%)",
          }}
        />

        <div className="relative flex items-start justify-between gap-3">
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl ring-1"
            style={{ background: art.tint, borderColor: art.ring, boxShadow: `inset 0 0 0 1px ${art.ring}` }}
          >
            <Icon className="h-5 w-5 text-[#3A3730]" aria-hidden />
          </span>

          <span className="text-right">
            <span className="block font-mono text-[26px] font-semibold leading-none tracking-[-.03em] text-[#101010] tabular-nums">
              {dept.count > 0 ? display : "—"}
            </span>
            <span className="mt-1 block text-[10px] uppercase tracking-[.1em] text-[#867E6E]">
              {dept.countLabel}
            </span>
          </span>
        </div>

        <div className="relative mt-5">
          <h3 className="text-[15px] font-semibold tracking-[-.015em] text-[#101010]">
            {dept.label}
          </h3>
          <p className="mt-1 line-clamp-2 text-[12px] leading-5 text-[#6B6558]">{dept.blurb}</p>
        </div>

        <div className="relative mt-4 flex items-center justify-between border-t border-black/[.08] pt-3">
          <span className="text-[11.5px] text-[#867E6E]">
            <span className="text-[#3A3730]">{dept.priceLabel}</span>{" "}
            <span className="font-mono text-[#B8351F]">{dept.price}</span>
          </span>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-black/[.05] text-[#3A3730] transition group-hover:bg-[#B8351F] group-hover:text-white">
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </span>
        </div>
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

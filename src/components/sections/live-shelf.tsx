"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Car, Coins, Package } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type ShelfCard = {
  id: string;
  title: string;
  meta: string;
  price: number;
  image: string;
  href: string;
};

const KIND = {
  account: { Icon: Package, label: "Account" },
  uc: { Icon: Coins, label: "UC" },
  car: { Icon: Car, label: "Supercar" },
} as const;

type Kind = keyof typeof KIND;

const VISIBLE = 3;
const DWELL = 5200;

/**
 * LiveShelf — the home page's inventory rail.
 *
 * It pages through the whole live catalogue rather than sitting on a static
 * three, so a visitor sees accounts, UC bundles and cars without navigating.
 * Paging is a single clean slide of the window; the outgoing card leaves as the
 * incoming one arrives, which keeps the motion readable instead of shuffling
 * five things at once.
 *
 * Auto-advance stops on hover, on focus, when the tab is hidden, and for
 * prefers-reduced-motion. The dots and arrows are always there so a visitor can
 * drive it themselves.
 */
export function LiveShelf({
  items,
  heading = "On the shelf now",
  eyebrow = "Live inventory",
}: {
  items: ShelfCard[];
  heading?: string;
  eyebrow?: string;
}) {
  const reduced = useReducedMotion();
  const [start, setStart] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dir, setDir] = useState(1);
  const timer = useRef<number | undefined>(undefined);

  const total = items.length;
  const canLoop = total > VISIBLE;

  const step = useCallback(
    (delta: number) => {
      if (!canLoop) return;
      setDir(delta);
      setStart((prev) => (prev + delta + total) % total);
    },
    [canLoop, total],
  );

  /* Auto-advance. Pausing on hover keeps a card the visitor is reading from
     sliding away mid-sentence. */
  useEffect(() => {
    if (!canLoop || paused || reduced) return undefined;
    timer.current = window.setTimeout(() => step(1), DWELL);
    return () => window.clearTimeout(timer.current);
  }, [canLoop, paused, reduced, start, step]);

  /* Don't animate behind a hidden tab — it burns battery and the visitor
     arrives back mid-cycle with no idea what they missed. */
  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const window_ = useMemo(() => {
    if (!canLoop) return items;
    return Array.from({ length: Math.min(VISIBLE, total) }, (_, i) => items[(start + i) % total]);
  }, [items, start, total, canLoop]);

  if (total === 0) {
    return (
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="glass rounded-[24px] px-6 py-14 text-center">
          <p className="text-[13px] text-[#6B6558]">
            Nothing published yet — check back shortly.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="shelf-heading"
      className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.14em] text-[#B8351F]">
            <span
              aria-hidden
              className="inline-block h-1.5 w-1.5 rounded-full bg-[#B8351F]"
              style={reduced ? undefined : { animation: "shelf-pip 2.4s ease-in-out infinite" }}
            />
            {eyebrow}
          </p>
          <h2
            id="shelf-heading"
            className="mt-2 font-display text-[26px] leading-[1.1] tracking-[-.03em] text-[#101010] sm:text-[32px]"
          >
            {heading}
          </h2>
        </div>

        {canLoop && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => step(-1)}
              aria-label="Previous listings"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/70 text-[#3A3730] ring-1 ring-black/10 transition hover:bg-[#B8351F] hover:text-white"
            >
              <ArrowUpRight className="h-4 w-4 -rotate-[135deg]" />
            </button>
            <button
              onClick={() => step(1)}
              aria-label="Next listings"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/70 text-[#3A3730] ring-1 ring-black/10 transition hover:bg-[#B8351F] hover:text-white"
            >
              <ArrowUpRight className="h-4 w-4 rotate-45" />
            </button>
          </div>
        )}
      </div>

      <div className="relative mt-6 overflow-hidden">
        {/* Frame: an edge mask so cards slide in and out of a window rather
            than popping at the boundary. */}
        <div
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          style={{
            maskImage: canLoop
              ? "linear-gradient(90deg, transparent, black 3%, black 97%, transparent)"
              : undefined,
            WebkitMaskImage: canLoop
              ? "linear-gradient(90deg, transparent, black 3%, black 97%, transparent)"
              : undefined,
          }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {window_.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: dir * 40, scale: 0.98 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: dir * -40, scale: 0.98 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 0.5, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }
                }
                className={i === 2 ? "hidden lg:block" : i === 1 ? "hidden sm:block" : ""}
              >
                <ShelfTile item={item} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {canLoop && (
        <div className="mt-5 flex items-center justify-center gap-1.5" role="tablist" aria-label="Shelf pages">
          {items.map((item, i) => {
            const active = i === start;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={active}
                aria-label={item.title}
                onClick={() => {
                  setDir(i > start ? 1 : -1);
                  setStart(i);
                }}
                className="group py-2"
              >
                <span
                  className={`block h-1 rounded-full transition-all duration-300 ${
                    active ? "w-7 bg-[#B8351F]" : "w-1.5 bg-black/20 group-hover:bg-black/40"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

function ShelfTile({ item }: { item: ShelfCard }) {
  const kind = detectKind(item);
  const { Icon, label } = KIND[kind];
  const ref = useRef<HTMLDivElement>(null);

  /* A small parallax tilt on the art only. Pointer-fine devices, cancelled the
     moment the visitor prefers reduced motion. */
  const reduced = useReducedMotion();
  const onMove = (e: React.PointerEvent) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty("--rx", `${py * -6}deg`);
    ref.current.style.setProperty("--ry", `${px * 8}deg`);
  };
  const reset = () => {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  };

  return (
    <Link
      href={item.href}
      className="group flex h-full flex-col overflow-hidden rounded-[20px] bg-white/70 ring-1 ring-black/[.09] transition-shadow duration-300 hover:shadow-[0_18px_44px_-22px_rgba(58,44,26,.35)]"
    >
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={reset}
        className="relative aspect-[4/3] overflow-hidden bg-[#EDE9DF]"
        style={{ perspective: "900px" }}
      >
        {item.image ? (
          <img
            src={item.image}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-2 transition-transform duration-500 ease-out"
            style={{ transform: "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))" }}
          />
        ) : (
          <div className="grid h-full place-items-center">
            <Icon className="h-7 w-7 text-[#867E6E]" aria-hidden />
          </div>
        )}

        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2 py-1 text-[10px] font-semibold uppercase tracking-[.08em] text-[#3A3730] backdrop-blur">
          <Icon className="h-3 w-3 text-[#B8351F]" aria-hidden />
          {label}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
        <div>
          <p className="line-clamp-2 text-[13px] font-semibold leading-[1.35] text-[#101010]">
            {item.title}
          </p>
          <p className="mt-1 text-[11px] text-[#867E6E]">{item.meta}</p>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[14px] font-semibold text-[#B8351F]">
            {item.price === 0 ? "Ask" : formatPrice(item.price)}
          </span>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-black/[.05] text-[#3A3730] transition group-hover:bg-[#B8351F] group-hover:text-white">
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}

function detectKind(item: ShelfCard): Kind {
  const hay = `${item.href} ${item.meta} ${item.title}`.toLowerCase();
  if (hay.includes("/uc") || hay.includes("uc ")) return "uc";
  if (hay.includes("car") || hay.includes("supercar")) return "car";
  return "account";
}

function formatPrice(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

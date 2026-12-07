"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Car, Coins, Package } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { UC_ART } from "@/lib/brand";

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
 *
 * On a phone it is a real swipe rail: cards sit in a scroll-snap track, so a
 * thumb can drag it and it settles on a card instead of stopping mid-gap. On
 * a desktop that same track is arrow/dot driven, because a mouse cannot drag
 * it. Both read the same scroll position, so there is only one source of
 * truth for "which card is first".
 *
 * Motion follows the scroll, not a timer: cards scale and fade by their
 * distance from the centre of the viewport, so the rail moves *because* the
 * visitor is moving it. Auto-advance only nudges that same scroll, which is
 * why it stops dead the moment a finger touches the rail.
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
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const total = items.length;
  const canLoop = total > VISIBLE;

  /* Scroll to a card. Both the arrows and the auto-advance call this, so the
     rail is never in two states at once. */
  const goTo = useCallback(
    (index: number, smooth = true) => {
      const track = trackRef.current;
      if (!track) return;
      const card = track.children[index] as HTMLElement | undefined;
      if (!card) return;
      track.scrollTo({
        left: card.offsetLeft - track.offsetLeft,
        behavior: smooth && !reduced ? "smooth" : "auto",
      });
    },
    [reduced],
  );

  const step = useCallback(
    (delta: number) => {
      if (!canLoop) return;
      const next = (active + delta + total) % total;
      setActive(next);
      // wrap backwards to the end rather than sliding through every card
      if (next === 0 && delta > 0) goTo(0, true);
      else goTo(next, true);
    },
    [active, canLoop, goTo, total],
  );

  /* Auto-advance nudges the same scroll a thumb would. Paused by hover,
     focus, a hidden tab, or the moment a finger lands on the rail. */
  useEffect(() => {
    if (!canLoop || paused || dragging || reduced) return undefined;
    timer.current = window.setTimeout(() => {
      const next = (active + 1) % total;
      setActive(next);
      goTo(next, true);
    }, DWELL);
    return () => window.clearTimeout(timer.current);
  }, [active, canLoop, paused, dragging, reduced, goTo, total]);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  /* Read the scroll position back into state. This is what makes a thumb drag
     and an arrow click the same thing. */
  const onScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const left = track.scrollLeft;
    let best = 0;
    let bestDist = Infinity;
    Array.from(track.children).forEach((child, i) => {
      const el = child as HTMLElement;
      const dist = Math.abs(el.offsetLeft - track.offsetLeft - left);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    setActive(best);
  }, []);

  if (total === 0) {
    return (
      <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="glass rounded-[24px] px-6 py-14 text-center">
          <p className="text-[13px] text-[var(--text-muted)]">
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
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.14em] text-[var(--accent)]">
            <span
              aria-hidden
              className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
              style={reduced ? undefined : { animation: "shelf-pip 2.4s ease-in-out infinite" }}
            />
            {eyebrow}
          </p>
          <h2
            id="shelf-heading"
            className="mt-2 font-display text-[26px] leading-[1.1] tracking-[-.03em] text-[var(--text)] sm:text-[32px]"
          >
            {heading}
          </h2>
        </div>

        {canLoop && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => step(-1)}
              aria-label="Previous listings"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/70 text-[var(--text-soft)] ring-1 ring-black/10 transition hover:bg-[var(--accent)] hover:text-[#FFFFFF]"
            >
              <ArrowUpRight className="h-4 w-4 -rotate-[135deg]" />
            </button>
            <button
              onClick={() => step(1)}
              aria-label="Next listings"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/70 text-[var(--text-soft)] ring-1 ring-black/10 transition hover:bg-[var(--accent)] hover:text-[#FFFFFF]"
            >
              <ArrowUpRight className="h-4 w-4 rotate-45" />
            </button>
          </div>
        )}
      </div>

      {/* The track is the one source of truth: a real horizontal scroller with
          scroll-snap, so a thumb can drag it on a phone. On desktop the
          arrows and dots move the same scroll. No fake carousel state. */}
      <div className="relative mt-6">
        <div
          ref={trackRef}
          onScroll={onScroll}
          onPointerDown={() => setDragging(true)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onMouseLeave={() => setDragging(false)}
          className="shelf-track flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          style={{ scrollbarWidth: "none" }}
        >
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={reduced ? false : { opacity: 0, y: 14 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: Math.min(i, 3) * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="w-[86%] shrink-0 snap-start sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)]"
            >
              <ShelfTile item={item} active={i === active} />
            </motion.div>
          ))}
          {/* trailing breathing room so the last card can snap to the start */}
          <div aria-hidden className="w-px shrink-0 lg:hidden" />
        </div>

        {/* edge fades, so cards leave the track instead of being cut off */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-[var(--bg)] to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[var(--bg)] to-transparent"
        />
      </div>

      {canLoop && (
        <div className="mt-5 flex items-center justify-center gap-1.5" role="tablist" aria-label="Shelf pages">
          {items.map((item, i) => {
            const isActive = i === active;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={isActive}
                aria-label={item.title}
                onClick={() => {
                  setActive(i);
                  goTo(i, true);
                }}
                className="group py-2"
              >
                <span
                  className={`block h-1 rounded-full transition-all duration-300 ${
                    isActive ? "w-7 bg-[var(--accent)]" : "w-1.5 bg-black/20 group-hover:bg-black/40"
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

function ShelfTile({ item, active }: { item: ShelfCard; active: boolean }) {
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
      className={`group flex h-full flex-col overflow-hidden rounded-[20px] bg-white/70 ring-1 transition-all duration-500 hover:shadow-[0_18px_44px_-22px_var(--hair-strong)] ${
        active
          ? "ring-[var(--accent)]/35 shadow-[0_18px_44px_-26px_var(--hair-strong)]"
          : "ring-black/[.09]"
      }`}
    >
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={reset}
        className="relative aspect-[4/3] overflow-hidden bg-[var(--bg-2)]"
        style={{ perspective: "900px" }}
      >
        {item.image || kind === "uc" ? (
          <img
            src={item.image || UC_ART}
            alt=""
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-contain transition-transform duration-500 ease-out ${
              item.image ? "p-2" : "scale-[1.12] p-1"
            }`}
            style={{ transform: "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))" }}
          />
        ) : (
          <div className="grid h-full place-items-center">
            <Icon className="h-7 w-7 text-[var(--text-faint)]" aria-hidden />
          </div>
        )}

        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2 py-1 text-[10px] font-semibold uppercase tracking-[.08em] text-[var(--text-soft)] backdrop-blur">
          <Icon className="h-3 w-3 text-[var(--accent)]" aria-hidden />
          {label}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
        <div>
          <p className="line-clamp-2 text-[13px] font-semibold leading-[1.35] text-[var(--text)]">
            {item.title}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-faint)]">{item.meta}</p>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-mono text-[14px] font-semibold text-[var(--accent)]">
            {item.price === 0 ? "Ask" : formatPrice(item.price)}
          </span>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-black/[.05] text-[var(--text-soft)] transition group-hover:bg-[var(--accent)] group-hover:text-[#FFFFFF]">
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

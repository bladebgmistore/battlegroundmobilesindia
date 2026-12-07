"use client";

/**
 * Reviews — customer voices on the home page.
 *
 * Three quotes sit on one shelf at a time, out of the full list. The shelf
 * advances on its own so every buyer's words get a turn instead of the same
 * three sitting there forever, and the visitor can drive it with the arrows or
 * the dots. The middle quote is raised a few pixels so the row has a
 * silhouette rather than reading as three identical boxes.
 *
 * Ratings use `aria-label` on the group and `aria-hidden` on the glyphs, so a
 * screen reader hears "Rated 5 out of 5" once instead of five stars.
 */
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface Review {
  name: string;
  label: string;
  body: string;
  rating: number;
}

function Stars({ rating }: { rating: number }) {
  const whole = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className="flex items-center gap-0.5" aria-label={`Rated ${whole} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          aria-hidden
          className={`h-3 w-3 ${i < whole ? "fill-[var(--accent)] text-[var(--accent)]" : "text-[var(--text-muted)]"}`}
          strokeWidth={1.5}
        />
      ))}
    </span>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function Reviews({
  heading = "What buyers say after the handover",
  eyebrow = "Customer reviews",
  reviews,
  className = "",
}: {
  heading?: string;
  eyebrow?: string;
  reviews: Review[];
  className?: string;
}) {
  if (reviews.length === 0) return null;

  return (
    <section className={`mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-black/[.07] pb-5">
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-2 text-[11px] font-medium text-[var(--text-muted)]">
            <span aria-hidden className="h-px w-5 bg-black/20" />
            {eyebrow}
          </p>
          <h2 className="max-w-[28ch] text-balance text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight tracking-[-0.025em] text-[var(--text)]">
            {heading}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Stars rating={5} />
          <span className="text-[12px] text-[var(--text-faint)]">from verified orders</span>
        </div>
      </div>

      <ReviewRail reviews={reviews} />
    </section>
  );
}

/**
 * The rail keeps three cards on screen and rotates the window through the full
 * list. It pauses on hover/focus and when the tab is hidden, and it renders
 * statically (no motion at all) for prefers-reduced-motion rather than
 * animating slowly.
 */
function ReviewRail({ reviews }: { reviews: Review[] }) {
  const reduced = useReducedMotion();
  const [start, setStart] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dir, setDir] = useState(1);
  const timer = useRef<number | undefined>(undefined);

  const total = reviews.length;
  const perPage = 3;
  const canLoop = total > perPage;
  const pages = Math.max(1, Math.ceil(total / perPage));

  const step = useCallback(
    (delta: number) => {
      setDir(delta);
      setStart((prev) => (prev + delta * perPage + total) % total);
    },
    [perPage, total],
  );

  useEffect(() => {
    if (!canLoop || paused || reduced) return undefined;
    timer.current = window.setTimeout(() => step(1), 6000);
    return () => window.clearTimeout(timer.current);
  }, [canLoop, paused, reduced, start, step]);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const visible = useMemo(
    () => Array.from({ length: Math.min(perPage, total) }, (_, i) => reviews[(start + i) % total]),
    [reviews, start, total],
  );

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((review, i) => (
            <motion.li
              key={review.name}
              layout
              initial={{ opacity: 0, x: dir * 28, scale: 0.985 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: dir * -28, scale: 0.985 }}
              transition={
                reduced ? { duration: 0 } : { duration: 0.45, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }
              }
              className={`glass relative flex flex-col justify-between gap-5 rounded-[22px] p-5 transition-transform duration-300 hover:-translate-y-1 ${
                i === 1 ? "lg:-translate-y-3 lg:hover:-translate-y-4" : ""
              } ${i === 2 ? "hidden lg:flex" : i === 1 ? "hidden sm:flex" : ""}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden
                    className="grid h-9 w-9 place-items-center rounded-full bg-black/[.06] text-[11px] font-semibold text-[var(--accent)] ring-1 ring-black/[.08]"
                  >
                    {initials(review.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold leading-tight text-[var(--text)]">{review.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] leading-none text-[var(--text-faint)]">
                      <span aria-hidden className="inline-block h-1 w-1 rounded-full bg-[var(--accent)]" />
                      {review.label}
                    </p>
                  </div>
                </div>
                <Stars rating={review.rating} />
              </div>

              <p className="text-[13px] leading-6 text-[var(--text-soft)]">{review.body}</p>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {canLoop && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={() => step(-1)}
            aria-label="Previous reviews"
            className="grid h-8 w-8 place-items-center rounded-full bg-black/[.05] text-[var(--text-soft)] transition hover:bg-[var(--accent)] hover:text-[#FFFFFF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: pages }).map((_, p) => (
              <button
                key={p}
                onClick={() => {
                  setDir(p * perPage >= start ? 1 : -1);
                  setStart((p * perPage) % total);
                }}
                aria-label={`Reviews page ${p + 1}`}
                aria-current={Math.floor(start / perPage) === p}
                className="py-2"
              >
                <span
                  className={`block h-1 rounded-full transition-all duration-300 ${
                    Math.floor(start / perPage) === p
                      ? "w-6 bg-[var(--accent)]"
                      : "w-1.5 bg-black/20 hover:bg-black/40"
                  }`}
                />
              </button>
            ))}
          </div>
          <button
            onClick={() => step(1)}
            aria-label="Next reviews"
            className="grid h-8 w-8 place-items-center rounded-full bg-black/[.05] text-[var(--text-soft)] transition hover:bg-[var(--accent)] hover:text-[#FFFFFF]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default Reviews;

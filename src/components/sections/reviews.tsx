"use client";

/**
 * Reviews — customer voices on the home page.
 *
 * Not a carousel of floating cards: three quotes sit on one shelf, each with a
 * verified mark and a star rating drawn from the same icon set. The middle
 * quote is raised a few pixels so the row has a silhouette rather than reading
 * as three identical boxes.
 *
 * Ratings use `aria-label` on the group and `aria-hidden` on the glyphs, so a
 * screen reader hears "Rated 5 out of 5" once instead of five stars.
 */
import { Star } from "lucide-react";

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
          className={`h-3 w-3 ${i < whole ? "fill-[#B8351F] text-[#B8351F]" : "text-white/20"}`}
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
          <p className="flex items-center gap-2 text-[11px] font-medium text-[#6B6558]">
            <span aria-hidden className="h-px w-5 bg-black/20" />
            {eyebrow}
          </p>
          <h2 className="max-w-[28ch] text-balance text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight tracking-[-0.025em] text-[#101010]">
            {heading}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Stars rating={5} />
          <span className="text-[12px] text-[#867E6E]">from verified orders</span>
        </div>
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.slice(0, 3).map((review, i) => (
          <li
            key={review.name}
            className={`glass relative flex flex-col justify-between gap-5 rounded-[22px] p-5 transition-transform duration-300 hover:-translate-y-1 ${
              i === 1 ? "lg:-translate-y-3 lg:hover:-translate-y-4" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden
                  className="grid h-9 w-9 place-items-center rounded-full bg-black/[.06] text-[11px] font-semibold text-[#B8351F] ring-1 ring-black/[.08]"
                >
                  {initials(review.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold leading-tight text-[#101010]">{review.name}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] leading-none text-[#867E6E]">
                    <span aria-hidden className="inline-block h-1 w-1 rounded-full bg-[#B8351F]" />
                    {review.label}
                  </p>
                </div>
              </div>
              <Stars rating={review.rating} />
            </div>

            <p className="text-[13px] leading-6 text-[#3A3730]">{review.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Reviews;

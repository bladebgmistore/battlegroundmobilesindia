"use client";

/**
 * HERO SECTION 9 — Aurora Glass edition
 *
 * Split hero: copy + actions + stat rail on the left, a three-frame image
 * collage on the right. Lifted from the 21st.dev "hero-section-9" pattern
 * and re-authored against this project's tokens:
 *
 *   - shadcn-shaped API (`Button` + `variant`, `cn`, `@/components/ui/*`)
 *   - every colour comes from the Aurora Glass palette, never the raw
 *     blue/purple/green placeholder blobs from the original
 *   - motion is translate/scale only above the fold, never `opacity: 0`
 *     in an SSR-visible `initial` (see site-chrome.tsx incident)
 *   - respects `prefers-reduced-motion`
 *   - floating decoration degrades to a static layout with motion off
 *
 * Props are identical to the source component so it stays a drop-in.
 */

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* ── Contract ─────────────────────────────────────────────────────── */

export interface HeroStat {
  value: string;
  label: string;
  icon: ReactNode;
}

export interface HeroAction {
  text: string;
  onClick: () => void;
  variant?: "primary" | "gold" | "outline" | "ghost" | "whatsapp" | "proof";
  className?: string;
}

export interface HeroSectionProps {
  /** Section counter shown ahead of the eyebrow, e.g. "01". */
  index?: string;
  eyebrow?: string;
  title: ReactNode;
  subtitle: string;
  actions: HeroAction[];
  stats: HeroStat[];
  images: string[];
  /** Alt text per collage frame; falls back to the frame's position. */
  imageAlts?: string[];
  className?: string;
}

/* ── Motion ───────────────────────────────────────────────────────── */

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.06 } },
};

/* Translate-only on the hidden leg: the copy is server-rendered and must
   never depend on hydration to become readable. */
const itemVariants = {
  hidden: { y: 18 },
  visible: { y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const } },
};

const frameVariants = {
  hidden: { scale: 0.94, y: 14 },
  visible: { scale: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const } },
};

const floatVariants = {
  animate: {
    y: [0, -10, 0],
    transition: { duration: 7, repeat: Infinity, ease: "easeInOut" as const },
  },
};

/* ── Component ────────────────────────────────────────────────────── */

export default function HeroSection({
  index = "01",
  eyebrow = "Featured",
  title,
  subtitle,
  actions,
  stats,
  images,
  imageAlts = [],
  className,
}: HeroSectionProps) {
  const reduced = useReducedMotion();
  const frames = images.slice(0, 3);
  const hasFrames = frames.length > 0;
  const alt = (i: number, fallback: string) => imageAlts[i] || fallback;

  return (
    <section
      className={cn("relative w-full overflow-x-clip pb-16 pt-28 sm:pb-24 sm:pt-32", className)}
      aria-labelledby="hero-title"
    >
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* ── Left: copy, actions, stats ──────────────────────────── */}
          <motion.div
            className="flex flex-col items-start lg:col-span-7"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* numbered eyebrow — replaces the retired `//` convention */}
            <motion.p
              variants={itemVariants}
              className="flex items-center gap-2 font-mono text-[12px] font-medium text-[#9aa6bc]"
            >
              <span className="text-[#ffb84d]">{index}</span>
              <span aria-hidden className="h-px w-6 bg-white/20" />
              <span>{eyebrow}</span>
            </motion.p>

            <motion.h1
              id="hero-title"
              variants={itemVariants}
              className="mt-6 font-display text-[clamp(2.5rem,6vw,4.25rem)] font-semibold leading-[0.98] tracking-[-0.028em] text-[#f2f5fa]"
            >
              {title}
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="mt-6 max-w-[46ch] text-[15px] leading-relaxed text-[#c6cfdd] sm:text-base"
            >
              {subtitle}
            </motion.p>

            <motion.div variants={itemVariants} className="mt-9 flex flex-wrap items-center gap-3">
              {actions.map((action) => (
                <Button
                  key={action.text}
                  variant={action.variant ?? "primary"}
                  size="lg"
                  className={action.className}
                  onClick={action.onClick}
                >
                  {action.text}
                </Button>
              ))}
            </motion.div>

            {/* stat rail — a rule-separated row, not three boxes */}
            <motion.dl
              variants={itemVariants}
              className="mt-12 flex w-full flex-wrap items-stretch gap-x-8 gap-y-6 border-t border-white/[.07] pt-7"
            >
              {stats.map((stat) => (
                <div key={stat.label + stat.value} className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/[.045] text-[#ffb84d] ring-1 ring-white/[.06]"
                  >
                    {stat.icon}
                  </span>
                  <div>
                    <dt className="sr-only">{stat.label}</dt>
                    <dd className="font-display text-xl font-semibold leading-none tracking-[-0.02em] text-[#f2f5fa] tabular-nums">
                      {stat.value}
                    </dd>
                    <dd className="mt-1.5 font-mono text-[11px] font-medium text-[#7e8aa0]">{stat.label}</dd>
                  </div>
                </div>
              ))}
            </motion.dl>
          </motion.div>

          {/* ── Right: three-frame collage ──────────────────────────── */}
          <motion.div
            className="relative mx-auto h-[380px] w-full max-w-[540px] sm:h-[480px] lg:col-span-5 lg:h-[520px] lg:max-w-none"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            aria-label={hasFrames ? "Featured listings" : undefined}
            role={hasFrames ? "group" : undefined}
            aria-hidden={hasFrames ? undefined : true}
          >
            {/* aurora light behind the stack, not coloured balloon shapes */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10"
              style={{
                background:
                  "radial-gradient(ellipse 70% 55% at 55% 45%, rgba(255,184,77,.13) 0%, rgba(126,227,216,.07) 45%, transparent 72%)",
                filter: "blur(18px)",
              }}
            />

            {frames[0] && (
              <motion.figure
                variants={frameVariants}
                className="absolute left-1/2 top-0 w-[62%] -translate-x-1/2"
                whileHover={reduced ? undefined : { y: -6, rotate: -1 }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
              >
                <div className="glass overflow-hidden rounded-[26px] /* bezel */ p-1.5">
                  <img
                    src={frames[0]}
                    alt={alt(0, "Featured listing")}
                    className="h-44 w-full rounded-[20px] /* frame */ object-cover sm:h-60"
                    loading="eager"
                    decoding="async"
                  />
                </div>
              </motion.figure>
            )}

            {frames[1] && (
              <motion.figure
                variants={frameVariants}
                className="absolute right-0 top-[38%] w-[46%]"
                whileHover={reduced ? undefined : { y: -6, rotate: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
              >
                <motion.div
                  animate={reduced ? undefined : "animate"}
                  variants={floatVariants}
                  transition={{ delay: 0.5 }}
                >
                  <div className="glass overflow-hidden rounded-[22px] /* bezel */ p-1.5">
                    <img
                      src={frames[1]}
                      alt={alt(1, "Second featured listing")}
                      className="h-32 w-full rounded-[16px] /* frame */ object-cover sm:h-44"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </motion.div>
              </motion.figure>
            )}

            {frames[2] && (
              <motion.figure
                variants={frameVariants}
                className="absolute bottom-0 left-0 w-[42%]"
                whileHover={reduced ? undefined : { y: -6, rotate: -1 }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
              >
                <motion.div
                  animate={reduced ? undefined : "animate"}
                  variants={floatVariants}
                  transition={{ delay: 1 }}
                >
                  <div className="glass overflow-hidden rounded-[20px] /* frame */ p-1.5">
                    <img
                      src={frames[2]}
                      alt={alt(2, "Third featured listing")}
                      className="h-28 w-full rounded-[14px] /* frame */ object-cover sm:h-36"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </motion.div>
              </motion.figure>
            )}

            {/* a quiet amber rim so the stack has an edge without a border */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-6 bottom-2 h-px bg-gradient-to-r from-transparent via-[#ffb84d]/35 to-transparent"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** Convenience wrapper so a page can drop in a demo without prop drilling. */
export { floatVariants };

"use client";

/**
 * Scroll-reveal primitives (framer-motion).
 *
 * Legacy sections still use AOS `data-aos` attributes, handled by
 * `GamingEnhancements` + the inline stylesheet in `app/layout.tsx`. That pair
 * already follows the correct pattern: content is visible by default and only
 * becomes "pre-reveal" after a mounted client adds `.reveal-ready` to <html>,
 * so a browser without JS still sees a complete page.
 *
 * These framer components must not regress that. They therefore start from
 * `initial={false}` — no `opacity: 0` is ever serialised into the SSR HTML —
 * and animate in on `whileInView`. If hydration never happens the content is
 * simply present, which is the correct failure mode.
 *
 * `prefers-reduced-motion` is honoured by the shared CSS below; the motion
 * library also skips the transform when the user asks for less movement.
 */
import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className = "",
  once = true,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  once?: boolean;
}) {
  return (
    <motion.div
      initial={false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-80px" }}
      transition={{ duration: 0.7, delay, ease: [0.21, 0.47, 0.32, 0.98] }}
      className={className}
      data-reveal
      style={{ ["--reveal-y" as string]: `${y}px` }}
    >
      {children}
    </motion.div>
  );
}

export function Stagger({
  children,
  className = "",
  gap = 0.08,
}: {
  children: ReactNode;
  className?: string;
  gap?: number;
}) {
  return (
    <motion.div
      initial={false}
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: {},
        show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: [0.21, 0.47, 0.32, 0.98] } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

"use client";

import { motion, type Variants } from "motion/react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/**
 * FeatureCard — adapted from Watermelon UI
 * (src/components/landing/animated-bento.tsx, MIT, © WatermelonCorp).
 *
 * The signature detail is the four 2×2px corner brackets plus the
 * `[ LABEL ]` mono caption in the top-left.
 */
export function FeatureCard({
  title,
  variants,
  className,
  innerClassName,
  children,
  accent = false,
}: {
  title: string;
  variants: Variants;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
  accent?: boolean;
}) {
  return (
    <motion.div
      variants={variants}
      className={cn(
        "group relative h-full w-full border bg-black/40 backdrop-blur-md transition-colors duration-300",
        accent ? "border-primary/20 bg-primary/5 hover:bg-primary/[.08]" : "border-white/10 hover:bg-white/[.02]",
        className,
      )}
    >
      {/* corner accents */}
      <div className={cn("absolute left-0 top-0 h-2 w-2 border-l border-t", accent ? "border-primary" : "border-white/40")} />
      <div className={cn("absolute right-0 top-0 h-2 w-2 border-r border-t", accent ? "border-primary" : "border-white/40")} />
      <div className={cn("absolute bottom-0 left-0 h-2 w-2 border-b border-l", accent ? "border-primary" : "border-white/40")} />
      <div className={cn("absolute bottom-0 right-0 h-2 w-2 border-b border-r", accent ? "border-primary" : "border-white/40")} />

      <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-6">
        <div className="absolute left-5 top-5 z-10">
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/40 transition-colors group-hover:text-white/80">
            {title}
          </span>
        </div>
        <div className={cn("flex w-full origin-center justify-center", innerClassName)}>{children}</div>
      </div>
    </motion.div>
  );
}

/** Shared motion variants used by every Watermelon landing block. */
export const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
};

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.2, 0, 0, 1] } },
};

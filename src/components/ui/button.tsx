"use client";

/**
 * Watermelon UI-inspired button primitives (original implementation).
 * Variants: primary (lime), gold (UC), outline (glass), ghost, whatsapp, proof.
 * Built on motion.dev `motion.button` for springy press physics.
 */
import { motion } from "framer-motion";
import type { ReactNode } from "react";

type Variant = "primary" | "gold" | "outline" | "ghost" | "whatsapp" | "proof";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 font-bold tracking-[.06em] uppercase select-none disabled:opacity-50 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-br from-lime-300 via-lime-400 to-lime-600 text-[#0a0f05] border border-lime-300/60 shadow-[0_6px_24px_rgba(163,230,53,.28)] hover:shadow-[0_12px_32px_rgba(163,230,53,.42)] hover:brightness-105",
  gold:
    "bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 text-[#1c1202] border border-amber-200/60 shadow-[0_6px_24px_rgba(251,191,36,.28)] hover:shadow-[0_12px_32px_rgba(251,191,36,.42)] hover:brightness-105",
  outline:
    "border border-white/15 bg-white/[.04] text-slate-200 backdrop-blur hover:border-lime-400/50 hover:text-lime-200 hover:bg-lime-400/[.07]",
  ghost: "text-slate-300 hover:text-white hover:bg-white/[.06]",
  whatsapp:
    "bg-gradient-to-br from-green-400 via-green-500 to-green-700 text-[#04150a] border border-green-400/50 shadow-[0_6px_24px_rgba(34,197,94,.28)] hover:shadow-[0_12px_32px_rgba(34,197,94,.4)]",
  proof:
    "border border-emerald-400/40 bg-emerald-400/[.08] text-emerald-300 hover:bg-emerald-400/[.16] hover:text-emerald-200",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[11px] rounded-xl",
  md: "h-12 px-6 text-xs rounded-2xl",
  lg: "h-14 px-8 text-sm rounded-2xl",
};

type MotionButtonProps = Omit<
  React.ComponentProps<typeof motion.button>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationComplete" | "onDragTransition"
>;

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
} & MotionButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  children,
  href,
  external = false,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  href: string;
  external?: boolean;
}) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  if (external) {
    return (
      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        whileTap={{ scale: 0.96 }}
        whileHover={{ y: -2 }}
        transition={{ type: "spring", stiffness: 400, damping: 22 }}
        className={cls}
      >
        {children}
      </motion.a>
    );
  }
  return (
    <motion.a
      href={href}
      whileTap={{ scale: 0.96 }}
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className={cls}
    >
      {children}
    </motion.a>
  );
}

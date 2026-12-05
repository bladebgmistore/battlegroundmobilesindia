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
  "inline-flex items-center justify-center gap-2 font-mono text-[11px] font-medium select-none disabled:opacity-40 disabled:pointer-events-none rounded-2xl";

const variants: Record<Variant, string> = {
  primary:
    "bg-[#ffb84d] text-[#1a1000] border border-[#ffb84d] hover:bg-[#ffc76e]",
  gold:
    "bg-[#7ee3d8] text-[#2a3450] border border-[#7ee3d8] hover:bg-[#ffc76e]",
  outline:
    "border border-white/22 bg-transparent text-[#c6cfdd] hover:border-[#ffb84d] hover:bg-white/[.05] hover:text-[#f2f5fa]",
  ghost: "text-[#9aa6bc] hover:text-[#f2f5fa] hover:bg-white/[.05]",
  whatsapp:
    "border border-[#5fe0b0]/50 bg-transparent text-[#5fe0b0] hover:border-[#5fe0b0] hover:bg-[#5fe0b0]/[.12]",
  proof:
    "border border-white/22 bg-transparent text-[#c6cfdd] hover:border-[#ffb84d] hover:text-[#f2f5fa]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[11px]",
  md: "h-12 px-6",
  lg: "h-14 px-8 text-[12px]",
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
      whileTap={{ x: 2, y: 2 }}
      whileHover={{ x: -2, y: -2 }}
      transition={{ type: "spring", stiffness: 600, damping: 28 }}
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
        whileTap={{ x: 2, y: 2 }}
        whileHover={{ x: -2, y: -2 }}
        transition={{ type: "spring", stiffness: 600, damping: 28 }}
        className={cls}
      >
        {children}
      </motion.a>
    );
  }
  return (
    <motion.a
      href={href}
      whileTap={{ x: 2, y: 2 }}
      whileHover={{ x: -2, y: -2 }}
      transition={{ type: "spring", stiffness: 600, damping: 28 }}
      className={cls}
    >
      {children}
    </motion.a>
  );
}

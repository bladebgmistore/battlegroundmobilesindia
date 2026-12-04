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
  "inline-flex items-center justify-center gap-2 font-mono text-[11px] font-bold tracking-[.14em] uppercase select-none disabled:opacity-40 disabled:pointer-events-none rounded-[2px]";

const variants: Record<Variant, string> = {
  primary:
    "bg-[#c8ff3d] text-[#0a0f00] border border-[#c8ff3d] shadow-[4px_4px_0_0_rgba(0,0,0,.6)] hover:bg-[#d8ff6b]",
  gold:
    "bg-[#ffc233] text-[#1a1200] border border-[#ffc233] shadow-[4px_4px_0_0_rgba(0,0,0,.6)] hover:bg-[#ffd05e]",
  outline:
    "border border-white/22 bg-transparent text-[#c3c4bf] hover:border-[#c8ff3d] hover:bg-white/[.05] hover:text-[#f4f4f2]",
  ghost: "text-[#8a8c85] hover:text-[#f4f4f2] hover:bg-white/[.05]",
  whatsapp:
    "border border-[#3ddc97]/50 bg-transparent text-[#3ddc97] hover:border-[#3ddc97] hover:bg-[#3ddc97]/[.12]",
  proof:
    "border border-[#35e6d0]/45 bg-transparent text-[#35e6d0] hover:border-[#35e6d0] hover:bg-[#35e6d0]/[.1]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[10px]",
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

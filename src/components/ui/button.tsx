"use client";

/**
 * Watermelon UI-inspired button primitives (original implementation).
 * Variants: primary (vermilion), gold (UC), outline (glass), ghost, whatsapp, proof.
 * Built on motion.dev `motion.button` for springy press physics.
 */
import { motion } from "framer-motion";
import { cloneElement, isValidElement, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type Variant =
  | "default"
  | "primary"
  | "gold"
  | "secondary"
  | "outline"
  | "ghost"
  | "link"
  | "destructive"
  | "whatsapp"
  | "proof";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex items-center justify-center gap-2 text-[13px] font-medium select-none disabled:opacity-40 disabled:pointer-events-none rounded-full backdrop-blur-sm transition-[transform,box-shadow,background-color] duration-300";

const variants: Record<Variant, string> = {
  /* Filled variants are frosted accent glass: a translucent wash plus a
     bright rim and an inner sheen, so the button reads as a pane of lit
     glass rather than an opaque chip. */
  default:
    "bg-[linear-gradient(180deg,#C4452A,#A62E19)] text-[#FFFFFF] border border-black/10 shadow-[0_8px_24px_-12px_rgba(184, 53, 31,.5),inset_0_1px_0_rgba(255,255,255,.22)] hover:bg-[linear-gradient(180deg,#D9633F,#B8351F)] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#B8351F]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F1EA]",
  primary:
    "bg-[linear-gradient(180deg,#C4452A,#A62E19)] text-[#FFFFFF] border border-black/10 shadow-[0_8px_24px_-12px_rgba(184, 53, 31,.5),inset_0_1px_0_rgba(255,255,255,.22)] hover:bg-[linear-gradient(180deg,#D9633F,#B8351F)] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#B8351F]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F1EA]",
  gold:
    "bg-[linear-gradient(180deg,#D9633F,#B8351F)] text-[#FFFFFF] border border-black/10 shadow-[inset_0_1px_0_rgba(255,255,255,.22)] hover:-translate-y-0.5",
  secondary:
    "bg-[linear-gradient(180deg,#D9633F,#B8351F)] text-[#FFFFFF] border border-black/10 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#B8351F]/60",
  outline:
    "border border-black/22 bg-black/[.045] backdrop-blur-xl text-[#3A3730] shadow-[inset_0_1px_0_rgba(255,255,255,.08)] hover:border-[#B8351F]/40 hover:bg-white/[.72] hover:text-[#101010] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#B8351F]/60",
  ghost: "text-[#6B6558] hover:text-[#101010] hover:bg-white/[.72] focus-visible:ring-2 focus-visible:ring-black/25",
  link: "text-[#B8351F] underline-offset-4 hover:underline",
  destructive:
    "bg-[#C0392B] text-[#FFFFFF] border border-black/30 hover:bg-[#D9633F]/90 focus-visible:ring-2 focus-visible:ring-[#C0392B]/60",
  whatsapp:
    "border border-[#B8351F]/45 bg-[#B8351F]/[.08] backdrop-blur-xl text-[#B8351F] hover:border-[#B8351F]/70 hover:bg-[#B8351F]/[.16] hover:-translate-y-0.5",
  proof:
    "border border-black/20 bg-black/[.035] backdrop-blur-xl text-[#3A3730] hover:border-[#B8351F]/40 hover:text-[#101010]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[12px]",
  md: "h-12 px-6",
  lg: "h-12 px-7 text-[13.5px]",
  icon: "h-11 w-11 p-0",
};

type MotionButtonProps = Omit<
  React.ComponentProps<typeof motion.button>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onAnimationComplete" | "onDragTransition"
>;

export function Button({
  variant = "default",
  size = "md",
  className = "",
  children,
  asChild = false,
  ...props
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  /** Render the caller's child (usually a <Link>) instead of a <button>. */
  asChild?: boolean;
} & MotionButtonProps) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;

  /* shadcn's `asChild` lets a link wear a button's clothes without nesting an
     <a> inside a <button>. Radix Slot is not used here because this primitive
     is a motion.button, not a plain button; cloning the child and handing it
     the same motion handlers keeps the press physics either way. */
  if (asChild && isValidElement(children)) {
    const child = children as React.ReactElement<Record<string, unknown>>;
    const childProps = child.props;
    return cloneElement(child, {
      ...props,
      ...childProps,
      className: cn(cls, childProps.className as string | undefined),
    });
  }

  return (
    <motion.button
      whileTap={{ x: 2, y: 2 }}
      whileHover={{ x: -2, y: -2 }}
      transition={{ type: "spring", stiffness: 600, damping: 28 }}
      className={cls}
      {...props}
    >
      {children}
    </motion.button>
  );
}

export type ButtonComponentProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
} & MotionButtonProps;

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
        className={`${cls} focus-visible:ring-2 focus-visible:ring-[#B8351F]/60`}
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

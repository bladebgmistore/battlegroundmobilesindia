"use client";

/**
 * Watermelon UI-inspired button primitives (original implementation).
 * Variants: primary (lime), gold (UC), outline (glass), ghost, whatsapp, proof.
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
  "inline-flex items-center justify-center gap-2 font-mono text-[11px] font-medium select-none disabled:opacity-40 disabled:pointer-events-none rounded-2xl";

const variants: Record<Variant, string> = {
  default:
    "bg-[#ffb84d] text-[#1a1000] hover:bg-[#ffc76e] focus-visible:ring-2 focus-visible:ring-[#ffb84d]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14]",
  primary:
    "bg-[#ffb84d] text-[#1a1000] border border-[#ffb84d] hover:bg-[#ffc76e] focus-visible:ring-2 focus-visible:ring-[#ffb84d]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14]",
  gold:
    "bg-[#7ee3d8] text-[#2a3450] border border-[#7ee3d8] hover:bg-[#ffc76e]",
  secondary:
    "bg-[#7ee3d8] text-[#071018] hover:bg-[#9af0e6] focus-visible:ring-2 focus-visible:ring-[#7ee3d8]/60",
  outline:
    "border border-white/22 bg-transparent text-[#c6cfdd] hover:border-[#ffb84d] hover:bg-white/[.05] hover:text-[#f2f5fa] focus-visible:ring-2 focus-visible:ring-[#ffb84d]/60",
  ghost: "text-[#9aa6bc] hover:text-[#f2f5fa] hover:bg-white/[.05] focus-visible:ring-2 focus-visible:ring-white/25",
  link: "text-[#ffb84d] underline-offset-4 hover:underline",
  destructive:
    "bg-[#ff7b7b] text-[#1a0a0a] hover:bg-[#ff9b9b] focus-visible:ring-2 focus-visible:ring-[#ff7b7b]/60",
  whatsapp:
    "border border-[#5fe0b0]/50 bg-transparent text-[#5fe0b0] hover:border-[#5fe0b0] hover:bg-[#5fe0b0]/[.12]",
  proof:
    "border border-white/22 bg-transparent text-[#c6cfdd] hover:border-[#ffb84d] hover:text-[#f2f5fa]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[11px]",
  md: "h-12 px-6",
  lg: "h-14 px-8 text-[12px]",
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
        className={`${cls} focus-visible:ring-2 focus-visible:ring-[#ffb84d]/60`}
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

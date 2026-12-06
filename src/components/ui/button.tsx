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
  "inline-flex items-center justify-center gap-2 text-[13px] font-medium select-none disabled:opacity-40 disabled:pointer-events-none rounded-full backdrop-blur-sm transition-[transform,box-shadow,background-color] duration-300";

const variants: Record<Variant, string> = {
  /* Filled variants are frosted accent glass: a translucent wash plus a
     bright rim and an inner sheen, so the button reads as a pane of lit
     glass rather than an opaque chip. */
  default:
    "bg-[linear-gradient(180deg,rgba(182,236,255,.9),rgba(143,220,255,.72))] text-[#03141d] border border-white/45 shadow-[0_8px_24px_-12px_rgba(143,220,255,.5),inset_0_1px_0_rgba(255,255,255,.6)] hover:bg-[linear-gradient(180deg,rgba(198,242,255,.95),rgba(160,228,255,.8))] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#8fdcff]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060a12]",
  primary:
    "bg-[linear-gradient(180deg,rgba(182,236,255,.9),rgba(143,220,255,.72))] text-[#03141d] border border-white/45 shadow-[0_8px_24px_-12px_rgba(143,220,255,.5),inset_0_1px_0_rgba(255,255,255,.6)] hover:bg-[linear-gradient(180deg,rgba(198,242,255,.95),rgba(160,228,255,.8))] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#8fdcff]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060a12]",
  gold:
    "bg-[linear-gradient(180deg,rgba(168,204,255,.88),rgba(127,182,255,.7))] text-[#04121f] border border-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,.55)] hover:-translate-y-0.5",
  secondary:
    "bg-[linear-gradient(180deg,rgba(168,204,255,.88),rgba(127,182,255,.7))] text-[#04121f] border border-white/40 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#7fb6ff]/60",
  outline:
    "border border-white/22 bg-white/[.045] backdrop-blur-xl text-[#c6cfdd] shadow-[inset_0_1px_0_rgba(255,255,255,.08)] hover:border-[#8fdcff]/40 hover:bg-white/[.08] hover:text-[#f2f5fa] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#8fdcff]/60",
  ghost: "text-[#9aa6bc] hover:text-[#f2f5fa] hover:bg-white/[.06] focus-visible:ring-2 focus-visible:ring-white/25",
  link: "text-[#8fdcff] underline-offset-4 hover:underline",
  destructive:
    "bg-[#ff7b7b]/85 text-[#1a0a0a] border border-white/30 hover:bg-[#ff9b9b]/90 focus-visible:ring-2 focus-visible:ring-[#ff7b7b]/60",
  whatsapp:
    "border border-[#6ee7c4]/45 bg-[#6ee7c4]/[.08] backdrop-blur-xl text-[#6ee7c4] hover:border-[#6ee7c4]/70 hover:bg-[#6ee7c4]/[.16] hover:-translate-y-0.5",
  proof:
    "border border-white/20 bg-white/[.035] backdrop-blur-xl text-[#c6cfdd] hover:border-[#8fdcff]/40 hover:text-[#f2f5fa]",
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
        className={`${cls} focus-visible:ring-2 focus-visible:ring-[#8fdcff]/60`}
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

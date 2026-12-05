"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/**
 * Heading — adapted from Watermelon UI (src/components/landing/heading.tsx,
 * MIT, © WatermelonCorp). `font-heading` is wired to Inter in globals.css.
 */
export default function Heading({
  className,
  children,
  as = "h2",
  variant = "medium",
}: {
  className?: string;
  children: ReactNode;
  as?: "h1" | "h2" | "h3";
  variant?: "big" | "medium" | "small" | "none";
}) {
  const Tag = as;
  const variants = {
    big: "text-4xl md:text-6xl lg:text-[72px] leading-[1.02]",
    medium: "text-xl md:text-2xl lg:text-3xl leading-[1.1]",
    small: "text-lg md:text-xl leading-[1.15]",
    none: "",
  };
  return (
    <Tag className={cn("font-heading font-extrabold tracking-[-.04em]", variants[variant], className)}>
      {children}
    </Tag>
  );
}

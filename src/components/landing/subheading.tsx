"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/**
 * SubHeading — adapted from Watermelon UI (src/components/landing/subheading.tsx,
 * MIT, © WatermelonCorp).
 */
export default function SubHeading({
  children,
  as = "p",
  variant = "medium",
  className,
}: {
  children: ReactNode;
  as?: "p" | "h3" | "h2";
  variant?: "small" | "medium" | "big";
  className?: string;
}) {
  const variants = {
    big: "text-base md:text-lg lg:text-xl",
    medium: "text-sm md:text-base",
    small: "text-xs md:text-sm",
  };
  const Tag = as;

  return (
    <Tag className={cn("font-mono text-muted-foreground", variants[variant], className)}>
      {children}
    </Tag>
  );
}

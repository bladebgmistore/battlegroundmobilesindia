"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/**
 * Container — adapted verbatim from Watermelon UI landing blocks
 * (src/components/landing/container.tsx, MIT, © WatermelonCorp).
 */
export default function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[1440px] px-4 md:px-8 lg:px-12 xl:px-16", className)}>
      {children}
    </div>
  );
}

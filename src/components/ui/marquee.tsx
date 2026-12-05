"use client";

/** Watermelon UI-inspired infinite marquee ticker. */
import type { ReactNode } from "react";

export function Marquee({
  children,
  className = "",
  speed = 28,
}: {
  children: ReactNode;
  className?: string;
  speed?: number;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`} aria-hidden>
      <div
        className="flex w-max items-center gap-8 pr-8 animate-marquee"
        style={{ animationDuration: `${speed}s` }}
      >
        {children}
        {children}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#0a1020] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#0a1020] to-transparent" />
    </div>
  );
}

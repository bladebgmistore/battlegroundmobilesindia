"use client";

/**
 * Skeleton — adapted from Watermelon UI (MIT License,
 * © 2026 Watermelon Platform Contributors, github.com/WatermelonCorp).
 * Re-themed to Neon Battleground tokens.
 */
import type { ReactNode } from "react";

export function Skeleton({ className = "", children }: { className?: string; children?: ReactNode }) {
  return (
    <div className={`animate-pulse rounded-xl bg-white/[.06] ${className}`} aria-hidden>
      {children}
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[20px] border border-white/[.08] bg-white/[.02]">
      <Skeleton className="aspect-[1.22] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
        <div className="grid grid-cols-2 gap-2 pt-2">
          <Skeleton className="h-11 rounded-2xl" />
          <Skeleton className="h-11 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

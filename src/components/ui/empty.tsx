"use client";

/**
 * Empty state — adapted from Watermelon UI (MIT License,
 * © 2026 Watermelon Platform Contributors, github.com/WatermelonCorp).
 * Re-themed to Neon Battleground tokens.
 */
import type { ReactNode } from "react";

export function Empty({
  icon,
  title,
  description,
  action,
  className = "",
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex w-full flex-col items-center justify-center gap-3 rounded-[24px] border border-dashed border-white/15 bg-white/[.02] p-10 text-center ${className}`}
    >
      {icon && (
        <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl border border-lime-400/25 bg-lime-400/10 text-2xl text-lime-300">
          {icon}
        </div>
      )}
      <p className="text-base font-bold text-white">{title}</p>
      {description && <p className="max-w-sm text-sm leading-6 text-slate-400">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

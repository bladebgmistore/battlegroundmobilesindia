"use client";

/** Watermelon UI-inspired badge / chip primitives. */
import type { ReactNode } from "react";

type Tone = "lime" | "gold" | "cyan" | "success" | "danger" | "neutral";

const tones: Record<Tone, string> = {
  lime: "border-lime-400/30 bg-lime-400/10 text-lime-300",
  gold: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  cyan: "border-cyan-400/30 bg-cyan-400/10 text-cyan-300",
  success: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  danger: "border-red-400/30 bg-red-400/10 text-red-300",
  neutral: "border-white/15 bg-white/[.06] text-slate-300",
};

export function Badge({
  tone = "lime",
  className = "",
  children,
  dot = false,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
  dot?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[9px] font-extrabold tracking-[.14em] uppercase ${tones[tone]} ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />}
      {children}
    </span>
  );
}

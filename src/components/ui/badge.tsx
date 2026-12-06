"use client";

/** Watermelon UI-inspired badge / chip primitives. */
import type { ReactNode } from "react";

type Tone = "lime" | "gold" | "success" | "danger" | "neutral";

const tones: Record<Tone, string> = {
  lime: "border-[#ffb84d]/38 bg-[#ffb84d]/[.1] text-[#ffb84d]",
  gold: "border-[#7ee3d8]/35 bg-[#7ee3d8]/[.1] text-[#7ee3d8]",
  success: "border-[#5fe0b0]/32 bg-[#5fe0b0]/[.1] text-[#5fe0b0]",
  danger: "border-[#ff7b7b]/35 bg-[#ff7b7b]/[.1] text-[#ff7b7b]",
  neutral: "border-white/15 bg-white/[.05] text-[#c6cfdd]",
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
      className={`inline-flex items-center gap-1.5 rounded-2xl border px-2 py-0.5 font-mono text-[11px] font-medium ${tones[tone]} ${className}`}
    >
      {dot && <span className="h-1 w-1 bg-current animate-pulse" />}
      {children}
    </span>
  );
}

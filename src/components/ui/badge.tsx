"use client";

/** Watermelon UI-inspired badge / chip primitives. */
import type { ReactNode } from "react";

type Tone = "lime" | "gold" | "cyan" | "success" | "danger" | "neutral";

const tones: Record<Tone, string> = {
  lime: "border-[#5eead4]/38 bg-[#5eead4]/[.1] text-[#5eead4]",
  gold: "border-[#f5b942]/35 bg-[#f5b942]/[.1] text-[#f5b942]",
  cyan: "border-[#7dd3fc]/35 bg-[#7dd3fc]/[.1] text-[#7dd3fc]",
  success: "border-[#3ddc97]/32 bg-[#3ddc97]/[.1] text-[#3ddc97]",
  danger: "border-[#ff5b5b]/35 bg-[#ff5b5b]/[.1] text-[#ff5b5b]",
  neutral: "border-white/15 bg-white/[.05] text-[#c3c4bf]",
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
      className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono text-[9px] font-bold tracking-[.16em] uppercase ${tones[tone]} ${className}`}
    >
      {dot && <span className="h-1 w-1 bg-current animate-pulse" />}
      {children}
    </span>
  );
}

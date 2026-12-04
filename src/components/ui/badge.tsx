"use client";

/** Watermelon UI-inspired badge / chip primitives. */
import type { ReactNode } from "react";

type Tone = "lime" | "gold" | "cyan" | "success" | "danger" | "neutral";

const tones: Record<Tone, string> = {
  lime: "border-[#c8ff3d]/38 bg-[#c8ff3d]/[.1] text-[#c8ff3d]",
  gold: "border-[#ffc233]/35 bg-[#ffc233]/[.1] text-[#ffc233]",
  cyan: "border-[#35e6d0]/35 bg-[#35e6d0]/[.1] text-[#35e6d0]",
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

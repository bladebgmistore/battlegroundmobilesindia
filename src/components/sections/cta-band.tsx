"use client";

/**
 * CtaBand — the one rich moment: an amber-lit glass panel with a single
 * primary action and a quiet secondary. Everything else on the page stays
 * quiet so this reads as the decision point.
 */
import Link from "next/link";
import type { ReactNode } from "react";

/** Writes --mx/--my so .glow-follow can track the pointer without React state. */
function trackPointer(e: React.PointerEvent<HTMLDivElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
}

import { Button } from "@/components/ui/button";

export function CtaBand({
  eyebrow = "Ready",
  heading,
  body,
  primary,
  secondary,
  children,
  className = "",
}: {
  eyebrow?: string;
  heading: string;
  body?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 ${className}`}>
      <div
        onPointerMove={trackPointer}
        className="glow-follow lift relative overflow-hidden rounded-[30px] bg-black/[.035] px-6 py-12 backdrop-blur-xl sm:px-12 sm:py-16"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 140% at 50% 0%, var(--glow), transparent 62%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)]/50 to-transparent"
        />

        <div className="relative flex flex-col items-start gap-6">
          <p className="flex items-center gap-2 text-[11px] font-medium text-[var(--text-muted)]">
            {eyebrow}
          </p>
          <h2 className="max-w-[22ch] text-balance font-sans text-[clamp(1.7rem,4vw,2.9rem)] font-semibold leading-[1.04] tracking-[-0.028em] text-[var(--text)]">
            {heading}
          </h2>
          {body && <p className="max-w-[52ch] text-[14px] leading-7 text-[var(--text-muted)]">{body}</p>}
          {children}
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="primary" size="lg" className="rounded-full px-7">
              <Link href={primary.href}>{primary.label}</Link>
            </Button>
            {secondary && (
              <Button asChild variant="outline" size="lg" className="rounded-full px-7">
                <Link href={secondary.href}>{secondary.label}</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CtaBand;

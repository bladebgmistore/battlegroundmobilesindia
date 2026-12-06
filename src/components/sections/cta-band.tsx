"use client";

/**
 * CtaBand — the one rich moment: an amber-lit glass panel with a single
 * primary action and a quiet secondary. Everything else on the page stays
 * quiet so this reads as the decision point.
 */
import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

export function CtaBand({
  index = "05",
  eyebrow = "Ready",
  heading,
  body,
  primary,
  secondary,
  children,
  className = "",
}: {
  index?: string;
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
      <div className="relative overflow-hidden rounded-[30px] bg-white/[.035] px-6 py-12 backdrop-blur-xl sm:px-12 sm:py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 140% at 50% 0%, rgba(255,184,77,.16), transparent 62%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#ffb84d]/50 to-transparent"
        />

        <div className="relative flex flex-col items-start gap-6">
          <p className="flex items-center gap-2 font-mono text-[11px] font-medium text-[#9aa6bc]">
            <span className="text-[#ffb84d]">{index}</span>
            <span aria-hidden className="h-px w-5 bg-white/20" />
            {eyebrow}
          </p>
          <h2 className="max-w-[22ch] text-balance font-display text-[clamp(1.7rem,4vw,2.9rem)] font-semibold leading-[1.04] tracking-[-0.028em] text-[#f2f5fa]">
            {heading}
          </h2>
          {body && <p className="max-w-[52ch] text-[14px] leading-7 text-[#9aa6bc]">{body}</p>}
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

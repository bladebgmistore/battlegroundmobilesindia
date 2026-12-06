"use client";

/**
 * ACME HERO — Aurora Glass edition
 *
 * Source: the 21st.dev "acme-hero" block (floating pill navbar + centred
 * headline + product shot). Re-authored for this codebase:
 *
 *   - routes through the real store navigation instead of `href="#"` placeholders
 *   - the floating nav is a glass sheet on the Aurora tokens, not `bg-background
 *     shadow-lg border`
 *   - monochrome "invert the theme" buttons are replaced with the amber primary
 *     and glass outline that the rest of the site uses
 *   - the duplicate `motion/react` + `framer-motion` import is collapsed to the
 *     one already installed here
 *   - the theme toggle is dropped: this store ships a single dark theme by
 *     design, so a Sun/Moon control would be a lie
 *   - SSR-safe motion: no `initial={{ opacity: 0 }}` reaches the server HTML
 *   - the product shot is a real listing frame with a glass bezel, and the
 *     bottom scrim fades into the page ground rather than `bg-background`
 *
 * Import path follows this repo's convention: `@/components/ui/acme-hero`.
 */
import { ArrowRight, FingerprintIcon, Menu, Zap } from "lucide-react";
import { images } from "@/lib/store-data";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useMounted } from "@/lib/use-mounted";

export interface AcmeHeroLink {
  label: string;
  href: string;
}

export interface AcmeHeroProps {
  brand?: string;
  links?: AcmeHeroLink[];
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  primaryAction?: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
  previewSrc?: string;
  previewAlt?: string;
  className?: string;
}

const DEFAULT_LINKS: AcmeHeroLink[] = [
  { label: "Accounts", href: "/accounts" },
  { label: "UC", href: "/uc" },
  { label: "Rewards", href: "/rewards" },
  { label: "Support", href: "/support" },
];

export function AcmeHero({
  brand = "BGMI Store",
  links = DEFAULT_LINKS,
  title,
  subtitle,
  primaryAction = { label: "Browse accounts", href: "/accounts" },
  secondaryAction = { label: "Buy UC", href: "/uc" },
  previewSrc,
  previewAlt = "Storefront preview",
  className,
}: AcmeHeroProps) {
  const [open, setOpen] = useState(false);
  const mounted = useMounted();

  /* Entrance only runs on a live client. The server output is the finished
     layout, so this hero is readable without JS. */
  const rise = (delay: number, y = 18) => ({
    initial: mounted ? { opacity: 0, y } : false,
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <div className={cn("mx-auto w-full max-w-5xl px-4 sm:px-6", className)}>
      {/* ── Floating navbar ────────────────────────────────────────── */}
      <header className="relative pt-5">
        <nav
          className={cn(
            "flex items-center justify-between gap-3 rounded-full py-2 pl-5 pr-2",
            "border border-white/[.07] bg-white/[.035] backdrop-blur-xl",
            "shadow-[0_12px_40px_-18px_rgba(0,0,0,.8)]",
          )}
          aria-label="Primary"
        >
          <div className="flex min-w-0 items-center gap-7">
            <Link href="/" className="group flex shrink-0 items-center gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-[11px] bg-[#0f1826] ring-1 ring-white/[.08] transition-shadow duration-300 group-hover:ring-[#8fdcff]/45">
                <img src={images.logo} alt="" className="h-full w-full object-cover" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-[15px] leading-[1.05] text-[#f2f5fa] transition-colors group-hover:text-[#8fdcff]">
                  Battleground
                </span>
                <span className="mt-0.5 flex items-baseline gap-1">
                  <span className="text-[9.5px] font-medium uppercase leading-none tracking-[0.14em] text-[#8fdcff]">
                    BGMI
                  </span>
                  <span className="h-px w-2.5 bg-[#8fdcff]/40" aria-hidden />
                  <span className="text-[9.5px] leading-none text-[#9aa6bc]">Store</span>
                </span>
              </span>
            </Link>

            <div className="hidden items-center gap-1 md:flex">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-full px-3 py-1.5 text-[13px] font-medium text-[#9aa6bc] transition-colors hover:bg-white/[.05] hover:text-[#f2f5fa]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              asChild
              variant="ghost"
              className="hidden h-9 rounded-full px-3 text-[13px] font-medium md:inline-flex"
            >
              <Link href="/login">Sign in</Link>
            </Button>

            <Button asChild variant="primary" size="sm" className="hidden h-9 rounded-full px-4 md:inline-flex">
              <Link href={primaryAction.href}>Get access</Link>
            </Button>

            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="grid h-9 w-9 place-items-center rounded-full text-[#9aa6bc] transition-colors hover:bg-white/[.06] hover:text-[#f2f5fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8fdcff]/60 md:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="h-4 w-4" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px] sm:w-[320px]">
                <SheetTitle>Menu</SheetTitle>
                <nav className="mt-6 flex flex-col gap-1">
                  {links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="rounded-xl px-3 py-2.5 text-[14px] font-medium text-[#c6cfdd] transition-colors hover:bg-white/[.06] hover:text-[#f2f5fa]"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
                <Separator className="my-5" />
                <div className="flex flex-col gap-2">
                  <Button asChild variant="outline" size="sm" onClick={() => setOpen(false)}>
                    <Link href="/login">Sign in</Link>
                  </Button>
                  <Button asChild variant="primary" size="sm" onClick={() => setOpen(false)}>
                    <Link href={primaryAction.href}>{primaryAction.label}</Link>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </nav>
      </header>

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <main className="relative">
        <section className="w-full py-14 md:py-20 lg:py-24">
          <div className="flex flex-col items-center gap-6 text-center">
            {title ? (
              <motion.h1
                {...rise(0.05, 20)}
                className="max-w-3xl text-balance font-display text-[clamp(2.25rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.028em] text-[#f2f5fa]"
              >
                {title}
              </motion.h1>
            ) : (
              <motion.h1
                {...rise(0.05, 20)}
                className="max-w-3xl text-balance font-display text-[clamp(2.25rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.028em] text-[#f2f5fa]"
              >
                Accounts, UC and care
                <br />
                <span className="text-[#8fdcff]">handled end to end</span>
              </motion.h1>
            )}

            <motion.p {...rise(0.12)} className="mx-auto max-w-xl text-pretty text-[15px] leading-7 text-[#9aa6bc]">
              {subtitle ?? (
                <>
                  Every listing is inspected before it reaches the shelf. Clear inventories,{" "}
                  <span className="font-medium text-[#c6cfdd]">guided handovers</span> and{" "}
                  <span className="font-medium text-[#c6cfdd]">verified support</span> on every order.
                </>
              )}
            </motion.p>

            <motion.div {...rise(0.18)} className="flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="primary" size="lg" className="rounded-full px-7">
                <Link href={primaryAction.href}>
                  {primaryAction.label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full px-7">
                <Link href={secondaryAction.href}>
                  {secondaryAction.label}
                  <Zap className="h-3.5 w-3.5 text-[#7fb6ff]" />
                </Link>
              </Button>
            </motion.div>

            {/* quiet proof strip — a rule-separated row, not three boxes */}
            <motion.div {...rise(0.24)} className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2">
              <span className="font-mono text-[11.5px] font-medium text-[#7fb6ff]">Verified listings</span>
              <span aria-hidden className="h-3 w-px bg-white/15" />
              <span className="font-mono text-[11.5px] font-medium text-[#7e8aa0]">Guided handover</span>
              <span aria-hidden className="h-3 w-px bg-white/15" />
              <span className="font-mono text-[11.5px] font-medium text-[#7fb6ff]">48h replacement</span>
            </motion.div>

            {/* product shot in a glass bezel */}
            <motion.div {...rise(0.3, 30)} className="mt-6 w-full">
              <div className="glass relative overflow-hidden rounded-[26px] /* bezel */ p-2">
                <div className="relative overflow-hidden rounded-[20px] /* frame */ bg-[#0b1420]">
                  {previewSrc ? (
                    <img
                      src={previewSrc}
                      alt={previewAlt}
                      className="h-auto w-full rounded-[20px] /* frame */ object-cover"
                      loading="eager"
                      decoding="async"
                    />
                  ) : (
                    <PreviewPlaceholder />
                  )}
                  {/* scrim into the page ground */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
                    style={{ background: "linear-gradient(to top, #060a12, transparent)" }}
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
    </div>
  );
}

/* A drawn stand-in so the block never depends on a remote CDN image.
   Mirrors the shelf: a tinted canvas with listing rows. */
function PreviewPlaceholder() {
  return (
    <div className="relative aspect-[16/10] w-full">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(143,220,255,.16), transparent 70%), radial-gradient(ellipse 50% 60% at 85% 90%, rgba(126,227,216,.12), transparent 70%)",
        }}
      />
      <div className="relative grid h-full grid-cols-3 gap-3 p-5 sm:gap-4 sm:p-7">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex flex-col justify-end overflow-hidden rounded-2xl border border-white/[.06] bg-white/[.03] p-3 backdrop-blur-sm"
            style={{ opacity: 1 - i * 0.12 }}
          >
            <div className="mb-2 h-1.5 w-8 rounded-full bg-[#8fdcff]/50" />
            <div className="h-2 w-3/4 rounded-full bg-white/15" />
            <div className="mt-1.5 h-2 w-1/2 rounded-full bg-white/10" />
          </div>
        ))}
      </div>
      <div className="absolute inset-x-5 bottom-4 flex items-center gap-2 sm:inset-x-7">
        <FingerprintIcon className="h-3.5 w-3.5 text-[#8fdcff]" />
        <span className="font-mono text-[11px] text-[#7e8aa0]">Live inventory · updated from admin</span>
      </div>
    </div>
  );
}

export default function DemoOne() {
  return <AcmeHero />;
}

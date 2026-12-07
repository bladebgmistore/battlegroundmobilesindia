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
import { DepthLayer, TiltStage } from "@/components/ui/tilt-stage";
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
  /** Real listings rendered inside the bezel when no single preview image is given. */
  listings?: { id: string; title: string; price: string; image?: string }[];
  className?: string;
  /** Interior pages pass false to drop the product bezel entirely. */
  showPreview?: boolean;
}

const DEFAULT_LINKS: AcmeHeroLink[] = [
  { label: "Accounts", href: "/accounts" },
  { label: "UC", href: "/uc" },
  { label: "Rewards", href: "/rewards" },
  { label: "Support", href: "/support" },
];

export function AcmeHero({
  brand = "Battleground Official India Store",
  links = DEFAULT_LINKS,
  title,
  subtitle,
  primaryAction = { label: "Browse accounts", href: "/accounts" },
  secondaryAction = { label: "Buy UC", href: "/uc" },
  previewSrc,
  previewAlt = "Storefront preview",
  listings = [],
  className,
  showPreview = true,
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
      {/* Navbar lives in SiteHeader. This block starts at the hero copy only. */}

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <main className="relative">
        <section className="w-full py-14 md:py-20 lg:py-24">
          <div className="flex flex-col items-center gap-6 text-center">
            {title ? (
              <motion.h1
                {...rise(0.05, 20)}
                className="max-w-3xl text-balance font-sans text-[clamp(2.25rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.028em] text-[var(--text)]"
              >
                {title}
              </motion.h1>
            ) : (
              <motion.h1
                {...rise(0.05, 20)}
                className="max-w-3xl text-balance font-sans text-[clamp(2.25rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.028em] text-[var(--text)]"
              >
                Accounts, UC and care
                <br />
                <span className="text-[var(--accent)]">handled end to end</span>
              </motion.h1>
            )}

            <motion.p {...rise(0.12)} className="mx-auto max-w-xl text-pretty text-[15px] leading-7 text-[var(--text-muted)]">
              {subtitle ?? (
                <>
                  Every listing is inspected before it reaches the shelf. Clear inventories,{" "}
                  <span className="font-medium text-[var(--text-soft)]">guided handovers</span> and{" "}
                  <span className="font-medium text-[var(--text-soft)]">verified support</span> on every order.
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
                  <Zap className="h-3.5 w-3.5 text-[var(--accent)]" />
                </Link>
              </Button>
            </motion.div>

            {/* quiet proof strip — a rule-separated row, not three boxes */}
            <motion.div {...rise(0.24)} className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2">
              <span className="text-[11.5px] font-medium text-[var(--accent)]">Verified listings</span>
              <span aria-hidden className="h-3 w-px bg-black/15" />
              <span className="text-[11.5px] font-medium text-[var(--text-faint)]">Guided handover</span>
              <span aria-hidden className="h-3 w-px bg-black/15" />
              <span className="text-[11.5px] font-medium text-[var(--accent)]">48h replacement</span>
            </motion.div>

            {/* product shot in a glass bezel */}
            {showPreview && (
            <motion.div {...rise(0.3, 30)} className="mt-8 w-full">
              <TiltStage intensity={5} className="w-full">
                {/* the bezel sits back; the shelf floats above it */}
                <DepthLayer z={-20}>
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-8 -bottom-4 h-16 rounded-[50%] blur-2xl"
                    style={{ background: "radial-gradient(ellipse, var(--hair-strong), transparent 70%)" }}
                  />
                </DepthLayer>

                <div className="glass relative overflow-hidden rounded-[26px] p-2 shadow-[0_40px_90px_-40px_rgba(16, 16, 16, .9)]">
                  <div className="relative overflow-hidden rounded-[20px] bg-black/[.05]">
                    {previewSrc ? (
                      <img
                        src={previewSrc}
                        alt={previewAlt}
                        className="h-auto w-full rounded-[20px] object-cover"
                        loading="eager"
                        decoding="async"
                      />
                    ) : (
                      <PreviewPlaceholder listings={listings} />
                    )}
                    {/* scrim into the page ground */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
                      style={{ background: "linear-gradient(to top, var(--bg), transparent)" }}
                    />
                  </div>
                </div>

                {/* a floating chip in front of the frame, for real depth */}
                <DepthLayer z={55} className="pointer-events-none absolute -right-2 top-6 hidden sm:block">
                  <div className="rounded-2xl bg-[var(--bg-2)]/70 px-3.5 py-2.5 ring-1 ring-black/[.1] backdrop-blur-xl">
                    <p className="text-[11px] leading-tight text-[var(--text-faint)]">Handover</p>
                    <p className="mt-0.5 text-[12.5px] font-semibold leading-tight text-[var(--text)]">Guided by team</p>
                  </div>
                </DepthLayer>

                <DepthLayer z={35} className="pointer-events-none absolute -left-3 bottom-10 hidden sm:block">
                  <div className="flex items-center gap-2 rounded-full bg-[var(--bg-2)]/70 px-3 py-1.5 ring-1 ring-black/[.1] backdrop-blur-xl">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                    <span className="text-[11px] font-medium text-[var(--text-soft)]">Admin verified</span>
                  </div>
                </DepthLayer>
              </TiltStage>
            </motion.div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

/* The bezel shows the live shelf. When the catalogue has nothing published yet
   it falls back to a drawn rack, never to three empty grey rectangles. */
function PreviewPlaceholder({
  listings,
}: {
  listings: { id: string; title: string; price: string; image?: string }[];
}) {
  const shown = listings.slice(0, 3);

  return (
    <div className="relative aspect-[16/10] w-full">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 0%, var(--glow), transparent 70%), radial-gradient(ellipse 50% 60% at 85% 90%, var(--glow-soft), transparent 70%)",
        }}
      />

      {shown.length > 0 ? (
        <div className="relative grid h-full grid-cols-3 gap-2.5 p-4 sm:gap-3 sm:p-6">
          {shown.map((item) => (
            <div
              key={item.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl bg-black/[.05] ring-1 ring-black/[.08]"
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-contain p-1 transition-transform duration-700 group-hover:scale-[1.04]"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <div className="h-full w-full bg-black/[.04]" />
              )}
              {/* caption plate: glass, so the text never sits on bare pixels */}
              <div className="absolute inset-x-1.5 bottom-1.5 rounded-xl bg-[var(--bg-2)]/55 px-2.5 py-2 backdrop-blur-md ring-1 ring-black/[.08]">
                <p className="truncate text-[11px] font-medium leading-tight text-[var(--text)]">{item.title}</p>
                <p className="mt-0.5 text-[11px] leading-none text-[var(--accent)]">{item.price}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="relative grid h-full grid-cols-3 gap-2.5 p-4 sm:gap-3 sm:p-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="flex flex-col justify-end rounded-2xl bg-black/[.035] p-3 ring-1 ring-black/[.07]"
              aria-hidden
            >
              <div className="mb-2 h-1.5 w-8 rounded-full bg-[var(--accent)]/50" />
              <div className="h-2 w-3/4 rounded-full bg-black/15" />
              <div className="mt-1.5 h-2 w-1/2 rounded-full bg-black/10" />
            </div>
          ))}
        </div>
      )}

      <div className="absolute inset-x-4 bottom-2 flex items-center gap-2 sm:inset-x-6">
        <FingerprintIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
        <span className="text-[11px] text-[var(--text-muted)]">
          {shown.length > 0 ? `${shown.length} listings on the shelf` : "Shelf syncing with admin"}
        </span>
      </div>
    </div>
  );
}

export default function DemoOne() {
  return <AcmeHero />;
}

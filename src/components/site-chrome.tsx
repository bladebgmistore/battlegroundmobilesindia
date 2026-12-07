"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from "framer-motion";
import { UserNav, UserMobileAuth } from "@/components/user-nav";
import { NotificationBell } from "@/components/notification-bell";
import { CartButton } from "@/components/cart-button";
import {
  DEFAULT_CATEGORY_NAV,
  categoryHref,
  categoryLabel,
  isCategoryVisible,
  pageHref,
} from "@/lib/catalog";
import type { Category, StorePage } from "@/lib/store-data";
import { images } from "@/lib/store-data";
import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useStoreCatalog } from "@/lib/use-store-catalog";
import { useStoreSettings } from "@/lib/use-store-settings";

import { ArrowUpRight, ChevronRight, Menu, ShieldCheck, TriangleAlert, X, Camera, PlayCircle } from "lucide-react";

type NavItem = { slug: string; label: string; href: string };

function buildCategoryNav(categories: Category[], databaseOnline: boolean, loading: boolean): NavItem[] {
  if (categories.length === 0 && (loading || !databaseOnline)) return DEFAULT_CATEGORY_NAV;
  return categories
    .filter(isCategoryVisible)
    .map((category) => ({
      slug: category.slug,
      label: categoryLabel(category),
      href: categoryHref(category.slug),
    }));
}

function buildPageNav(pages: StorePage[]): NavItem[] {
  return pages
    .filter((page) => page.isActive !== false && page.isPublished !== false && page.showInNav)
    .map((page) => ({
      slug: page.slug,
      label: page.title || page.slug,
      href: pageHref(page.slug),
    }));
}

const STATIC_NAV: { label: string; href: string }[] = [
  { label: "Home", href: "/" },
  { label: "How To Buy", href: "/how-to-buy" },
  { label: "Refer & Earn", href: "/refer-earn" },
  { label: "Proofs", href: "/proofs" },
];

/**
 * Tactical backdrop — a technical grid, a single horizontal scan line, and
 * very quiet colour bleeds. Deliberately restrained: the hard-edged UI does
 * the talking, the background only supplies depth.
 */
export function GridBackdrop() {
  const { scrollY } = useScroll();
  const gridY = useTransform(scrollY, [0, 1400], [0, -110]);
  const bleedY = useTransform(scrollY, [0, 1400], [0, 60]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-black/[.035]">
      {/* fine technical grid */}
      <motion.div
        className="absolute inset-[-14%] bg-[linear-gradient(rgba(242,245,250,.028)_1px,transparent_1px),linear-gradient(90deg,rgba(242,245,250,.028)_1px,transparent_1px)] bg-[size:46px_46px]"
        style={{ y: gridY }}
      />
      {/* coarser macro grid for depth */}
      <div className="absolute inset-[-14%] bg-[linear-gradient(rgba(242,245,250,.045)_1px,transparent_1px),linear-gradient(90deg,rgba(242,245,250,.045)_1px,transparent_1px)] bg-[size:230px_230px]" />
      {/* one acid bleed top-left; unslop pass 2 keeps a single hue in the chrome */}
      <motion.div
        className="absolute -left-40 -top-40 h-[34rem] w-[34rem] bg-[radial-gradient(circle,var(--glow),transparent_66%)]"
        style={{ y: bleedY }}
      />
      {/* vignette so text always wins */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(7,7,10,.85)_100%)]" />
    </div>
  );
}

/** Scroll progress hairline — ice-blue, pinned under the header. */
function ScrollRail() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX, background: "linear-gradient(90deg, transparent, var(--accent), var(--accent), transparent)" }}
      className="absolute inset-x-0 bottom-0 h-px origin-left"
    />
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { maintenance, settings, whatsappEnabled } = useStoreSettings();
  const { categories, pages, databaseOnline, loading: catalogLoading } = useStoreCatalog();
  const logoUrl = settings.logo_url;

  useEffect(() => setIsOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const categoryNav = useMemo(
    () => buildCategoryNav(categories, databaseOnline, catalogLoading),
    [categories, databaseOnline, catalogLoading],
  );
  const pageNav = useMemo(() => buildPageNav(pages), [pages]);

  const navLinks: [string, string][] = useMemo(() => {
    const staticLinks = STATIC_NAV.map((n) => [n.label, n.href] as [string, string]);
    const dynamicLinks = [...categoryNav, ...pageNav].map((n) => [n.label, n.href] as [string, string]);
    const seen = new Set(staticLinks.map(([, href]) => href));
    const uniqueDynamic = dynamicLinks.filter(([, href]) => {
      if (seen.has(href)) return false;
      seen.add(href);
      return true;
    });
    return [...staticLinks, ...uniqueDynamic];
  }, [categoryNav, pageNav]);

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>
      {maintenance && (
        <div className="relative z-50 flex items-center justify-center gap-2.5 border-b border-[var(--accent)]/30 bg-[var(--accent)]/[.09] px-4 py-2 text-[11px] font-semibold text-[var(--accent)]">
          <TriangleAlert className="shrink-0 text-sm" />
          {whatsappEnabled
            ? "Payment gateway under maintenance — use official WhatsApp for orders"
            : "Payment gateway under maintenance — contact support for orders"}
        </div>
      )}

      <motion.header
        initial={{ y: -12 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: [0.2, 0.7, 0.3, 1] }}
        className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
 scrolled
 ? "border-black/[.09] bg-black/[.075] backdrop-blur-xl"
 : "border-transparent bg-black/[.06] backdrop-blur-md"
 }`}
      >
        <div className="mx-auto flex h-[68px] max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* ── Wordmark ── */}
          <Link href="/" className="group flex shrink-0 items-center gap-3" aria-label="Battleground Official India Store home">
            <span className="relative grid h-10 w-[58px] shrink-0 place-items-center overflow-hidden rounded-[10px] bg-black/[.03] px-1.5 py-1 ring-1 ring-black/[.09] transition-shadow duration-300 group-hover:ring-black/[.20] group-hover:shadow-[0_0_0_4px_var(--glow)]">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt="BGMI"
                  width={58}
                  height={40}
                  className="h-full w-full object-contain"
                />
              ) : (
                <BrandMark className="h-full w-full" />
              )}
            </span>
            <span className="flex flex-col justify-center leading-none">
              <span className="text-[15px] font-semibold leading-[1.12] tracking-[-0.012em] text-[var(--text)] transition-colors group-hover:text-[var(--accent)]">
                Battleground Official
              </span>
              <span className="mt-1 flex items-baseline gap-1.5">
                <span className="text-[11px] font-medium leading-none text-[var(--accent)]">India Store</span>
                <span className="h-px w-3 bg-[var(--accent)]/35" aria-hidden />
                <span className="text-[11px] leading-none text-[var(--text-faint)]">BGMI</span>
              </span>
            </span>
          </Link>

          {/* ── Desktop nav ── */}
          {/* The nav is a single glass capsule: links sit inside one tinted
              track and the active item is a lit pill that springs between
              them, instead of eight loose words drifting on the header. */}
          <nav
            className="hidden items-center gap-0.5 rounded-full bg-black/[.035] p-1 ring-1 ring-black/[.06] backdrop-blur-xl lg:flex"
            aria-label="Main navigation"
          >
            {navLinks.slice(0, 7).map(([label, href]) => {
              const active = pathname === href || (href !== "/" && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-medium tracking-[-0.005em] transition-colors duration-200 ${
 active ? "text-[var(--sheet)]" : "text-[var(--text-muted)] hover:text-[var(--text)]"
 }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-[linear-gradient(180deg,var(--accent),var(--accent-strong))] shadow-[inset_0_1px_0_rgba(255,255,255,.6)]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* ── Actions ── */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <CartButton />
            <div className="hidden items-center gap-2 sm:flex">
              <NotificationBell />
              <UserNav />
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="grid h-10 w-10 place-items-center rounded-full bg-black/[.04] text-[var(--text-soft)] ring-1 ring-black/[.08] backdrop-blur-xl transition-colors hover:bg-white/[.72] hover:text-[var(--text)] lg:hidden"
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
            >
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        <ScrollRail />

        {/* ── Mobile menu ── */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.2, 0.7, 0.3, 1] }}
              className="overflow-hidden border-t border-black/[.08] bg-black/[.04] backdrop-blur-2xl lg:hidden"
            >
              <div className="px-4 py-4 sm:px-6">
                <div className="mb-3 flex justify-end sm:hidden">
                  <NotificationBell />
                </div>
                <nav className="grid" aria-label="Mobile navigation">
                  {navLinks.map(([label, href]) => (
                    <Link
                      onClick={() => setIsOpen(false)}
                      key={href}
                      href={href}
                      className={`group flex items-center justify-between rounded-xl px-2 py-3.5 text-[13px] font-medium transition-colors hover:bg-white/[.72] ${
 pathname === href ? "text-[var(--accent)]" : "text-[var(--text-soft)]"
 }`}
                    >
                      <span className="flex items-center gap-3">{label}</span>
                      <ChevronRight className="text-[var(--text-faint)] transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  ))}
                </nav>
                <div className="mt-4">
                  <UserMobileAuth />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}

export function SiteFooter() {
  const { settings, whatsappEnabled } = useStoreSettings();
  const { categories, pages, databaseOnline, loading: catalogLoading } = useStoreCatalog();

  const footerCategories = useMemo(
    () => buildCategoryNav(categories, databaseOnline, catalogLoading),
    [categories, databaseOnline, catalogLoading],
  );
  const footerPages = useMemo(() => buildPageNav(pages), [pages]);

  /**
   * Footer — adapted from Watermelon UI (src/components/landing/footer.tsx,
   * MIT, © WatermelonCorp): edge crosshairs, `//` mono column labels,
   * the segmented loading bar strip, and the dot-grid band.
   */
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-black/5 bg-black/[.03]">
      {/* edge crosshairs */}
      <div className="pointer-events-none absolute left-0 top-0 h-8 w-8">
        <div className="absolute left-4 top-0 h-full w-px bg-black/10" />
        <div className="absolute left-0 top-4 h-px w-full bg-black/10" />
      </div>
      <div className="pointer-events-none absolute right-0 top-0 h-8 w-8">
        <div className="absolute right-4 top-0 h-full w-px bg-black/10" />
        <div className="absolute right-0 top-4 h-px w-full bg-black/10" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-12 pt-20 md:px-8 lg:px-12 xl:px-16">
        <div className="relative grid grid-cols-1 gap-12 border-b border-black/5 pb-16 lg:grid-cols-12 lg:gap-8">
          {/* brand + CTA */}
          <div className="flex flex-col items-start pr-0 lg:col-span-5 lg:pr-8">
            <div className="mb-6 text-[13px] font-medium text-[var(--accent)]">Battleground Official India Store</div>
            <h3 className="mb-6 text-balance font-sans text-3xl font-semibold tracking-[-.035em] text-[var(--text)] md:text-[44px] md:leading-[1.05]">
              Play the game,
              <br className="hidden lg:block" /> skip the grind
            </h3>
            <p className="mb-8 max-w-md text-pretty text-sm leading-relaxed text-[var(--text-muted)]">
              Premium BGMI accounts and UC with clear inventories, guided handovers and a
              support desk that answers. {whatsappEnabled ? "WhatsApp support is live." : "Order-based support is live."}
            </p>
            <Link
              href="/how-to-buy"
              className="inline-flex w-fit items-center justify-center rounded-full bg-[linear-gradient(180deg,var(--accent),var(--accent))] px-7 py-3.5 text-[13px] font-semibold text-[var(--sheet)] shadow-[var(--shadow-1),inset_0_1px_0_rgba(255,255,255,.45)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-2),inset_0_1px_0_rgba(255,255,255,.5)] active:translate-y-0"
            >
              How to buy <ArrowUpRight className="ml-2 h-4 w-4" />
            </Link>

            {(settings.instagram_url || settings.youtube_url) && (
              <div className="mt-8 flex gap-2">
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="grid h-10 w-10 place-items-center border border-black/10 text-[var(--text-muted)] transition-colors hover:bg-black/5 hover:text-[var(--text)]"
                  >
                    <Camera className="text-sm" />
                  </a>
                )}
                {settings.youtube_url && (
                  <a
                    href={settings.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="grid h-10 w-10 place-items-center border border-black/10 text-[var(--text-muted)] transition-colors hover:bg-black/5 hover:text-[var(--text)]"
                  >
                    <PlayCircle className="text-sm" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* link columns */}
          <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:col-span-7 lg:pl-8">
            <div className="flex flex-col gap-4">
              <div className="mb-1 text-[12px] font-medium text-[var(--text-muted)]">
                Catalog
              </div>
              {footerCategories.map((item) => (
                <Link key={item.slug} href={item.href} className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                  {item.label}
                </Link>
              ))}
              <Link href="/proofs" className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                Verified proofs
              </Link>
            </div>

            <div className="flex flex-col gap-4">
              <div className="mb-1 text-[12px] font-medium text-[var(--text-muted)]">
                Company
              </div>
              {footerPages.map((item) => (
                <Link key={item.slug} href={item.href} className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                  {item.label}
                </Link>
              ))}
              <Link href="/refer-earn" className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                Refer &amp; earn
              </Link>
              <Link href="/how-to-buy" className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                How to buy
              </Link>
            </div>

            <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
              <div className="mb-1 text-[12px] font-medium text-[var(--text-muted)]">
                Legal
              </div>
              <Link href="/terms" className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                Terms
              </Link>
              <Link href="/refund-policy" className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                Refunds
              </Link>
              <Link href="/contact" className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                Contact
              </Link>
              <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]">
                Admin <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="absolute bottom-0 left-[41.666%] top-0 hidden w-px bg-black/5 lg:block" />
        </div>

        {/* bottom row */}
        <div className="flex flex-col items-start justify-between gap-6 pt-10 xl:flex-row xl:items-center">
          <div className="flex w-full flex-col gap-6 md:flex-row md:items-center md:gap-10 xl:w-auto">
            <div className="flex items-center gap-3">
              <span className="grid h-7 w-10 place-items-center overflow-hidden rounded-[7px] bg-black/[.03] px-1 ring-1 ring-black/[.09]">
                {settings.logo_url ? (
                  <img src={settings.logo_url} alt="BGMI" className="h-full w-full object-contain" />
                ) : (
                  <BrandMark className="h-full w-full" />
                )}
              </span>
              <span className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text)]">Battleground Official India Store</span>
            </div>
            <div className="flex items-start gap-2.5 border-l border-black/15 pl-3.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <p className="max-w-[30ch] text-[11.5px] leading-[1.55] text-[var(--text-muted)]">
                Independent marketplace. Not affiliated with Krafton or BGMI.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-[var(--text-muted)]">
            <span>© {new Date().getFullYear()} Battleground Official India Store</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">Community marketplace</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/**
 * PageTitle — briefing header for interior pages.
 * Watermelon-era mono eyebrow + Inter extrabold headline.
 */
export function PageTitle({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy: string;
}) {
  return (
    <section className="relative mx-auto max-w-[1440px] px-4 pb-10 pt-14 sm:px-6 lg:px-12 lg:pt-20 xl:px-16">
      {/* initial={false} keeps the page title in the server HTML. A page's
          headline is not a decoration that may arrive late. */}
      <motion.div
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="inline-flex items-center gap-2.5 text-[12px] font-medium text-[var(--text-soft)]">
          <span aria-hidden className="h-px w-5 bg-black/20" />
          {eyebrow}
        </div>
      </motion.div>

      <motion.h1
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.07, ease: [0.16, 1, 0.3, 1] }}
        className="mt-5 max-w-4xl text-balance font-sans text-[clamp(2.1rem,5vw,3.6rem)] font-semibold leading-[1.02] tracking-[-.028em] text-[var(--text)]"
      >
        {title}
      </motion.h1>

      <motion.p
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="mt-5 max-w-2xl text-pretty text-[15px] leading-7 text-[var(--text-muted)]"
      >
        {copy}
      </motion.p>
    </section>
  );
}

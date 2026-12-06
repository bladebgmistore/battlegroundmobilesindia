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
import { useStoreCatalog } from "@/lib/use-store-catalog";
import { useStoreSettings } from "@/lib/use-store-settings";

import { ArrowUpRight, ChevronRight, Menu, ShieldCheck, TriangleAlert, X } from "lucide-react";
import { FaInstagram as InstagramIcon, FaYoutube as YoutubeIcon } from "react-icons/fa";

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
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#080e18]">
      {/* fine technical grid */}
      <motion.div
        className="absolute inset-[-14%] bg-[linear-gradient(rgba(242,245,250,.028)_1px,transparent_1px),linear-gradient(90deg,rgba(242,245,250,.028)_1px,transparent_1px)] bg-[size:46px_46px]"
        style={{ y: gridY }}
      />
      {/* coarser macro grid for depth */}
      <div className="absolute inset-[-14%] bg-[linear-gradient(rgba(242,245,250,.045)_1px,transparent_1px),linear-gradient(90deg,rgba(242,245,250,.045)_1px,transparent_1px)] bg-[size:230px_230px]" />
      {/* one acid bleed top-left; unslop pass 2 keeps a single hue in the chrome */}
      <motion.div
        className="absolute -left-40 -top-40 h-[34rem] w-[34rem] bg-[radial-gradient(circle,rgba(143,220,255,.05),transparent_66%)]"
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
      style={{ scaleX, background: "linear-gradient(90deg, transparent, #8fdcff, #7fb6ff, transparent)" }}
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
        <div className="relative z-50 flex items-center justify-center gap-2.5 border-b border-[#8fdcff]/30 bg-[#8fdcff]/[.09] px-4 py-2 text-[11px] font-semibold text-[#8fdcff]">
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
 ? "border-white/[.09] bg-[#080e18]/92 backdrop-blur-xl"
 : "border-transparent bg-[#080e18]/60 backdrop-blur-md"
 }`}
      >
        <div className="mx-auto flex h-[68px] max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* ── Wordmark ── */}
          <Link href="/" className="group flex shrink-0 items-center gap-3" aria-label="Battleground Mobile India Store home">
            <span className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-[#0f1826] ring-1 ring-white/[.08] transition-shadow duration-300 group-hover:ring-[#8fdcff]/45 group-hover:shadow-[0_0_0_4px_rgba(143,220,255,.08)]">
              <img src={logoUrl || images.logo} alt="" className="h-full w-full object-cover" />
            </span>
            <span className="flex flex-col justify-center leading-none">
              <span className="font-sans text-[17px] font-normal leading-[1.05] tracking-[0.005em] text-[#f2f5fa] transition-colors group-hover:text-[#8fdcff]">
                Battleground
              </span>
              <span className="mt-0.5 flex items-baseline gap-1.5">
                <span className="text-[11px] font-medium leading-none tracking-[0.14em] text-[#8fdcff] uppercase">
                  BGMI
                </span>
                <span className="h-px w-3 bg-[#8fdcff]/40" aria-hidden />
                <span className="text-[11px] font-normal leading-none tracking-[0.02em] text-[#9aa6bc]">
                  Store
                </span>
              </span>
            </span>
          </Link>

          {/* ── Desktop nav ── */}
          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main navigation">
            {navLinks.slice(0, 8).map(([label, href]) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`relative rounded-lg px-3 py-2 text-[13px] font-medium tracking-[-0.01em] transition-colors ${
 active ? "text-[#8fdcff]" : "text-[#9aa6bc] hover:text-[#f2f5fa]"
 }`}
                >
                  {label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-2 -bottom-px h-px bg-[#8fdcff]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* ── Actions ── */}
          <div className="flex items-center gap-2">
            <CartButton />
            <div className="hidden items-center gap-2 sm:flex">
              <NotificationBell />
              <UserNav />
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="grid h-10 w-10 place-items-center border border-white/10 text-[#c6cfdd] transition-colors hover:bg-white/5 hover:text-[#f2f5fa] lg:hidden"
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
              className="overflow-hidden border-t border-white/[.09] bg-[#080e18] lg:hidden"
            >
              <div className="px-4 py-4 sm:px-6">
                <div className="mb-3 flex justify-end sm:hidden">
                  <NotificationBell />
                </div>
                <nav className="grid" aria-label="Mobile navigation">
                  {navLinks.map(([label, href], index) => (
                    <Link
                      onClick={() => setIsOpen(false)}
                      key={href}
                      href={href}
                      className={`group flex items-center justify-between border-b border-white/[.06] py-3.5 text-[12px] font-medium transition-colors ${
 pathname === href ? "text-[#8fdcff]" : "text-[#c6cfdd]"
 }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="text-[11px] text-[#7e8aa0]">{String(index + 1).padStart(2, "0")}</span>
                        {label}
                      </span>
                      <ChevronRight className="text-[#7e8aa0] transition-transform group-hover:translate-x-0.5" />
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
    <footer className="relative mt-24 overflow-hidden border-t border-white/5 bg-[#060a12]">
      {/* edge crosshairs */}
      <div className="pointer-events-none absolute left-0 top-0 h-8 w-8">
        <div className="absolute left-4 top-0 h-full w-px bg-white/10" />
        <div className="absolute left-0 top-4 h-px w-full bg-white/10" />
      </div>
      <div className="pointer-events-none absolute right-0 top-0 h-8 w-8">
        <div className="absolute right-4 top-0 h-full w-px bg-white/10" />
        <div className="absolute right-0 top-4 h-px w-full bg-white/10" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-12 pt-20 md:px-8 lg:px-12 xl:px-16">
        <div className="relative grid grid-cols-1 gap-12 border-b border-white/5 pb-16 lg:grid-cols-12 lg:gap-8">
          {/* brand + CTA */}
          <div className="flex flex-col items-start pr-0 lg:col-span-5 lg:pr-8">
            <div className="mb-6 text-[13px] font-medium text-[#8fdcff]">BGMI Store</div>
            <h3 className="mb-6 text-balance font-sans text-3xl font-semibold tracking-[-.035em] text-[#f2f5fa] md:text-[44px] md:leading-[1.05]">
              Play the game,
              <br className="hidden lg:block" /> skip the grind
            </h3>
            <p className="mb-8 max-w-md text-pretty text-sm leading-relaxed text-[#9aa6bc]">
              Premium BGMI accounts and UC with clear inventories, guided handovers and a
              support desk that answers. {whatsappEnabled ? "WhatsApp support is live." : "Order-based support is live."}
            </p>
            <Link
              href="/how-to-buy"
              className="inline-flex w-fit items-center justify-center rounded-full bg-[linear-gradient(180deg,#b6ecff,#8fdcff)] px-7 py-3.5 text-[13px] font-semibold text-[#03141d] shadow-[var(--shadow-1),inset_0_1px_0_rgba(255,255,255,.45)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-2),inset_0_1px_0_rgba(255,255,255,.5)] active:translate-y-0"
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
                    className="grid h-10 w-10 place-items-center border border-white/10 text-[#9aa6bc] transition-colors hover:bg-white/5 hover:text-[#f2f5fa]"
                  >
                    <InstagramIcon className="text-sm" />
                  </a>
                )}
                {settings.youtube_url && (
                  <a
                    href={settings.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="grid h-10 w-10 place-items-center border border-white/10 text-[#9aa6bc] transition-colors hover:bg-white/5 hover:text-[#f2f5fa]"
                  >
                    <YoutubeIcon className="text-sm" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* link columns */}
          <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:col-span-7 lg:pl-8">
            <div className="flex flex-col gap-4">
              <div className="mb-1 text-[12px] font-medium text-[#9aa6bc]">
                Catalog
              </div>
              {footerCategories.map((item) => (
                <Link key={item.slug} href={item.href} className="text-sm text-[#9aa6bc] transition-colors hover:text-[#f2f5fa]">
                  {item.label}
                </Link>
              ))}
              <Link href="/proofs" className="text-sm text-[#9aa6bc] transition-colors hover:text-[#f2f5fa]">
                Verified proofs
              </Link>
            </div>

            <div className="flex flex-col gap-4">
              <div className="mb-1 text-[12px] font-medium text-[#9aa6bc]">
                Company
              </div>
              {footerPages.map((item) => (
                <Link key={item.slug} href={item.href} className="text-sm text-[#9aa6bc] transition-colors hover:text-[#f2f5fa]">
                  {item.label}
                </Link>
              ))}
              <Link href="/refer-earn" className="text-sm text-[#9aa6bc] transition-colors hover:text-[#f2f5fa]">
                Refer &amp; earn
              </Link>
              <Link href="/how-to-buy" className="text-sm text-[#9aa6bc] transition-colors hover:text-[#f2f5fa]">
                How to buy
              </Link>
            </div>

            <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
              <div className="mb-1 text-[12px] font-medium text-[#9aa6bc]">
                Legal
              </div>
              <Link href="/terms" className="text-sm text-[#9aa6bc] transition-colors hover:text-[#f2f5fa]">
                Terms
              </Link>
              <Link href="/refund-policy" className="text-sm text-[#9aa6bc] transition-colors hover:text-[#f2f5fa]">
                Refunds
              </Link>
              <Link href="/contact" className="text-sm text-[#9aa6bc] transition-colors hover:text-[#f2f5fa]">
                Contact
              </Link>
              <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-[#9aa6bc] transition-colors hover:text-[#f2f5fa]">
                Admin <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="absolute bottom-0 left-[41.666%] top-0 hidden w-px bg-white/5 lg:block" />
        </div>

        {/* dot-grid strip with segmented loading bar */}
        <div className="relative flex flex-col items-center justify-between gap-6 overflow-hidden border-b border-white/5 py-6 md:flex-row">
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:16px_16px]" />
          <div className="relative z-10 flex w-full flex-col items-center justify-between gap-6 px-2 md:flex-row">
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 animate-pulse rounded-full bg-[#8fdcff]" />
              <span className="text-xs text-[#8fdcff]">Systems operational</span>
            </div>

            <div className="hidden items-center gap-[2px] opacity-80 lg:flex">
              {Array.from({ length: 30 }).map((_, i) => (
                <div key={i} className={`h-4 w-1.5 ${i < 12 ? "bg-[#8fdcff]" : "bg-white/10"}`} />
              ))}
            </div>

            <div className="text-[13px] font-medium text-[#8fdcff]">BGMI Store</div>
          </div>
        </div>

        {/* bottom row */}
        <div className="flex flex-col items-start justify-between gap-6 pt-10 xl:flex-row xl:items-center">
          <div className="flex w-full flex-col gap-6 md:flex-row md:items-center md:gap-10 xl:w-auto">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center overflow-hidden border border-white/10">
                <img src={settings.logo_url || images.logo} alt="" className="h-full w-full object-cover" />
              </span>
              <span className="font-sans text-lg font-bold tracking-tight text-white/90">Battlegrounds Mobile India</span>
            </div>
            <div className="flex items-start gap-2.5 border-l border-white/10 pl-3">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/30" />
              <p className="text-[11px] leading-4 text-white/30">
                Independent marketplace.
                <br />
                Not affiliated with Krafton or BGMI.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-white/30">
            <span>© {new Date().getFullYear()} BGMI Store</span>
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
        <div className="inline-flex items-center gap-2.5 text-[12px] font-medium text-[#9fe8ff]">
          <span aria-hidden className="h-px w-5 bg-white/20" />
          {eyebrow}
        </div>
      </motion.div>

      <motion.h1
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.07, ease: [0.16, 1, 0.3, 1] }}
        className="mt-5 max-w-4xl text-balance font-sans text-[clamp(2.1rem,5vw,3.6rem)] font-semibold leading-[1.02] tracking-[-.028em] text-[#f2f5fa]"
      >
        {title}
      </motion.h1>

      <motion.p
        initial={false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="mt-5 max-w-2xl text-pretty text-[15px] leading-7 text-[#9aa6bc]"
      >
        {copy}
      </motion.p>
    </section>
  );
}

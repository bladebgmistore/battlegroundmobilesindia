"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from "framer-motion";
import {
  FiAlertTriangle,
  FiArrowUpRight,
  FiInstagram,
  FiMenu,
  FiShield,
  FiX,
  FiYoutube,
  FiChevronRight,
} from "react-icons/fi";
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
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#07070a]">
      {/* fine technical grid */}
      <motion.div
        className="absolute inset-[-14%] bg-[linear-gradient(rgba(244,244,242,.028)_1px,transparent_1px),linear-gradient(90deg,rgba(244,244,242,.028)_1px,transparent_1px)] bg-[size:46px_46px]"
        style={{ y: gridY }}
      />
      {/* coarser macro grid for depth */}
      <div className="absolute inset-[-14%] bg-[linear-gradient(rgba(244,244,242,.045)_1px,transparent_1px),linear-gradient(90deg,rgba(244,244,242,.045)_1px,transparent_1px)] bg-[size:230px_230px]" />
      {/* single acid bleed top-left, single teal bleed bottom-right */}
      <motion.div
        className="absolute -left-40 -top-40 h-[34rem] w-[34rem] bg-[radial-gradient(circle,rgba(200,255,61,.10),transparent_66%)]"
        style={{ y: bleedY }}
      />
      <motion.div
        className="absolute -bottom-52 -right-40 h-[40rem] w-[40rem] bg-[radial-gradient(circle,rgba(53,230,208,.07),transparent_66%)]"
        style={{ y: bleedY }}
      />
      {/* vignette so text always wins */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(7,7,10,.85)_100%)]" />
    </div>
  );
}

/** Scroll progress hairline — a thin acid bar pinned under the header. */
function ScrollRail() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="absolute inset-x-0 bottom-0 h-px origin-left bg-[--accent]"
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
      {maintenance && (
        <div className="relative z-50 flex items-center justify-center gap-2.5 border-b border-amber-500/30 bg-amber-500/[.09] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[.14em] text-amber-300">
          <FiAlertTriangle className="shrink-0 text-sm" />
          {whatsappEnabled
            ? "Payment gateway under maintenance — use official WhatsApp for orders"
            : "Payment gateway under maintenance — contact support for orders"}
        </div>
      )}

      <motion.header
        initial={{ y: -64, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.2, 0.7, 0.3, 1] }}
        className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
          scrolled
            ? "border-white/[.09] bg-[#07070a]/92 backdrop-blur-xl"
            : "border-transparent bg-[#07070a]/60 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-[70px] max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* ── Wordmark ── */}
          <Link href="/" className="group flex shrink-0 items-center gap-3" aria-label="Battleground Mobile India Store home">
            <span className="relative grid h-9 w-9 place-items-center overflow-hidden border border-white/15 bg-[#0d0e13]">
              <img src={logoUrl || images.logo} alt="" className="h-full w-full object-cover" />
              <span className="absolute inset-0 border border-lime-300/0 transition-colors group-hover:border-lime-300/50" />
            </span>
            <span className="hidden leading-none sm:block">
              <span className="block font-mono text-[8px] font-bold uppercase tracking-[.3em] text-[#8a8c85]">
                Battlegrounds Mobile
              </span>
              <span className="mt-[5px] block font-display text-[13px] font-black uppercase tracking-[.06em] text-[#f4f4f2] transition-colors group-hover:text-[#c8ff3d]">
                India Store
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
                  className={`relative px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-[.13em] transition-colors ${
                    active ? "text-[#c8ff3d]" : "text-[#8a8c85] hover:text-[#f4f4f2]"
                  }`}
                >
                  {label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-2 -bottom-px h-px bg-[#c8ff3d]"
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
              className="grid h-9 w-9 place-items-center border border-white/15 text-lg text-[#c3c4bf] transition-colors hover:border-[#c8ff3d]/50 hover:text-[#c8ff3d] lg:hidden"
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
            >
              {isOpen ? <FiX /> : <FiMenu />}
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
              className="overflow-hidden border-t border-white/[.09] bg-[#07070a] lg:hidden"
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
                      className={`group flex items-center justify-between border-b border-white/[.06] py-3.5 font-mono text-[11px] font-bold uppercase tracking-[.13em] transition-colors ${
                        pathname === href ? "text-[#c8ff3d]" : "text-[#c3c4bf]"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="text-[9px] text-[#5c5e58]">{String(index + 1).padStart(2, "0")}</span>
                        {label}
                      </span>
                      <FiChevronRight className="text-[#5c5e58] transition-transform group-hover:translate-x-0.5" />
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

  return (
    <footer className="relative mt-24 border-t border-white/[.09] bg-[#0a0a0f]">
      {/* top rule with corner ticks */}
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="grid gap-10 py-14 lg:grid-cols-[1.5fr_.8fr_.8fr_.8fr]">
          {/* brand block */}
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center overflow-hidden border border-white/15 bg-[#0d0e13]">
                <img src={settings.logo_url || images.logo} alt="" className="h-full w-full object-cover" />
              </span>
              <span className="font-display text-[12px] font-black uppercase leading-none tracking-[.1em] text-[#f4f4f2]">
                Battlegrounds
                <br />
                <span className="text-[#c8ff3d]">Mobile India</span>
              </span>
            </div>
            <p className="mt-5 max-w-sm text-[13px] leading-6 text-[#8a8c85]">
              A premium digital marketplace for the BGMI community. Detailed listings, guided
              handovers, and {whatsappEnabled ? "direct WhatsApp support" : "order-based support"}.
            </p>
            <div className="mt-5 flex items-start gap-2.5 border-l border-white/15 pl-3">
              <FiShield className="mt-0.5 shrink-0 text-[13px] text-[#8a8c85]" />
              <p className="font-mono text-[9px] uppercase leading-4 tracking-[.1em] text-[#5c5e58]">
                Independent marketplace.
                <br />
                Not affiliated with Krafton or BGMI.
              </p>
            </div>
            {(settings.instagram_url || settings.youtube_url) && (
              <div className="mt-6 flex gap-2">
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="grid h-8 w-8 place-items-center border border-white/12 text-[#8a8c85] transition-colors hover:border-[#c8ff3d]/50 hover:text-[#c8ff3d]"
                  >
                    <FiInstagram className="text-[13px]" />
                  </a>
                )}
                {settings.youtube_url && (
                  <a
                    href={settings.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="grid h-8 w-8 place-items-center border border-white/12 text-[#8a8c85] transition-colors hover:border-[#c8ff3d]/50 hover:text-[#c8ff3d]"
                  >
                    <FiYoutube className="text-[13px]" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* catalog */}
          <div>
            <p className="font-mono text-[9px] font-bold uppercase tracking-[.22em] text-[#c8ff3d]">
              Catalog
            </p>
            <div className="mt-5 grid gap-2.5">
              {footerCategories.map((item) => (
                <Link
                  key={item.slug}
                  href={item.href}
                  className="group flex items-center gap-1.5 text-[13px] text-[#8a8c85] transition-colors hover:text-[#f4f4f2]"
                >
                  <span className="h-px w-0 bg-[#c8ff3d] transition-all group-hover:w-3" />
                  {item.label}
                </Link>
              ))}
              <Link href="/how-to-buy" className="group flex items-center gap-1.5 text-[13px] text-[#8a8c85] transition-colors hover:text-[#f4f4f2]">
                <span className="h-px w-0 bg-[#c8ff3d] transition-all group-hover:w-3" />
                How to Buy
              </Link>
            </div>
          </div>

          {/* pages */}
          <div>
            <p className="font-mono text-[9px] font-bold uppercase tracking-[.22em] text-[#c8ff3d]">
              Company
            </p>
            <div className="mt-5 grid gap-2.5">
              {footerPages.map((item) => (
                <Link
                  key={item.slug}
                  href={item.href}
                  className="group flex items-center gap-1.5 text-[13px] text-[#8a8c85] transition-colors hover:text-[#f4f4f2]"
                >
                  <span className="h-px w-0 bg-[#c8ff3d] transition-all group-hover:w-3" />
                  {item.label}
                </Link>
              ))}
              <Link href="/proofs" className="group flex items-center gap-1.5 text-[13px] text-[#8a8c85] transition-colors hover:text-[#f4f4f2]">
                <span className="h-px w-0 bg-[#c8ff3d] transition-all group-hover:w-3" />
                Verified Proofs
              </Link>
              <Link href="/refer-earn" className="group flex items-center gap-1.5 text-[13px] text-[#8a8c85] transition-colors hover:text-[#f4f4f2]">
                <span className="h-px w-0 bg-[#c8ff3d] transition-all group-hover:w-3" />
                Refer &amp; Earn
              </Link>
            </div>
          </div>

          {/* legal */}
          <div>
            <p className="font-mono text-[9px] font-bold uppercase tracking-[.22em] text-[#c8ff3d]">
              Legal &amp; Help
            </p>
            <div className="mt-5 grid gap-2.5">
              {[
                ["Terms & Conditions", "/terms"],
                ["Refund Policy", "/refund-policy"],
                ["Contact Support", "/contact"],
                ["Admin Access", "/admin"],
              ].map(([label, href]) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center gap-1.5 text-[13px] text-[#8a8c85] transition-colors hover:text-[#f4f4f2]"
                >
                  <span className="h-px w-0 bg-[#c8ff3d] transition-all group-hover:w-3" />
                  {label}
                  {label === "Admin Access" && (
                    <FiArrowUpRight className="text-[10px] opacity-0 transition-opacity group-hover:opacity-100" />
                  )}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* bottom bar — data strip */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[.09] py-5 sm:flex-row">
          <p className="font-mono text-[9px] uppercase tracking-[.16em] text-[#5c5e58]">
            © {new Date().getFullYear()} Battlegrounds Mobile India Store
          </p>
          <div className="flex items-center gap-4 font-mono text-[9px] uppercase tracking-[.16em] text-[#5c5e58]">
            <span className="flex items-center gap-1.5">
              <span className="h-1 w-1 animate-pulse bg-[#3ddc97]" />
              Systems Operational
            </span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">Community Marketplace</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

/**
 * PageTitle — briefing header for every interior page.
 * Index number + hairline + oversized editorial headline.
 */
export function PageTitle({
  eyebrow,
  title,
  copy,
  index,
}: {
  eyebrow: string;
  title: string;
  copy: string;
  index?: string;
}) {
  return (
    <section className="relative mx-auto max-w-[1400px] px-4 pb-10 pt-14 sm:px-6 lg:px-10 lg:pt-20">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.2, 0.7, 0.3, 1] }}
      >
        <div className="section-mark">
          {index && <span className="text-[#5c5e58]">{index}</span>}
          {eyebrow}
        </div>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.07, ease: [0.2, 0.7, 0.3, 1] }}
        className="mt-6 max-w-4xl font-display text-[clamp(2rem,5.2vw,3.75rem)] font-black uppercase leading-[.94] tracking-[-.035em] text-[#f4f4f2]"
      >
        {title}
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.14, ease: [0.2, 0.7, 0.3, 1] }}
        className="mt-5 max-w-2xl border-l border-white/15 pl-4 text-[14px] leading-7 text-[#8a8c85] sm:text-[15px]"
      >
        {copy}
      </motion.p>
    </section>
  );
}

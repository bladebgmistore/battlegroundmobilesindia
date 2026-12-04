"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { FiAlertTriangle, FiArrowUpRight, FiInstagram, FiMenu, FiShield, FiX, FiYoutube, FiZap } from "react-icons/fi";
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
import { Reveal } from "@/components/ui/reveal";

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
  { label: "Verified Proofs", href: "/proofs" },
];

/* Neon parallax backdrop — motion.dev useScroll + useTransform */
export function GridBackdrop() {
  const { scrollY } = useScroll();
  const gridY = useTransform(scrollY, [0, 1200], [0, -160]);
  const glowAY = useTransform(scrollY, [0, 1200], [0, 90]);
  const glowBY = useTransform(scrollY, [0, 1200], [0, -80]);
  const glowCY = useTransform(scrollY, [0, 1200], [0, -110]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#05070d]">
      <div className="animated-bg-mesh absolute inset-[-22%]" />
      <div className="animated-bg-scan absolute inset-[-35%] opacity-70" />
      <motion.div
        className="absolute inset-[-22%] bg-[linear-gradient(rgba(163,230,53,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(163,230,53,.05)_1px,transparent_1px)] bg-[size:52px_52px] [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
        style={{ y: gridY }}
      />
      <motion.div
        className="hero-glow absolute -left-32 top-10 h-[30rem] w-[30rem] rounded-full bg-lime-400/[.09] blur-[115px]"
        style={{ y: glowAY }}
      />
      <motion.div
        className="absolute right-[-12rem] top-[28rem] h-[38rem] w-[38rem] rounded-full bg-cyan-400/[.07] blur-[125px]"
        style={{ y: glowBY }}
      />
      <motion.div
        className="absolute left-1/2 top-[48rem] h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-amber-400/[.07] blur-[105px]"
        style={{ y: glowCY }}
      />
      <img src="/assets/svg/waves.svg" alt="" className="absolute bottom-0 left-0 h-40 w-full object-cover opacity-40" />
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { maintenance, settings, whatsappEnabled } = useStoreSettings();
  const { categories, pages, databaseOnline, loading: catalogLoading } = useStoreCatalog();
  const logoUrl = settings.logo_url;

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
        <div className="relative z-50 flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 px-4 py-2 text-[10px] font-bold tracking-wide text-[#231a02]">
          <FiAlertTriangle className="text-sm" />
          {whatsappEnabled ? "PAYMENT GATEWAY IS UNDER MAINTENANCE — PLEASE USE OFFICIAL WHATSAPP FOR ALL ORDERS" : "PAYMENT GATEWAY IS UNDER MAINTENANCE — PLEASE CONTACT SUPPORT FOR ALL ORDERS"}
        </div>
      )}
      <motion.header
        initial={{ y: -72, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="sticky top-0 z-40 border-b border-white/[.07] bg-[#05070d]/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
          <Link href="/" className="group flex items-center gap-3" aria-label="Battleground Mobile India Store home">
            <span className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-xl border border-lime-400/30 bg-[#0b101d] shadow-[0_0_20px_rgba(163,230,53,.18)] transition-shadow group-hover:shadow-[0_0_28px_rgba(163,230,53,.35)]">
              <img src={logoUrl || images.logo} alt="Battleground Mobile India Store emblem" className="h-full w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-tr from-lime-400/10 to-transparent" />
            </span>
            <span className="leading-none">
              <span className="block text-[10px] font-bold tracking-[.22em] text-lime-300">BATTLEGROUNDS MOBILE</span>
              <span className="mt-1 block font-display text-sm font-extrabold tracking-[.12em] text-white">INDIA STORE</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {navLinks.map(([label, href]) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`relative rounded-xl px-3 py-2 text-[13px] font-semibold transition ${
                    active ? "text-lime-300" : "text-slate-300 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-xl border border-lime-400/30 bg-lime-400/10"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative">{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <CartButton />
            <div className="hidden items-center gap-3 sm:flex">
              <NotificationBell />
              <UserNav />
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-xl text-slate-200 transition hover:border-lime-400/40 hover:text-lime-300 lg:hidden"
              aria-label="Toggle menu"
            >
              {isOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.21, 0.47, 0.32, 0.98] }}
              className="overflow-hidden border-t border-white/[.07] bg-[#05070d]/95 backdrop-blur-xl lg:hidden"
            >
              <div className="px-5 py-4">
                <div className="mx-auto flex max-w-7xl justify-end">
                  <NotificationBell />
                </div>
                <nav className="mx-auto grid max-w-7xl gap-1">
                  {navLinks.map(([label, href]) => (
                    <Link
                      onClick={() => setIsOpen(false)}
                      key={href}
                      href={href}
                      className={`rounded-xl px-3 py-3 text-sm font-semibold transition ${
                        pathname === href
                          ? "border border-lime-400/30 bg-lime-400/10 text-lime-300"
                          : "text-slate-300 hover:bg-white/[.04]"
                      }`}
                    >
                      {label}
                    </Link>
                  ))}
                </nav>
                <UserMobileAuth />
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
    <footer className="relative mt-20 overflow-hidden border-t border-white/[.07] bg-[#070b14]/90">
      <img src="/assets/svg/peaks.svg" alt="" aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-48 w-full object-cover opacity-30" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[1.35fr_.7fr_.7fr] lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-xl border border-lime-400/30 bg-[#0b101d]"><img src={settings.logo_url || images.logo} alt="" className="h-full w-full object-cover" /></span>
            <span className="font-display text-sm font-extrabold tracking-[.14em] text-white">BATTLEGROUNDS MOBILE <span className="text-lime-300">INDIA</span></span>
          </Link>
          <p className="mt-5 max-w-md text-sm leading-6 text-slate-400">
            A premium digital marketplace built for the BGMI community. Clear listing details, guided handovers, and {whatsappEnabled ? "prompt WhatsApp support" : "prompt order-based support"}.
          </p>
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-white/[.08] bg-white/[.03] p-3 text-xs leading-5 text-slate-400">
            <FiShield className="mt-0.5 shrink-0 text-base text-lime-300" />
            <span>Independent BGMI digital marketplace. Not affiliated with or endorsed by Krafton or BGMI.</span>
          </div>
          {(settings.instagram_url || settings.youtube_url) && (
            <div className="mt-5 flex gap-2">
              {settings.instagram_url && <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 text-slate-400 transition hover:border-lime-400/50 hover:text-lime-300"><FiInstagram /></a>}
              {settings.youtube_url && <a href={settings.youtube_url} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 text-slate-400 transition hover:border-lime-400/50 hover:text-lime-300"><FiYoutube /></a>}
            </div>
          )}
        </div>
        <div>
          <p className="flex items-center gap-2 text-xs font-bold tracking-[.16em] text-lime-300"><FiZap /> EXPLORE</p>
          <div className="mt-5 grid gap-3 text-sm text-slate-400">
            {footerCategories.map((item) => (
              <Link key={item.slug} href={item.href} className="transition hover:translate-x-1 hover:text-lime-200">{item.label}</Link>
            ))}
            {footerPages.map((item) => (
              <Link key={item.slug} href={item.href} className="transition hover:translate-x-1 hover:text-lime-200">{item.label}</Link>
            ))}
            <Link href="/how-to-buy" className="transition hover:translate-x-1 hover:text-lime-200">How to Buy</Link>
            <Link href="/proofs" className="transition hover:translate-x-1 hover:text-lime-200">Verified Proofs</Link>
          </div>
        </div>
        <div>
          <p className="flex items-center gap-2 text-xs font-bold tracking-[.16em] text-lime-300"><FiZap /> LEGAL & HELP</p>
          <div className="mt-5 grid gap-3 text-sm text-slate-400">
            <Link href="/terms" className="transition hover:translate-x-1 hover:text-lime-200">Terms & Conditions</Link>
            <Link href="/refund-policy" className="transition hover:translate-x-1 hover:text-lime-200">Refund Policy</Link>
            <Link href="/contact" className="transition hover:translate-x-1 hover:text-lime-200">Contact Support</Link>
            <Link href="/admin" className="inline-flex items-center gap-1 transition hover:translate-x-1 hover:text-lime-200">Admin access <FiArrowUpRight /></Link>
          </div>
        </div>
      </div>
      <div className="relative border-t border-white/[.07] px-5 py-5 text-center text-[11px] font-medium tracking-wide text-slate-500">
        © {new Date().getFullYear()} BATTLEGROUNDS MOBILE INDIA STORE · COMMUNITY MARKETPLACE
      </div>
    </footer>
  );
}

export function PageTitle({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) {
  return (
    <section className="relative mx-auto max-w-7xl px-5 pb-8 pt-16 lg:px-8 lg:pt-20">
      <Reveal>
        <p className="flex items-center gap-2 text-[11px] font-bold tracking-[.22em] text-lime-300">
          <span className="h-px w-8 bg-lime-400/60" /> {eyebrow}
        </p>
      </Reveal>
      <Reveal delay={0.08}>
        <h1 className="mt-4 max-w-3xl font-display text-4xl font-black leading-[1.02] tracking-tight text-white sm:text-5xl">{title}</h1>
      </Reveal>
      <Reveal delay={0.16}>
        <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400">{copy}</p>
      </Reveal>
    </section>
  );
}

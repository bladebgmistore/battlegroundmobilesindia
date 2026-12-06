"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState, useMemo } from "react";
import { useMounted } from "@/lib/use-mounted";
import { FaWhatsapp } from "react-icons/fa";
import { faqs, formatINR, Product, Category } from "@/lib/store-data";
import { categoryHref, categoryLabel, isVisible } from "@/lib/catalog";
import { GridBackdrop, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { PriceTag } from "@/components/price-tag";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { useStoreCatalog } from "@/lib/use-store-catalog";
import { useStoreSettings } from "@/lib/use-store-settings";
import { FeedbackSection } from "@/components/feedback-section";
import { addToCart } from "@/lib/fpixel";
import { navigateToCheckout } from "@/lib/checkout-auth";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { SpotlightCard } from "@/components/ui/card";
import StatsSection from "@/components/landing/stats";
import InteractiveBento from "@/components/landing/interactive-bento";
import FeaturesBlock from "@/components/landing/features";
import { VaultFigure } from "@/components/hairline/figures";

import { ArrowRight, ArrowUpRight, Check, ChevronDown, Lock, RefreshCw, ShieldCheck, Users, Zap } from "lucide-react";

type BuyableItem = { id?: string; title: string; price: number; categorySlug?: string };

/* ── Buy actions (logic preserved verbatim) ───────────────────────── */
export function BuyButton({
  item,
  requiresUid = false,
  category,
}: {
  item: BuyableItem;
  requiresUid?: boolean;
  category?: string;
}) {
  const router = useRouter();
  const buy = async () => {
    addToCart({ id: item.id ?? item.title, name: item.title, price: item.price, category: category ?? item.categorySlug });
    const target = `/checkout?product=${encodeURIComponent(item.title)}&amount=${item.price}${
      requiresUid ? "&uid=1" : ""
    }${category ? `&category=${encodeURIComponent(category)}` : ""}`;
    await navigateToCheckout(router, target);
  };
  return (
    <button onClick={buy} className="btn-primary group w-full">
      Checkout
      <ArrowRight className="text-sm transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

export function UcBuyButton({ item }: { item: BuyableItem }) {
  const router = useRouter();
  const buy = async () => {
    addToCart({ id: item.id ?? item.title, name: item.title, price: item.price, category: "uc" });
    const target = `/checkout?product=${encodeURIComponent(item.title)}&amount=${item.price}&uid=1&category=${encodeURIComponent("uc")}`;
    await navigateToCheckout(router, target);
  };
  return (
    <button onClick={buy} className="btn-gold group">
      Checkout
      <ArrowRight className="text-[11px] transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

/* ── Section header: [01] ── LABEL ──────────────────────────────── */
function SectionHead({
  index,
  label,
  title,
  copy,
  action,
}: {
  index: string;
  label: string;
  title: string;
  copy?: string;
  action?: React.ReactNode;
}) {
  return (
    <Reveal>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          <div className="wm-eyebrow">
            <span className="text-[#1a1000]/30">{index}</span>
            <span className="text-[#1a1000]/20" aria-hidden>·</span>
            <span>{label}</span>
          </div>
          <h2 className="mt-4 max-w-2xl font-sans text-[clamp(1.7rem,3.4vw,2.5rem)] font-semibold leading-[1.04] tracking-[-.038em] text-[#f2f5fa]">
            {title}
          </h2>
          {copy && <p className="mt-3 max-w-md text-[13.5px] leading-6 text-[#1a1000]/45">{copy}</p>}
        </div>
        {action}
      </div>
    </Reveal>
  );
}

/* ── Product tile ───────────────────────────────────────────────── */
function ProductTile({ item, category }: { item: Product; category: Category }) {
  const needsUid = category.slug === "super-cars" || category.slug === "x-suits";
  return (
    <article className="wm-corners premium-card gaming-card group flex h-full flex-col overflow-hidden">
      <span className="wm-corner-bl" />
      <span className="wm-corner-br" />
      <div className="relative aspect-[4/3] overflow-hidden bg-[#1c2438]">
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a1020] via-[#0a1020]/25 to-transparent" />

        {/* index + badge data strip */}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <span className="bg-[#0a1020]/92 px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#9aa6bc]">
            {categoryLabel(category).slice(0, 3).toUpperCase()} · {item.id.slice(0, 4).toUpperCase()}
          </span>
          {item.badge && (
            <span className="bg-[#7ee3d8] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#2a3450]">
              {item.badge}
            </span>
          )}
        </div>

        {/* price plate */}
        <div className="absolute bottom-0 right-0 border-l border-t border-white/15 bg-[#0a1020]/95 px-3 py-1.5">
          <PriceTag price={item.price} align="start" priceClass="font-mono text-[15px] font-bold text-[#ffb84d]" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 min-h-[38px] text-[13.5px] font-bold leading-[1.35] tracking-[-.01em] text-[#f2f5fa]">
          {item.title}
        </h3>

        <div className="mt-3 space-y-1.5">
          {item.features.slice(0, 3).map((feature) => (
            <div key={feature} className="flex items-start gap-1.5 text-[11px] leading-4 text-[#9aa6bc]">
              <Check className="mt-0.5 shrink-0 text-[11px] text-[#ffb84d]" />
              <span className="line-clamp-1">{feature}</span>
            </div>
          ))}
        </div>

        <div className="mt-auto grid grid-cols-[1fr_1.35fr] gap-2 pt-4">
          <AddToCartButton
            item={{
              id: item.id,
              title: item.title,
              price: item.price,
              image: item.image,
              categorySlug: category.slug,
            }}
            compact
            label="Add"
            addedLabel="Added"
          />
          <BuyButton item={item} requiresUid={needsUid} category={category.slug} />
        </div>
      </div>
    </article>
  );
}

/* ── Category section ───────────────────────────────────────────── */
function CategoryBlock({ category, products, index }: { category: Category; products: Product[]; index: string }) {
  return (
    <section id={category.slug} className="relative border-t border-white/[.07] py-16 sm:py-20">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHead
          index={index}
          label={categoryLabel(category)}
          title={category.name}
          copy={category.description}
          action={
            <Link
              href={categoryHref(category.slug)}
              className="group inline-flex items-center gap-2 border-b border-white/20 pb-1 font-mono text-[12px] font-medium text-[#c6cfdd] transition-colors hover:border-[#ffb84d] hover:text-[#ffb84d]"
            >
              View all
              <ArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          }
        />

        <Stagger className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" gap={0.06}>
          {products.length ? (
            products.slice(0, 8).map((item) => (
              <StaggerItem key={item.id}>
                <ProductTile item={item} category={category} />
              </StaggerItem>
            ))
          ) : (
            <div className="sm:col-span-2 lg:col-span-3 xl:col-span-4 border border-dashed border-white/12 px-6 py-14 text-center">
              <p className="font-mono text-[12px] font-medium text-[#c6cfdd]">
                Shelf empty
              </p>
              <p className="mt-2 text-[12px] text-[#7e8aa0]">
                This collection is live and ready for products added in the admin panel.
              </p>
            </div>
          )}
        </Stagger>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════
   HOMEPAGE
   ══════════════════════════════════════════════════════════════════ */
const ROTATING_WORDS = ["accounts", "UC top-ups", "rare sets", "the grind"] as const;


/* ── Mount-aware entrance ──────────────────────────────────────────────
   framer-motion writes `initial` into the server HTML. A `hidden` variant
   that starts at opacity 0 therefore ships an invisible hero to anyone
   without JS. These builders return a no-op hidden state until the client
   has mounted, so the first paint is always readable. */
function useHeroVariants() {
  const mounted = useMounted();
  const rise = (y: number, duration = 0.85) => ({
    hidden: mounted ? { opacity: 0, y } : { opacity: 1, y: 0 },
    visible: { opacity: 1, y: 0, transition: { duration, ease: [0.16, 1, 0.3, 1] as const } },
  });
  const fade = (duration = 0.8) => ({
    hidden: mounted ? { opacity: 0 } : { opacity: 1 },
    visible: { opacity: 1, transition: { duration } },
  });
  return { rise, fade };
}

export default function HomePage() {
  const { rise, fade } = useHeroVariants();
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [rotatingWord, setRotatingWord] = useState(0);
  const { whatsapp: whatsappUrl, whatsappEnabled, settings } = useStoreSettings();
  const {
    categories: rawCategories,
    products: rawProducts,
    ucPackages: rawUcPackages,
    loading,
    error,
    refresh,
  } = useStoreCatalog();

  useEffect(() => {
    const id = window.setInterval(() => setRotatingWord((n) => (n + 1) % ROTATING_WORDS.length), 2800);
    return () => window.clearInterval(id);
  }, []);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroCopyY = useTransform(heroProgress, [0, 1], [0, 90]);
  const heroCopyOpacity = useTransform(heroProgress, [0, 0.75], [1, 0]);
  const stageY = useTransform(heroProgress, [0, 1], [0, -50]);
  const stageRotate = useTransform(heroProgress, [0, 1], [0, -4]);

  const categories = useMemo(() => rawCategories.filter(isVisible), [rawCategories]);
  const productList = useMemo(() => rawProducts.filter(isVisible), [rawProducts]);
  const ucList = useMemo(() => rawUcPackages.filter(isVisible), [rawUcPackages]);
  const storeLoaded = !loading;

  const accountCategory = categories.find((c) => c.slug === "accounts");
  const ucCategory = categories.find((c) => c.slug === "uc");
  const otherCategories = categories.filter((c) => c.slug !== "accounts" && c.slug !== "uc");

  const heroLinks = useMemo(() => {
    const links: { slug: string; label: string; href: string }[] = [];
    if (accountCategory) links.push({ slug: "accounts", label: "Browse Accounts", href: categoryHref("accounts") });
    if (ucCategory) links.push({ slug: "uc", label: "Buy UC", href: categoryHref("uc") });
    for (const c of otherCategories) {
      links.push({ slug: c.slug, label: categoryLabel(c), href: categoryHref(c.slug) });
    }
    return links.slice(0, 3);
  }, [accountCategory, ucCategory, otherCategories]);

  const totalListings = productList.length;

  /* Hero collage — three real listings, never stock imagery, never AI art.
     Falls back to category artwork when the catalog has no products yet. */
  const collage = useMemo(() => {
    const picked = productList.filter((item) => Boolean(item.image)).slice(0, 3);
    if (picked.length > 0) return picked;
    return categories
      .filter((category) => Boolean(category.image))
      .slice(0, 3)
      .map((category) => ({
        id: category.id,
        title: category.name,
        price: 0,
        image: category.image,
      }));
  }, [productList, categories]);

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main>
        {/* ══ HERO ══════════════════════════════════════════════════
            Modelled on Watermelon UI's landing hero
            (src/components/landing/hero.tsx, MIT):
            centre-aligned copy, rotating accent word, technical border
            rules with crosshairs at the intersections, concentric
            rings on the left edge, dot-grid field, and a collage of
            product frames instead of a 3D model. */}
        <section ref={heroRef} className="relative flex min-h-[92vh] w-full flex-col justify-center overflow-hidden pb-16 pt-24 sm:pt-28 lg:pb-24">
          {/* dot-grid field */}
          <div className="wm-dotgrid pointer-events-none absolute inset-0" />

          {/* ambient glow behind the headline */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 h-[400px] w-[600px] -translate-x-1/2 -translate-y-[60%]"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(255,184,77,.07) 0%, rgba(255,184,77,.02) 40%, transparent 70%)",
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          />

          {/* technical border rules */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-20 hidden h-px bg-white/[.06] lg:block" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-16 hidden h-px bg-white/[.06] lg:block" />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-6 hidden w-px bg-white/[.06] md:left-10 lg:block" />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-6 hidden w-px bg-white/[.06] md:right-10 lg:block" />

          {/* crosshairs at rule intersections */}
          <div aria-hidden className="wm-cross wm-cross-accent left-6 top-20 hidden -translate-x-1/2 -translate-y-1/2 lg:block md:left-10" />
          <div aria-hidden className="wm-cross right-6 top-20 hidden translate-x-1/2 -translate-y-1/2 lg:block md:right-10" />
          <div aria-hidden className="wm-cross bottom-16 left-6 hidden -translate-x-1/2 translate-y-1/2 lg:block md:left-10" />
          <div aria-hidden className="wm-cross bottom-16 right-6 hidden translate-x-1/2 translate-y-1/2 lg:block md:right-10" />

          {/* concentric rings, left edge */}
          <div aria-hidden className="pointer-events-none absolute left-0 top-1/2 hidden h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 opacity-40 xl:block">
            <div className="wm-rings h-full w-full" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-10">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <motion.div
              style={{ y: heroCopyY, opacity: heroCopyOpacity }}
              className="flex max-w-[36rem] flex-col items-start text-left lg:col-span-7"
              initial="hidden"
              animate="visible"
              variants={fade()}
            >
              {/* badge */}
              <motion.div
                variants={rise(18)}
                className="mb-8 inline-flex items-center gap-2 border border-[#ffb84d]/25 px-3 py-1.5 font-mono text-[11px] font-medium text-[#ffb84d]"
              >
                <span className="h-1.5 w-1.5 bg-[#5fe0b0]" />
                Live inventory · {totalListings} listings
              </motion.div>

              {/* headline with rotating word */}
              <motion.h1
                variants={rise(22, 0.9)}
                className="font-sans text-[clamp(2.5rem,7.4vw,5.6rem)] font-semibold leading-[.94] tracking-[-.045em] text-[#f2f5fa]"
              >
                Everything for
                <br />
                <span className="relative inline-block min-w-[6ch] text-left">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={rotatingWord}
                      className="inline-block text-[#ffb84d]"
                      initial={{ y: 14, opacity: 0, filter: "blur(5px)" }}
                      animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                      exit={{ y: -14, opacity: 0, filter: "blur(5px)", transition: { duration: 0.16, ease: "easeIn" } }}
                      transition={{ duration: 0.32, ease: "easeOut" }}
                    >
                      {rotatingWord}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </motion.h1>

              {/* subheading */}
              <motion.p
                variants={rise(18)}
                className="mb-10 mt-7 max-w-2xl text-pretty text-[15px] leading-7 text-[#1a1000]/50 sm:text-base"
              >
                Premium BGMI accounts, UC packages and limited-edition sets — with clear
                inventories, guided handovers and verified support.
              </motion.p>

              {/* CTAs */}
              <motion.div
                variants={rise(18)}
                className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
              >
                <Link
                  href={heroLinks[0]?.href ?? "/accounts"}
                  className="group inline-flex items-center justify-center gap-2 bg-[#ffb84d] px-7 py-3.5 font-mono text-[12px] font-bold text-[#1a1000] transition-[color,background-color,border-color,opacity,transform] hover:bg-[#ffc76e] active:scale-[.97]"
                >
                  {heroLinks[0]?.label ?? "Browse accounts"}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href={heroLinks[1]?.href ?? "/uc-purchase"}
                  className="inline-flex items-center justify-center gap-2 border-white/12 px-7 py-3.5 font-mono text-[12px] font-bold text-[#f2f5fa] transition-[color,background-color,border-color,opacity,transform] hover:bg-white/[.06] active:scale-[.97]"
                >
                  {heroLinks[1]?.label ?? "Buy UC"}
                  <Zap className="h-3.5 w-3.5 text-[#7ee3d8]" />
                </Link>
              </motion.div>

              {/* social-proof strip */}
              <motion.div
                variants={fade()}
                className="mt-12 flex flex-col items-start gap-3"
              >
                <div className="flex items-center gap-3 font-mono text-[11px] text-[#1a1000]/35">
                  <span className="h-px w-6 bg-white/12" />
                  Trusted by the BGMI community
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {["12K+ players", "8.6K+ orders", "Guided handover"].map((stat) => (
                    <span
                      key={stat}
                      className="bg-white/[.02] px-3.5 py-1.5 font-mono text-[12px] font-medium text-[#1a1000]/55"
                    >
                      {stat}
                    </span>
                  ))}
                </div>
              </motion.div>
            </motion.div>

            {/* ── instrument column: the account safe, wired to the pointer ── */}
            <div className="relative hidden lg:col-span-5 lg:block">
              <div className="wm-corners relative bg-white/[.03] backdrop-blur-lg">
                <span className="wm-corner-bl" />
                <span className="wm-corner-br" />
                <div className="flex items-center justify-between border-b border-white/[.08] px-4 py-2.5">
                  <span className="font-mono text-[11px] font-medium text-[#9aa6bc]">
                    intake · live
                  </span>
                  <span className="font-mono text-[11px] font-medium text-[#ffb84d]">
                    {totalListings.toString().padStart(3, "0")} held
                  </span>
                </div>
                <VaultFigure
                  className="h-[380px] w-full"
                  label="An account safe whose door follows the pointer"
                  intensity={0.6}
                />
                <div className="grid grid-cols-3 divide-x divide-white/[.08] border-t border-white/[.08]">
                  {[
                    ["inspected", "every listing"],
                    ["handover", "guided"],
                    ["record", "kept"],
                  ].map(([k, v]) => (
                    <div key={k} className="px-3 py-3">
                      <p className="font-mono text-[11px] text-[#7e8aa0]">{k}</p>
                      <p className="mt-0.5 font-mono text-[11px] font-medium text-[#c6cfdd]">{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            </div>

            {/* ── product collage (replaces the 3D stage) ─────────── */}
            {collage.length > 0 && (
              <motion.div
                className="pointer-events-none relative mx-auto mt-20 flex w-full max-w-5xl items-start justify-center gap-2.5 sm:gap-4"
                initial="hidden"
                animate="visible"
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09, delayChildren: 0.7 } } }}
              >
                {collage.map((item, index) => (
                  <motion.div
                    key={item.id}
                    className="pointer-events-auto relative flex-1"
                    variants={{
                      hidden: { opacity: 0, y: 22, filter: "blur(6px)" },
                      visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] } },
                    }}
                    whileHover={{ y: -8, zIndex: 20, transition: { duration: 0.35 } }}
                    style={{
                      transform: `rotate(${(index - (collage.length - 1) / 2) * 1.6}deg)`,
                      zIndex: index === 1 ? 10 : index === 0 ? 6 : 4,
                    }}
                  >
                    <div
                      className={`wm-corners relative overflow-hidden border bg-[#141c2c] ${
 index === 1 ? "border-[#ffb84d]/30" : "border-white/10"
 }`}
                    >
                      <span className="wm-corner-bl" />
                      <span className="wm-corner-br" />
                      <div className="relative aspect-[4/5] overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.title}
                          loading={index === 1 ? "eager" : "lazy"}
                          className="h-full w-full object-cover opacity-85 transition duration-700 hover:opacity-100"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0a1020] via-transparent to-transparent" />
                      </div>
                      <div className="border-t border-white/10 px-2.5 py-2">
                        <p className="line-clamp-1 text-[11px] font-semibold text-[#f2f5fa]">{item.title}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#ffb84d]">
                          {formatINR(item.price)}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </section>

        {/* ══ MARQUEE ══════════════════════════════════════════════ */}
        <div className="overflow-hidden border-y border-white/[.09] bg-[#070b14] py-3">
          <div className="flex animate-marquee whitespace-nowrap">
            {[0, 1].map((rep) => (
              <div key={rep} className="flex shrink-0 items-center">
                {[
                  "Instant UC Delivery",
                  "Verified BGMI Accounts",
                  "Guided Handovers",
                  "Secure Support",
                  "Verified Proofs",
                ].map((text) => (
                  <span key={text} className="flex items-center">
                    <span className="px-6 font-mono text-[12px] font-medium text-[#9aa6bc]">
                      {text}
                    </span>
                    <Zap className="text-[11px] text-[#ffb84d]" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ══ STATS ════════════════════════════════════════════════
            Watermelon UI landing/stats.tsx block (MIT) with real store
            metrics and its counting-number + crosshair frame intact. */}
        <StatsSection customers="12K+" orders="8.6K+" rating="4.9" listings={totalListings} />

        {/* ══ FEATURES (Watermelon features.tsx bento) ═════════════ */}
        <FeaturesBlock />

        {/* ══ CATALOG INDEX ════════════════════════════════════════ */}
        {categories.length > 0 && (
          <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-10">
            <SectionHead
              index="01"
              label="The Catalog"
              title="Every collection, one route."
              copy="New categories created in the admin panel appear here automatically with their own public page."
            />
            <Stagger className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" gap={0.06}>
              {categories.map((category) => {
                const count = productList.filter((p) => p.categorySlug === category.slug).length;
                return (
                  <StaggerItem key={category.id}>
                    <Link
                      href={categoryHref(category.slug)}
                      className="wm-corners group relative flex min-h-[168px] flex-col justify-end overflow-hidden border border-white/[.08] bg-white/[.04] backdrop-blur-xl p-4 transition-[color,background-color,border-color,opacity,transform] hover:-translate-y-0.5 hover:border-[#ffb84d]/45"
                    >
                      {category.image ? (
                        <img
                          src={category.image}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover opacity-30 transition duration-700 group-hover:scale-105 group-hover:opacity-45"
                        />
                      ) : (
                        <span className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,184,77,.06),transparent_60%)]" />
                      )}
                      <span className="absolute inset-0 bg-gradient-to-t from-[#0a1020] via-[#0a1020]/70 to-transparent" />

                      <span className="relative flex items-center justify-between">
                        <span className="font-mono text-[11px] font-medium text-[#ffb84d]">
                          {String(count).padStart(2, "0")} {count === 1 ? "Listing" : "Listings"}
                        </span>
                        <ArrowUpRight className="text-[13px] text-[#9aa6bc] transition-[color,background-color,border-color,opacity,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#ffb84d]" />
                      </span>
                      <span className="relative mt-1.5 block text-[15px] font-bold leading-tight tracking-[-.01em] text-[#f2f5fa]">
                        {categoryLabel(category)}
                      </span>
                      <span className="relative mt-1 line-clamp-2 text-[11px] leading-4 text-[#9aa6bc]">
                        {category.description || "Open the collection to see every published listing."}
                      </span>
                    </Link>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </section>
        )}

        {/* ══ DATA STATES ══════════════════════════════════════════ */}
        {!storeLoaded && (
          <section className="mx-auto max-w-[1400px] px-4 pb-14 sm:px-6 lg:px-10">
            <div className="bg-white/[.04] backdrop-blur-xl px-6 py-10">
              <div className="flex items-center gap-3">
                <span className="spinner" />
                <p className="font-mono text-[12px] font-medium text-[#c6cfdd]">
                  Loading live catalog…
                </p>
              </div>
              <div className="mt-6 grid gap-2">
                {[92, 78, 64].map((w) => (
                  <div key={w} className="h-2 animate-pulse bg-white/[.05]" style={{ width: `${w}%` }} />
                ))}
              </div>
            </div>
          </section>
        )}

        {storeLoaded && error && (
          <section className="mx-auto max-w-[1400px] px-4 pb-14 sm:px-6 lg:px-10">
            <div className="border border-[#ff7b7b]/30 bg-[#ff7b7b]/[.04] p-6">
              <p className="text-[11px] font-semibold text-[#ff7b7b]">
                Catalog Offline
              </p>
              <p className="mt-2 text-[13px] leading-6 text-[#c6cfdd]">
                The live catalog could not be loaded. This is usually a temporary database
                connection issue — categories and products return as soon as the API responds.
              </p>
              <button onClick={() => void refresh()} className="btn-outline mt-4">
                <RefreshCw /> Retry
              </button>
            </div>
          </section>
        )}

        {storeLoaded && !error && categories.length === 0 && (
          <section className="mx-auto max-w-[1400px] px-4 pb-14 sm:px-6 lg:px-10">
            <div className="border border-dashed border-white/15 px-6 py-12 text-center">
              <p className="font-mono text-[12px] font-medium text-[#c6cfdd]">
                No live catalog data
              </p>
              <p className="mt-2 text-[12px] text-[#7e8aa0]">
                Add active categories and products in the admin panel to show them here.
              </p>
            </div>
          </section>
        )}

        {/* ══ ACCOUNT SHELF ════════════════════════════════════════ */}
        {accountCategory && (
          <CategoryBlock
            index="02"
            category={accountCategory}
            products={productList.filter((p) => p.categorySlug === "accounts")}
          />
        )}

        {/* ══ UC SPOTLIGHT ═════════════════════════════════════════ */}
        {ucCategory && (
          <section id="uc" className="relative overflow-hidden border-t border-white/[.07] bg-[#070b14] py-16 sm:py-20">
            <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
              <SectionHead
                index="03"
                label={`${ucCategory.name || "UC"} Store`}
                title="Top up. Drop in."
                copy={ucCategory.description || "Choose a high-value UC bundle and let our team guide you through completion."}
                action={
                  <Link
                    href="/uc-purchase"
                    className="group inline-flex items-center gap-2 border-b border-white/20 pb-1 font-mono text-[12px] font-medium text-[#c6cfdd] transition-colors hover:border-[#7ee3d8] hover:text-[#7ee3d8]"
                  >
                    Full UC store
                    <ArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                }
              />

              <div className="mt-8 grid gap-6 lg:grid-cols-[.9fr_1.1fr] lg:gap-8">
                {/* gold display panel */}
                <Reveal>
                  <div className="relative h-full min-h-[260px] overflow-hidden border border-[#7ee3d8]/25 bg-[#141c2c]">
                    <span className="absolute -left-px -top-px h-4 w-4 border-l border-t border-[#7ee3d8]" />
                    <span className="absolute -bottom-px -right-px h-4 w-4 border-b border-r border-[#7ee3d8]" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(255,184,77,.045),transparent_70%)]" />

                    {/* UC denomination ladder — the real product, no render */}
                    <div className="relative flex h-full min-h-[260px] flex-col justify-center gap-1.5 p-6">
                      {[0, 1, 2, 3].map((row) => (
                        <div
                          key={row}
                          className="flex items-center justify-between border border-[#7ee3d8]/20 bg-[#7ee3d8]/[.05] px-3.5 py-2.5"
                          style={{ marginLeft: row * 12, marginRight: (3 - row) * 12 }}
                        >
                          <span className="font-mono text-[12px] font-medium text-[#7ee3d8]">
                            {["60", "325", "660", "1800"][row]} UC
                          </span>
                          <span className="font-mono text-[11px] text-[#1a1000]/30">bundle</span>
                        </div>
                      ))}
                      <div className="mt-2 flex items-center justify-center gap-2 font-mono text-[11px] text-[#1a1000]/30">
                        <span className="h-1 w-1 bg-[#7ee3d8]" /> verified delivery
                      </div>
                    </div>

                    <div className="relative flex items-end justify-between border-t border-[#7ee3d8]/20 bg-[#0a1020] px-4 py-3">
                      <div>
                        <p className="font-mono text-[11px] text-[#7e8aa0]">Currency</p>
                        <p className="mt-0.5 font-mono text-[13px] font-bold text-[#7ee3d8]">
                          Unknown Cash
                        </p>
                      </div>
                      <p className="font-mono text-[11px] text-[#9aa6bc]">
                        {ucList.length} Bundles
                      </p>
                    </div>
                  </div>
                </Reveal>

                {/* UC package list — dense data rows, not cards */}
                <Stagger className="grid gap-2.5 sm:grid-cols-2" gap={0.05}>
                  {ucList.slice(0, 6).map((pack) => (
                    <StaggerItem key={pack.id}>
                      <SpotlightCard className="group flex h-full flex-col justify-between p-4">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display text-[22px] font-semibold leading-none tracking-[-.03em] text-[#f2f5fa]">
                            {pack.ucAmount.toLocaleString("en-IN")}
                            <span className="ml-1 font-mono text-[11px] font-medium text-[#7ee3d8]">
                              UC
                            </span>
                          </p>
                          <Zap className="shrink-0 text-[13px] text-[#7ee3d8]/60" />
                        </div>
                        <p className="mt-1 font-mono text-[11px] text-[#7e8aa0]">
                          {pack.bonusLabel ?? "UC Bundle"}
                        </p>
                        <div className="mt-3 flex items-end justify-between gap-2 border-t border-white/[.09] pt-3">
                          <PriceTag price={pack.price} align="start" priceClass="font-mono text-[14px] font-bold text-[#f2f5fa]" />
                          <div className="flex items-center gap-1.5">
                            <AddToCartButton
                              item={{
                                id: pack.id,
                                title: `${pack.ucAmount.toLocaleString("en-IN")} UC Package`,
                                price: pack.price,
                                categorySlug: "uc",
                              }}
                              compact
                              label="Add"
                              addedLabel="Added"
                            />
                            <UcBuyButton
                              item={{
                                id: pack.id,
                                title: `${pack.ucAmount.toLocaleString("en-IN")} UC Package`,
                                price: pack.price,
                                categorySlug: "uc",
                              }}
                            />
                          </div>
                        </div>
                      </SpotlightCard>
                    </StaggerItem>
                  ))}
                  {ucList.length === 0 && (
                    <div className="sm:col-span-2 border border-dashed border-white/12 px-6 py-12 text-center">
                      <p className="font-mono text-[12px] font-medium text-[#c6cfdd]">
                        No bundles live
                      </p>
                      <p className="mt-2 text-[12px] text-[#7e8aa0]">Add active UC packages in admin to show them here.</p>
                    </div>
                  )}
                </Stagger>
              </div>
            </div>
          </section>
        )}

        {/* ══ OTHER CATEGORIES ═════════════════════════════════════ */}
        {otherCategories.map((category, i) => (
          <CategoryBlock
            key={category.id}
            index={String(i + 4).padStart(2, "0")}
            category={category}
            products={productList.filter((p) => p.categorySlug === category.slug)}
          />
        ))}

        {/* ══ FEEDBACK ═════════════════════════════════════════════ */}
        <FeedbackSection whatsappUrl={whatsappUrl} />

        {/* ══ INTERACTIVE BENTO (Watermelon animated-bento pattern) ══ */}
        <InteractiveBento />

        {/* ══ FAQ ══════════════════════════════════════════════════ */}
        <section className="border-t border-white/[.07] py-16 sm:py-20">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
            <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
              <div>
                <div className="wm-eyebrow">
                  <span className="text-white/25">06</span>
                  FAQ
                </div>
                <h2 className="mt-4 font-sans text-[clamp(1.7rem,3.4vw,2.5rem)] font-semibold leading-[1.04] tracking-[-.038em] text-[#f2f5fa]">
                  Questions,
                  <br />
                  answered.
                </h2>
                <p className="mt-3 max-w-xs text-[13px] leading-6 text-[#9aa6bc]">
                  Everything about ordering, delivery and support — in one place.
                </p>
                <Link
                  href="/contact"
                  className="group mt-6 inline-flex items-center gap-2 border-b border-white/20 pb-1 font-mono text-[12px] font-medium text-[#c6cfdd] transition-colors hover:border-[#ffb84d] hover:text-[#ffb84d]"
                >
                  Still stuck? Talk to us
                  <ArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>

              <Reveal delay={0.08}>
                <div className="divide-y divide-white/[.09] border-y border-white/[.09]">
                  {faqs.map((faq, index) => {
                    const open = activeFaq === index;
                    return (
                      <div key={faq.question}>
                        <button
                          onClick={() => setActiveFaq(open ? null : index)}
                          aria-expanded={open}
                          className="group flex w-full items-start justify-between gap-5 py-4 text-left"
                        >
                          <span className="flex items-start gap-3.5">
                            <span className="mt-0.5 shrink-0 font-mono text-[11px] font-medium text-[#7e8aa0]">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className={`text-[13.5px] font-semibold leading-6 transition-colors ${open ? "text-[#ffb84d]" : "text-[#f2f5fa] group-hover:text-[#ffb84d]"}`}>
                              {faq.question}
                            </span>
                          </span>
                          <ChevronDown
                            className={`mt-0.5 shrink-0 text-base text-[#9aa6bc] transition-transform duration-300 ${open ? "rotate-180 text-[#ffb84d]" : ""}`}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {open && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.28, ease: [0.2, 0.7, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <p className="max-w-xl pb-4 pl-[26px] text-[13px] leading-6 text-[#9aa6bc]">
                                {faq.answer}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ══ FINAL CTA ════════════════════════════════════════════ */}
        <section className="border-t border-white/[.07] bg-[#070b14]">
          <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
            <Reveal>
              <div className="relative overflow-hidden border border-[#ffb84d]/25 px-6 py-10 sm:px-10 sm:py-12">
                <span className="absolute -left-px -top-px h-5 w-5 border-l border-t border-[#ffb84d]" />
                <span className="absolute -bottom-px -right-px h-5 w-5 border-b border-r border-[#ffb84d]" />
                <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(255,184,77,.06),transparent_55%)]" />

                <div className="relative flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-end">
                  <div>
                    <div className="wm-eyebrow">
                      Standing by
                    </div>
                    <h2 className="mt-4 max-w-xl font-sans text-[clamp(1.7rem,3.8vw,2.7rem)] font-semibold leading-[1.02] tracking-[-.04em] text-[#f2f5fa]">
                      Have a product
                      <br />
                      in mind?
                    </h2>
                    <p className="mt-3 max-w-sm text-[13px] leading-6 text-[#9aa6bc]">
                      Select it now and we will route you to our official support channel.
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
                    {whatsappEnabled ? (
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                        <FaWhatsapp className="text-sm" /> Chat on WhatsApp
                      </a>
                    ) : (
                      <Link href="/contact" className="btn-primary">
                        Contact Support <ArrowRight className="text-sm" />
                      </Link>
                    )}
                    <Link href="/how-to-buy" className="btn-outline">
                      How to Buy
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

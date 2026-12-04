"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { FaBolt, FaWhatsapp } from "react-icons/fa";
import {
  FiArrowRight,
  FiArrowUpRight,
  FiCheck,
  FiChevronDown,
  FiLock,
  FiRefreshCw,
  FiShield,
  FiUsers,
  FiZap,
} from "react-icons/fi";
import { faqs, Product, Category } from "@/lib/store-data";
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

const Uc3DScene = dynamic(() => import("@/components/uc-3d"), { ssr: false });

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
      <FiArrowRight className="text-sm transition-transform group-hover:translate-x-0.5" />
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
      <FiArrowRight className="text-[10px] transition-transform group-hover:translate-x-0.5" />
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
          <div className="section-mark">
            <span className="text-[#5c5e58]">{index}</span>
            {label}
          </div>
          <h2 className="mt-4 max-w-2xl font-display text-[clamp(1.6rem,3.6vw,2.6rem)] font-black uppercase leading-[.96] tracking-[-.03em] text-[#f4f4f2]">
            {title}
          </h2>
          {copy && <p className="mt-3 max-w-md text-[13px] leading-6 text-[#8a8c85]">{copy}</p>}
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
    <article className="premium-card gaming-card group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#12131a]">
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07070a] via-[#07070a]/25 to-transparent" />

        {/* index + badge data strip */}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <span className="border border-white/15 bg-[#07070a]/80 px-1.5 py-0.5 font-mono text-[8px] font-bold tracking-[.14em] text-[#8a8c85] backdrop-blur">
            {categoryLabel(category).slice(0, 3).toUpperCase()} · {item.id.slice(0, 4).toUpperCase()}
          </span>
          {item.badge && (
            <span className="bg-[#ffc233] px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[.14em] text-[#1a1200]">
              {item.badge}
            </span>
          )}
        </div>

        {/* price plate */}
        <div className="absolute bottom-0 right-0 border-l border-t border-white/15 bg-[#07070a]/92 px-3 py-1.5 backdrop-blur">
          <PriceTag price={item.price} align="start" priceClass="font-mono text-[15px] font-bold text-[#c8ff3d]" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 min-h-[38px] text-[13.5px] font-bold leading-[1.35] tracking-[-.01em] text-[#f4f4f2]">
          {item.title}
        </h3>

        <div className="mt-3 space-y-1.5">
          {item.features.slice(0, 3).map((feature) => (
            <div key={feature} className="flex items-start gap-1.5 text-[11px] leading-4 text-[#8a8c85]">
              <FiCheck className="mt-0.5 shrink-0 text-[10px] text-[#c8ff3d]" />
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
              className="group inline-flex items-center gap-2 border-b border-white/20 pb-1 font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#c3c4bf] transition-colors hover:border-[#c8ff3d] hover:text-[#c8ff3d]"
            >
              View all
              <FiArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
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
              <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#c3c4bf]">
                Shelf empty
              </p>
              <p className="mt-2 text-[12px] text-[#5c5e58]">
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
export default function HomePage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const { whatsapp: whatsappUrl, whatsappEnabled, settings } = useStoreSettings();
  const {
    categories: rawCategories,
    products: rawProducts,
    ucPackages: rawUcPackages,
    loading,
    error,
    refresh,
  } = useStoreCatalog();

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

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main>
        {/* ══ HERO ══════════════════════════════════════════════════ */}
        <section ref={heroRef} className="relative overflow-hidden">
          {/* corner registration marks on the viewport frame */}
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
            <div className="grid items-center gap-10 border-x border-white/[.07] px-0 py-12 lg:grid-cols-[1.08fr_.92fr] lg:gap-6 lg:py-16">
              {/* ── Copy column ── */}
              <motion.div
                style={{ y: heroCopyY, opacity: heroCopyOpacity }}
                initial="hidden"
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}
                className="relative z-10"
              >
                {/* status strip */}
                <motion.div
                  variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-white/[.09] py-2.5"
                >
                  <span className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[.18em] text-[#3ddc97]">
                    <span className="h-1 w-1 animate-pulse rounded-full bg-[#3ddc97]" />
                    Live
                  </span>
                  <span className="h-3 w-px bg-white/15" />
                  <span className="font-mono text-[9px] font-bold uppercase tracking-[.18em] text-[#8a8c85]">
                    {totalListings} Listings
                  </span>
                  <span className="h-3 w-px bg-white/15" />
                  <span className="font-mono text-[9px] font-bold uppercase tracking-[.18em] text-[#8a8c85]">
                    Instant Handover
                  </span>
                </motion.div>

                {/* headline */}
                <motion.h1
                  variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                  transition={{ duration: 0.7, ease: [0.2, 0.7, 0.3, 1] }}
                  className="mt-7 font-display text-[clamp(2.5rem,7vw,5.4rem)] font-black uppercase leading-[.86] tracking-[-.045em] text-[#f4f4f2]"
                >
                  {settings.homepage_headline ? (
                    settings.homepage_headline
                  ) : (
                    <>
                      Play
                      <br />
                      <span className="text-[#c8ff3d]">Without</span>
                      <br />
                      The Grind.
                    </>
                  )}
                </motion.h1>

                <motion.p
                  variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
                  className="mt-6 max-w-lg border-l border-white/20 pl-4 text-[14px] leading-7 text-[#c3c4bf] sm:text-[15px]"
                >
                  Premium BGMI accounts and UC packages with clear inventory details, guided
                  handovers and verified support from our team.
                </motion.p>

                {/* CTAs */}
                <motion.div
                  variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
                  className="mt-8 flex flex-wrap items-center gap-2.5"
                >
                  {heroLinks.map((link, i) => (
                    <Link key={link.href} href={link.href} className={i === 0 ? "btn-primary group" : "btn-outline group"}>
                      {link.label}
                      {link.slug === "uc" ? (
                        <FaBolt className="text-[10px]" />
                      ) : (
                        <FiArrowRight className="text-sm transition-transform group-hover:translate-x-0.5" />
                      )}
                    </Link>
                  ))}
                  <Link href="/proofs" className="btn-proof group">
                    Proofs
                    <FiCheck className="text-sm" />
                  </Link>
                </motion.div>

                {/* trust strip */}
                <motion.div
                  variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
                  className="mt-9 grid max-w-lg grid-cols-3 divide-x divide-white/[.09] border-y border-white/[.09]"
                >
                  {[
                    { icon: FiShield, label: "Guided Handover" },
                    { icon: FiLock, label: "Secure Support" },
                    { icon: FiUsers, label: "Community Trusted" },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="flex flex-col gap-1.5 px-3 py-3 first:pl-0">
                      <Icon className="text-[13px] text-[#c8ff3d]" />
                      <span className="font-mono text-[8.5px] font-bold uppercase leading-tight tracking-[.1em] text-[#8a8c85]">
                        {label}
                      </span>
                    </div>
                  ))}
                </motion.div>
              </motion.div>

              {/* ── 3D stage ── */}
              <motion.div
                style={{ y: stageY, rotate: stageRotate }}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.9, delay: 0.15, ease: [0.2, 0.7, 0.3, 1] }}
                className="relative mx-auto w-full max-w-[520px] lg:max-w-none"
              >
                <div className="relative aspect-square border border-white/[.12] bg-[#0a0a0f]">
                  {/* corner ticks */}
                  <span className="absolute -left-px -top-px h-4 w-4 border-l border-t border-[#c8ff3d]" />
                  <span className="absolute -right-px -top-px h-4 w-4 border-r border-t border-[#c8ff3d]" />
                  <span className="absolute -bottom-px -left-px h-4 w-4 border-b border-l border-[#c8ff3d]" />
                  <span className="absolute -bottom-px -right-px h-4 w-4 border-b border-r border-[#c8ff3d]" />

                  {/* radial floor behind the model */}
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(255,194,51,.11),transparent_62%)]" />
                  <Uc3DScene className="absolute inset-0 h-full w-full" />

                  {/* top data strip */}
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between border-b border-white/[.09] bg-[#07070a]/70 px-3 py-2 backdrop-blur">
                    <span className="font-mono text-[8px] font-bold uppercase tracking-[.18em] text-[#8a8c85]">
                      {settings.featured_drop_label || "Featured Drop"}
                    </span>
                    <span className="flex items-center gap-1 font-mono text-[8px] font-bold uppercase tracking-[.14em] text-[#3ddc97]">
                      <span className="h-1 w-1 rounded-full bg-[#3ddc97]" />
                      Live
                    </span>
                  </div>

                  {/* bottom data strip */}
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between border-t border-white/[.09] bg-[#07070a]/70 px-3 py-2.5 backdrop-blur">
                    <div>
                      <p className="font-mono text-[7.5px] uppercase tracking-[.2em] text-[#5c5e58]">Model</p>
                      <p className="mt-0.5 font-display text-[11px] font-black uppercase tracking-[.06em] text-[#f4f4f2]">
                        {settings.featured_drop_title || "Elite Inventory"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[7.5px] uppercase tracking-[.2em] text-[#5c5e58]">Interaction</p>
                      <p className="mt-0.5 font-mono text-[9px] font-bold uppercase tracking-[.1em] text-[#c8ff3d]">
                        Drag to Rotate
                      </p>
                    </div>
                  </div>
                </div>
                <p className="mt-2.5 text-center font-mono text-[8.5px] uppercase tracking-[.18em] text-[#5c5e58]">
                  Interactive 3D · WebGL
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ══ MARQUEE ══════════════════════════════════════════════ */}
        <div className="overflow-hidden border-y border-white/[.09] bg-[#0a0a0f] py-3">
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
                    <span className="px-6 font-mono text-[10px] font-bold uppercase tracking-[.24em] text-[#8a8c85]">
                      {text}
                    </span>
                    <FiZap className="text-[11px] text-[#c8ff3d]" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ══ STATS ════════════════════════════════════════════════ */}
        <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
          <Stagger className="grid grid-cols-2 border-b border-white/[.07] sm:grid-cols-4" gap={0.07}>
            {[
              ["12K+", "Trusted Customers"],
              ["8.6K+", "Orders Delivered"],
              ["4.9/5", "Player Rating"],
              ["24/7", "Support Desk"],
            ].map(([value, label], i) => (
              <StaggerItem
                key={label}
                className={`px-4 py-7 ${i !== 0 ? "border-l border-white/[.07]" : ""} ${i > 1 ? "border-t border-white/[.07] sm:border-t-0" : ""}`}
              >
                <p className="font-display text-[clamp(1.35rem,2.6vw,1.9rem)] font-black tracking-[-.03em] text-[#f4f4f2]">
                  {value}
                </p>
                <p className="mt-1.5 font-mono text-[8.5px] font-bold uppercase tracking-[.16em] text-[#5c5e58]">
                  {label}
                </p>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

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
                      className="group relative flex min-h-[168px] flex-col justify-end overflow-hidden border border-white/[.1] bg-[#0d0e13] p-4 transition-all hover:-translate-y-0.5 hover:border-[#c8ff3d]/45"
                    >
                      {category.image ? (
                        <img
                          src={category.image}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover opacity-30 transition duration-700 group-hover:scale-105 group-hover:opacity-45"
                        />
                      ) : (
                        <span className="absolute inset-0 bg-[linear-gradient(135deg,rgba(200,255,61,.06),transparent_60%)]" />
                      )}
                      <span className="absolute inset-0 bg-gradient-to-t from-[#07070a] via-[#07070a]/70 to-transparent" />

                      <span className="relative flex items-center justify-between">
                        <span className="font-mono text-[8px] font-bold uppercase tracking-[.16em] text-[#c8ff3d]">
                          {String(count).padStart(2, "0")} {count === 1 ? "Listing" : "Listings"}
                        </span>
                        <FiArrowUpRight className="text-[13px] text-[#8a8c85] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#c8ff3d]" />
                      </span>
                      <span className="relative mt-1.5 block text-[15px] font-bold leading-tight tracking-[-.01em] text-[#f4f4f2]">
                        {categoryLabel(category)}
                      </span>
                      <span className="relative mt-1 line-clamp-2 text-[11px] leading-4 text-[#8a8c85]">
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
            <div className="border border-white/[.1] bg-[#0d0e13] px-6 py-10">
              <div className="flex items-center gap-3">
                <span className="spinner" />
                <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#c3c4bf]">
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
            <div className="border border-[#ff5b5b]/30 bg-[#ff5b5b]/[.04] p-6">
              <p className="font-mono text-[9px] font-bold uppercase tracking-[.18em] text-[#ff5b5b]">
                Catalog Offline
              </p>
              <p className="mt-2 text-[13px] leading-6 text-[#c3c4bf]">
                The live catalog could not be loaded. This is usually a temporary database
                connection issue — categories and products return as soon as the API responds.
              </p>
              <button onClick={() => void refresh()} className="btn-outline mt-4">
                <FiRefreshCw /> Retry
              </button>
            </div>
          </section>
        )}

        {storeLoaded && !error && categories.length === 0 && (
          <section className="mx-auto max-w-[1400px] px-4 pb-14 sm:px-6 lg:px-10">
            <div className="border border-dashed border-white/15 px-6 py-12 text-center">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#c3c4bf]">
                No live catalog data
              </p>
              <p className="mt-2 text-[12px] text-[#5c5e58]">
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
          <section id="uc" className="relative overflow-hidden border-t border-white/[.07] bg-[#0a0a0f] py-16 sm:py-20">
            <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
              <SectionHead
                index="03"
                label={`${ucCategory.name || "UC"} Store`}
                title="Top up. Drop in."
                copy={ucCategory.description || "Choose a high-value UC bundle and let our team guide you through completion."}
                action={
                  <Link
                    href="/uc-purchase"
                    className="group inline-flex items-center gap-2 border-b border-white/20 pb-1 font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#c3c4bf] transition-colors hover:border-[#ffc233] hover:text-[#ffc233]"
                  >
                    Full UC store
                    <FiArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                }
              />

              <div className="mt-8 grid gap-6 lg:grid-cols-[.9fr_1.1fr] lg:gap-8">
                {/* gold display panel */}
                <Reveal>
                  <div className="relative h-full min-h-[260px] overflow-hidden border border-[#ffc233]/25 bg-[#0d0e13]">
                    <span className="absolute -left-px -top-px h-4 w-4 border-l border-t border-[#ffc233]" />
                    <span className="absolute -bottom-px -right-px h-4 w-4 border-b border-r border-[#ffc233]" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(255,194,51,.14),transparent_64%)]" />
                    <div className="relative h-full min-h-[260px]">
                      <Uc3DScene className="absolute inset-0 h-full w-full" />
                    </div>
                    <div className="relative flex items-end justify-between border-t border-[#ffc233]/20 bg-[#07070a]/70 px-4 py-3 backdrop-blur">
                      <div>
                        <p className="font-mono text-[8px] uppercase tracking-[.2em] text-[#5c5e58]">Currency</p>
                        <p className="mt-0.5 font-display text-[13px] font-black uppercase tracking-[.06em] text-[#ffc233]">
                          Unknown Cash
                        </p>
                      </div>
                      <p className="font-mono text-[9px] uppercase tracking-[.14em] text-[#8a8c85]">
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
                          <p className="font-display text-[22px] font-black leading-none tracking-[-.03em] text-[#f4f4f2]">
                            {pack.ucAmount.toLocaleString("en-IN")}
                            <span className="ml-1 font-mono text-[10px] font-bold tracking-[.1em] text-[#ffc233]">
                              UC
                            </span>
                          </p>
                          <FaBolt className="shrink-0 text-[13px] text-[#ffc233]/60" />
                        </div>
                        <p className="mt-1 font-mono text-[8px] uppercase tracking-[.16em] text-[#5c5e58]">
                          {pack.bonusLabel ?? "UC Bundle"}
                        </p>
                        <div className="mt-3 flex items-end justify-between gap-2 border-t border-white/[.09] pt-3">
                          <PriceTag price={pack.price} align="start" priceClass="font-mono text-[14px] font-bold text-[#f4f4f2]" />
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
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#c3c4bf]">
                        No bundles live
                      </p>
                      <p className="mt-2 text-[12px] text-[#5c5e58]">Add active UC packages in admin to show them here.</p>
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

        {/* ══ FAQ ══════════════════════════════════════════════════ */}
        <section className="border-t border-white/[.07] py-16 sm:py-20">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
            <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
              <div>
                <div className="section-mark">
                  <span className="text-[#5c5e58]">06</span>
                  Briefing
                </div>
                <h2 className="mt-4 font-display text-[clamp(1.6rem,3.6vw,2.6rem)] font-black uppercase leading-[.96] tracking-[-.03em] text-[#f4f4f2]">
                  Questions,
                  <br />
                  answered.
                </h2>
                <p className="mt-3 max-w-xs text-[13px] leading-6 text-[#8a8c85]">
                  Everything about ordering, delivery and support — in one place.
                </p>
                <Link
                  href="/contact"
                  className="group mt-6 inline-flex items-center gap-2 border-b border-white/20 pb-1 font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#c3c4bf] transition-colors hover:border-[#c8ff3d] hover:text-[#c8ff3d]"
                >
                  Still stuck? Talk to us
                  <FiArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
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
                            <span className="mt-0.5 shrink-0 font-mono text-[9px] font-bold tracking-[.1em] text-[#5c5e58]">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className={`text-[13.5px] font-semibold leading-6 transition-colors ${open ? "text-[#c8ff3d]" : "text-[#f4f4f2] group-hover:text-[#c8ff3d]"}`}>
                              {faq.question}
                            </span>
                          </span>
                          <FiChevronDown
                            className={`mt-0.5 shrink-0 text-base text-[#8a8c85] transition-transform duration-300 ${open ? "rotate-180 text-[#c8ff3d]" : ""}`}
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
                              <p className="max-w-xl pb-4 pl-[26px] text-[13px] leading-6 text-[#8a8c85]">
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
        <section className="border-t border-white/[.07] bg-[#0a0a0f]">
          <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
            <Reveal>
              <div className="relative overflow-hidden border border-[#c8ff3d]/25 px-6 py-10 sm:px-10 sm:py-12">
                <span className="absolute -left-px -top-px h-5 w-5 border-l border-t border-[#c8ff3d]" />
                <span className="absolute -bottom-px -right-px h-5 w-5 border-b border-r border-[#c8ff3d]" />
                <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(200,255,61,.07),transparent_50%,rgba(53,230,208,.05))]" />

                <div className="relative flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-end">
                  <div>
                    <div className="section-mark">Standing By</div>
                    <h2 className="mt-4 max-w-xl font-display text-[clamp(1.6rem,4vw,2.9rem)] font-black uppercase leading-[.94] tracking-[-.035em] text-[#f4f4f2]">
                      Have a product
                      <br />
                      in mind?
                    </h2>
                    <p className="mt-3 max-w-sm text-[13px] leading-6 text-[#8a8c85]">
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
                        Contact Support <FiArrowRight className="text-sm" />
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

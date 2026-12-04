"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { FaBolt, FaWhatsapp } from "react-icons/fa";
import { FiArrowRight, FiCheck, FiCheckCircle, FiChevronDown, FiLock, FiRefreshCw, FiShield, FiUsers, FiZap } from "react-icons/fi";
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
import { Badge } from "@/components/ui/badge";
import { Marquee } from "@/components/ui/marquee";
import { Magnetic } from "@/components/ui/magnetic";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/reveal";
import { SpotlightCard } from "@/components/ui/card";

const Uc3DScene = dynamic(() => import("@/components/uc-3d"), { ssr: false });

const fadeUp = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } };

type BuyableItem = { id?: string; title: string; price: number; categorySlug?: string };

export function BuyButton({ item, requiresUid = false, category }: { item: BuyableItem; requiresUid?: boolean; category?: string }) {
  const router = useRouter();
  const buy = async () => {
    addToCart({ id: item.id ?? item.title, name: item.title, price: item.price, category: category ?? item.categorySlug });
    const target = `/checkout?product=${encodeURIComponent(item.title)}&amount=${item.price}${requiresUid ? "&uid=1" : ""}${category ? `&category=${encodeURIComponent(category)}` : ""}`;
    await navigateToCheckout(router, target);
  };
  return (
    <button onClick={buy} className="btn-primary group w-full">
      CHECKOUT <FiArrowRight className="text-base transition-transform group-hover:translate-x-1" />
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
    <button onClick={buy} className="btn-gold group !py-2 !px-3.5 !text-[10px] uppercase font-bold tracking-wide">
      CHECKOUT <FiArrowRight className="text-[10px] transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

function CategoryShelf({ category, products }: { category: Category; products: Product[] }) {
  return (
    <section id={category.slug} className="relative py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[24px] border border-white/[.08] bg-white/[.03] backdrop-blur">
            <img src="/assets/svg/waves.svg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-25" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#05070d]/80 via-transparent to-transparent" />
            <div className="relative px-6 py-9 sm:px-9">
              <Badge tone="lime" dot>{category.name.toUpperCase()} STORE</Badge>
              <h2 className="mt-4 max-w-2xl font-display text-3xl font-black tracking-tight text-white sm:text-4xl">{category.name}</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">{category.description}</p>
              <Link
                href={categoryHref(category.slug)}
                className="group mt-5 inline-flex items-center gap-2 text-xs font-bold tracking-[.1em] text-lime-300"
              >
                VIEW ALL {categoryLabel(category).toUpperCase()} <FiArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>

        <Stagger className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3" gap={0.07}>
          {products.length ? products.map((item) => (
            <StaggerItem key={item.id}>
              <article className="premium-card gaming-card group h-full overflow-hidden rounded-[20px]">
                <div className="relative aspect-[1.22] overflow-hidden bg-[#0b101d]">
                  <img src={item.image} alt={item.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05070d]/80 via-transparent to-transparent" />
                  {item.badge && <span className="absolute left-4 top-4"><Badge tone="gold">{item.badge}</Badge></span>}
                  <span className="absolute bottom-4 right-4 rounded-xl border border-white/10 bg-[#05070d]/80 px-3 py-1.5 backdrop-blur"><PriceTag price={item.price} priceClass="text-base font-black text-amber-300" /></span>
                </div>
                <div className="p-5">
                  <h3 className="min-h-[40px] text-[15px] font-bold leading-5 tracking-wide text-white">{item.title}</h3>
                  <div className="mt-4 space-y-2">
                    {item.features.slice(0, 5).map((feature) => (
                      <div key={feature} className="flex items-center gap-2 text-[11px] font-medium tracking-wide text-slate-400">
                        <FiCheck className="shrink-0 text-lime-400" />{feature}
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 grid gap-2 sm:grid-cols-2">
                    <AddToCartButton
                      item={{
                        id: item.id,
                        title: item.title,
                        price: item.price,
                        image: item.image,
                        categorySlug: category.slug,
                      }}
                      compact
                      label="ADD TO CART"
                      addedLabel="ADDED"
                    />
                    <BuyButton item={item} requiresUid={category.slug === "super-cars" || category.slug === "x-suits"} category={category.slug} />
                  </div>
                </div>
              </article>
            </StaggerItem>
          )) : (
            <div className="md:col-span-2 xl:col-span-3 rounded-[20px] border border-dashed border-white/15 bg-white/[.02] py-12 text-center">
              <p className="text-sm font-bold text-white">Deals coming soon.</p>
              <p className="mt-2 text-xs text-slate-400">This category is live and ready for new products from the admin panel.</p>
            </div>
          )}
        </Stagger>
      </div>
    </section>
  );
}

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
  const heroTextY = useTransform(heroProgress, [0, 1], [0, 120]);
  const heroTextOpacity = useTransform(heroProgress, [0, 0.8], [1, 0]);
  const hero3dY = useTransform(heroProgress, [0, 1], [0, -60]);
  const hero3dScale = useTransform(heroProgress, [0, 1], [1, 0.92]);

  const categories = useMemo(() => rawCategories.filter(isVisible), [rawCategories]);
  const productList = useMemo(() => rawProducts.filter(isVisible), [rawProducts]);
  const ucList = useMemo(() => rawUcPackages.filter(isVisible), [rawUcPackages]);
  const storeLoaded = !loading;

  const accountCategory = categories.find((category) => category.slug === "accounts");
  const ucCategory = categories.find((category) => category.slug === "uc");
  const otherCategories = categories.filter((category) => category.slug !== "accounts" && category.slug !== "uc");

  const heroLinks = useMemo(() => {
    const links: { slug: string; label: string; href: string }[] = [];
    if (accountCategory) links.push({ slug: "accounts", label: "EXPLORE ACCOUNTS", href: categoryHref("accounts") });
    if (ucCategory) links.push({ slug: "uc", label: "EXPLORE UC", href: categoryHref("uc") });
    for (const category of otherCategories) {
      links.push({
        slug: category.slug,
        label: (categoryLabel(category) || category.slug).toUpperCase(),
        href: categoryHref(category.slug),
      });
    }
    return links.slice(0, 4);
  }, [accountCategory, ucCategory, otherCategories]);

  const heroImage = settings.featured_drop_image || categories[0]?.image || "";

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main>
        {/* ── HERO — 3D UC experience ─────────────────────────────── */}
        <section ref={heroRef} className="relative overflow-hidden">
          <img src="/assets/svg/blobs.svg" alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50" />
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-400/[.06] blur-[140px]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-14 sm:pt-20 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:pb-24">
            <motion.div style={{ y: heroTextY, opacity: heroTextOpacity }} initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: .12 } } }}>
              <motion.div variants={fadeUp}>
                <Badge tone="lime" dot>PREMIUM BGMI MARKETPLACE</Badge>
              </motion.div>
              <motion.h1 variants={fadeUp} className="mt-6 max-w-2xl font-display text-[clamp(2.4rem,6vw,4.8rem)] font-black leading-[1.02] tracking-tight text-white uppercase">
                {settings.homepage_headline || "PLAY WITHOUT THE GRIND."}
              </motion.h1>
              <motion.p variants={fadeUp} className="mt-6 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">
                Discover premium BGMI accounts and UC packages with clear details, secure-guidance handovers and fast support from our verified team.
              </motion.p>
              <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {heroLinks.map((link, index) => (
                  <Magnetic key={link.href} strength={0.25}>
                    <Link key={link.href} href={link.href} className={index === 0 ? "btn-primary group" : "btn-outline"}>
                      {link.label}{" "}
                      {link.slug === "uc"
                        ? <FaBolt className="text-amber-400" />
                        : <FiArrowRight className="text-base transition-transform group-hover:translate-x-1" />}
                    </Link>
                  </Magnetic>
                ))}
                <Magnetic strength={0.25}>
                  <Link href="/proofs" className="btn-proof">
                    VERIFIED PROOFS <FiCheckCircle className="text-base" />
                  </Link>
                </Magnetic>
              </motion.div>
              <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-bold text-slate-400">
                <span className="flex items-center gap-2"><FiShield className="text-lime-400" /> GUIDED HANDOVERS</span>
                <span className="flex items-center gap-2"><FiLock className="text-lime-400" /> SECURE SUPPORT</span>
                <span className="flex items-center gap-2"><FiUsers className="text-lime-400" /> COMMUNITY TRUSTED</span>
              </motion.div>
            </motion.div>

            {/* 3D UC stage */}
            <motion.div
              style={{ y: hero3dY, scale: hero3dScale }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.2, ease: [0.21, 0.47, 0.32, 0.98] }}
              className="relative mx-auto w-full max-w-[560px]"
            >
              <div className="relative aspect-square overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-b from-white/[.05] to-white/[.01] shadow-[0_30px_80px_rgba(0,0,0,.6)] backdrop-blur">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(251,191,36,.12),transparent_60%)]" />
                <Uc3DScene className="absolute inset-0 h-full w-full" />
                {/* Floating HUD chips */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute left-4 top-4 rounded-2xl border border-white/10 bg-[#05070d]/80 px-3.5 py-2.5 backdrop-blur"
                >
                  <p className="text-[9px] font-black tracking-[.14em] text-amber-300">{settings.featured_drop_label || "FEATURED DROP"}</p>
                  <p className="mt-1 font-display text-lg font-black text-white">{settings.featured_drop_title || "ELITE INVENTORY"}</p>
                </motion.div>
                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
                  className="absolute bottom-4 right-4 flex items-center gap-2 rounded-2xl border border-lime-400/25 bg-[#05070d]/80 px-3.5 py-2.5 backdrop-blur"
                >
                  <span className="h-2 w-2 rounded-full bg-lime-400 animate-pulse" />
                  <span className="text-[10px] font-black tracking-[.12em] text-lime-300">LIVE UC STORE</span>
                </motion.div>
                {heroImage && (
                  <img src={heroImage} alt="" className="pointer-events-none absolute bottom-4 left-4 hidden h-16 w-16 rounded-2xl border border-white/10 object-cover opacity-80 sm:block" />
                )}
              </div>
              {/* Glow ring behind */}
              <div aria-hidden className="pointer-events-none absolute -inset-6 -z-10 rounded-[40px] bg-gradient-to-br from-lime-400/15 via-transparent to-amber-400/15 blur-2xl" />
            </motion.div>
          </div>
        </section>

        {/* ── Marquee ticker ──────────────────────────────────────── */}
        <div className="border-y border-white/[.07] bg-[#070b14]/80 py-3.5 backdrop-blur">
          <Marquee speed={26}>
            {["INSTANT UC DELIVERY", "VERIFIED BGMI ACCOUNTS", "GUIDED HANDOVERS", "24/7 SECURE SUPPORT", "VERIFIED PROOFS", "BEST PRICES IN INDIA"].map((t) => (
              <span key={t} className="flex items-center gap-8 font-display text-xs font-bold tracking-[.2em] text-slate-400">
                {t} <FiZap className="text-lime-400" />
              </span>
            ))}
          </Marquee>
        </div>

        {/* Stats band */}
        <section className="border-b border-white/[.07] bg-[#070b14]/60">
          <Stagger className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-white/[.06] px-5 sm:grid-cols-4 lg:px-8" gap={0.08}>
            {[["12K+", "TRUSTED CUSTOMERS"], ["8.6K+", "SUCCESSFUL ORDERS"], ["4.9/5", "HAPPY PLAYERS"], ["24/7", "SECURE SUPPORT"]].map(([number, label]) => (
              <StaggerItem key={label} className="p-6 text-center sm:p-8">
                <p className="font-display text-2xl font-black tracking-tight text-lime-300 text-glow-lime sm:text-3xl">{number}</p>
                <p className="mt-1 text-[9px] font-bold tracking-[.15em] text-slate-500">{label}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        {!storeLoaded && (
          <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
            <div className="premium-card p-8 text-center">
              <p className="text-sm font-black text-white">Loading live database catalog…</p>
              <p className="mt-2 text-xs text-slate-400">Products are loaded only from your admin database.</p>
            </div>
          </section>
        )}

        {storeLoaded && error && (
          <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
            <div className="premium-card p-8 text-center">
              <p className="text-sm font-black text-white">The live catalog could not be loaded.</p>
              <p className="mt-2 text-xs text-slate-400">
                This is usually a temporary database connection issue. Categories and published products will return as
                soon as the catalog API responds.
              </p>
              <button onClick={() => void refresh()} className="btn-outline mt-5 inline-flex items-center gap-2">
                <FiRefreshCw /> RETRY
              </button>
            </div>
          </section>
        )}

        {storeLoaded && !error && categories.length === 0 && (
          <section className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
            <div className="premium-card p-8 text-center">
              <p className="text-sm font-black text-white">No live catalog data found.</p>
              <p className="mt-2 text-xs text-slate-400">Add active categories and products in the admin panel to show them here.</p>
            </div>
          </section>
        )}

        {/* Catalog bento index */}
        {categories.length > 0 && (
          <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <Badge tone="lime" dot>SHOP BY CATALOG</Badge>
                  <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-white">Every collection, one route.</h2>
                </div>
                <p className="max-w-sm text-xs leading-5 text-slate-400">
                  New categories created in the admin panel appear here automatically with their own public page.
                </p>
              </div>
            </Reveal>
            <Stagger className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" gap={0.06}>
              {categories.map((category) => {
                const count = productList.filter((product) => product.categorySlug === category.slug).length;
                return (
                  <StaggerItem key={category.id}>
                    <Link
                      href={categoryHref(category.slug)}
                      className="group relative flex min-h-[190px] flex-col justify-end overflow-hidden rounded-[20px] border border-white/[.08] bg-[#0b101d] p-5 transition-colors hover:border-lime-400/40"
                    >
                      {category.image ? (
                        <img
                          src={category.image}
                          alt={category.name}
                          className="absolute inset-0 h-full w-full object-cover opacity-40 transition duration-700 group-hover:scale-110 group-hover:opacity-55"
                        />
                      ) : (
                        <span className="absolute inset-0 bg-gradient-to-br from-lime-400/10 via-[#0b101d] to-cyan-400/10" />
                      )}
                      <span className="absolute inset-0 bg-gradient-to-t from-[#05070d] via-[#05070d]/60 to-transparent" />
                      <span className="relative">
                        <span className="text-[9px] font-black tracking-[.18em] text-lime-300">
                          {count} {count === 1 ? "LISTING" : "LISTINGS"}
                        </span>
                        <span className="mt-1 block text-lg font-bold leading-tight text-white">{categoryLabel(category)}</span>
                        <span className="mt-1 line-clamp-2 block text-[11px] leading-4 text-slate-400">
                          {category.description || "Open the collection to see every published listing."}
                        </span>
                        <span className="mt-3 inline-flex items-center gap-1 text-[9px] font-black tracking-[.14em] text-lime-300">
                          OPEN CATEGORY <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                        </span>
                      </span>
                    </Link>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </section>
        )}

        {accountCategory && (
          <CategoryShelf
            category={accountCategory}
            products={productList.filter((product) => product.categorySlug === "accounts")}
          />
        )}

        {/* UC Store — gold spotlight section */}
        {ucCategory && (
          <section id="uc" className="relative overflow-hidden border-y border-white/[.07] bg-[#070b14]/70 py-20">
            <img src="/assets/svg/peaks.svg" alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20" />
            <div className="relative mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[.85fr_1.15fr] lg:px-8">
              <Reveal>
                <div className="relative overflow-hidden rounded-[24px] border border-amber-400/20 bg-gradient-to-b from-amber-400/[.07] to-transparent">
                  <div className="relative h-56">
                    <Uc3DScene className="absolute inset-0 h-full w-full" />
                  </div>
                  <div className="relative px-7 pb-7">
                    <Badge tone="gold" dot>{(ucCategory.name || "UC").toUpperCase()} STORE</Badge>
                    <h2 className="mt-4 font-display text-4xl font-black leading-none tracking-tight text-white">{ucCategory.name || "UC PURCHASE"}</h2>
                    <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">{ucCategory.description || "Choose a high-value UC bundle and let our team guide you through the completion process."}</p>
                    <Link href="/uc-purchase" className="group mt-6 inline-flex items-center gap-2 text-xs font-bold tracking-[.1em] text-amber-300">
                      EXPLORE UC <FiArrowRight className="transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </Reveal>
              <Stagger className="grid gap-3 sm:grid-cols-2" gap={0.06}>
                {ucList.slice(0, 6).map((pack) => (
                  <StaggerItem key={pack.id}>
                    <SpotlightCard className="h-full p-5">
                      <div className="flex items-start justify-between">
                        <Badge tone="gold">{pack.bonusLabel ?? "UC BUNDLE"}</Badge>
                        <FaBolt className="text-amber-400" />
                      </div>
                      <p className="mt-5 font-display text-2xl font-black tracking-tight text-white">{pack.ucAmount.toLocaleString("en-IN")} <span className="text-sm text-amber-300">UC</span></p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[.08] pt-3.5">
                        <PriceTag price={pack.price} align="start" priceClass="text-base font-extrabold text-amber-300" />
                        <div className="flex items-center gap-2">
                          <AddToCartButton
                            item={{
                              id: pack.id,
                              title: `${pack.ucAmount.toLocaleString("en-IN")} UC Package`,
                              price: pack.price,
                              categorySlug: "uc",
                            }}
                            compact
                            label="ADD"
                            addedLabel="ADDED"
                          />
                          <UcBuyButton item={{ id: pack.id, title: `${pack.ucAmount.toLocaleString("en-IN")} UC Package`, price: pack.price, categorySlug: "uc" }} />
                        </div>
                      </div>
                    </SpotlightCard>
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          </section>
        )}

        {otherCategories.map((category) => (
          <CategoryShelf
            key={category.id}
            category={category}
            products={productList.filter((product) => product.categorySlug === category.slug)}
          />
        ))}

        <FeedbackSection whatsappUrl={whatsappUrl} />

        {/* FAQ */}
        <section className="mx-auto max-w-4xl px-5 pb-8 pt-4">
          <Reveal className="text-center">
            <Badge tone="lime">NEED TO KNOW</Badge>
            <h2 className="mt-4 font-display text-4xl font-black tracking-tight text-white">Questions, answered.</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-10 divide-y divide-white/[.07] rounded-[24px] border border-white/[.08] bg-white/[.03] px-5 backdrop-blur sm:px-7">
              {faqs.map((faq, index) => (
                <div key={faq.question}>
                  <button onClick={() => setActiveFaq(activeFaq === index ? null : index)} className="flex w-full items-center justify-between gap-6 py-5 text-left">
                    <span className="text-sm font-semibold text-white">{faq.question}</span>
                    <FiChevronDown className={`shrink-0 text-lg text-lime-300 transition-transform duration-300 ${activeFaq === index ? "rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {activeFaq === index && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.21, 0.47, 0.32, 0.98] }} className="overflow-hidden">
                        <p className="max-w-2xl pb-5 text-sm leading-6 text-slate-400">{faq.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-[28px] border border-lime-400/20 bg-gradient-to-br from-lime-400/[.08] via-[#0b101d] to-cyan-400/[.06] px-7 py-10 sm:px-12 sm:py-14">
              <img src="/assets/svg/waves.svg" alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20" />
              <div className="relative flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
                <div>
                  <Badge tone="lime" dot>READY WHEN YOU ARE</Badge>
                  <h2 className="mt-4 font-display text-3xl font-black tracking-tight text-white">Have a product in mind?</h2>
                  <p className="mt-2 text-sm text-slate-400">Select it now and we will route you to our official support channel.</p>
                </div>
                {whatsappEnabled ? (
                  <Magnetic strength={0.3}>
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-whatsapp shrink-0"><FaWhatsapp className="text-base" /> CHAT WITH ADMIN</a>
                  </Magnetic>
                ) : (
                  <Magnetic strength={0.3}>
                    <Link href="/contact" className="btn-primary shrink-0">CONTACT SUPPORT</Link>
                  </Magnetic>
                )}
              </div>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

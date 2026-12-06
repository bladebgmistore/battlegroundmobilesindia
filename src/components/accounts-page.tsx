"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { formatINR, Product } from "@/lib/store-data";
import { isVisible } from "@/lib/catalog";
import { PriceTag } from "@/components/price-tag";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { GridBackdrop, SiteFooter, SiteHeader } from "@/components/site-chrome";
import HeroSection from "@/components/ui/hero-section-9";
import { useStoreCatalog } from "@/lib/use-store-catalog";
import { addToCart, viewContent } from "@/lib/fpixel";
import { navigateToCheckout } from "@/lib/checkout-auth";
import { useDialog } from "@/lib/use-dialog";

import { ArrowLeft, Check, Clock, Copy, Fingerprint, Layers, Maximize2, MessageCircle, RefreshCw, Search, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import FeaturesBlock, { type Feature } from "@/components/landing/features";
import { VaultFigure, LockersFigure, RelayFigure, FormatFigure } from "@/components/hairline/figures";

/**
 * Account-buying pillars — the Watermelon features bento, scoped to the
 * questions an account buyer asks before paying for an inventory.
 */
const ACCOUNT_FEATURES: Feature[] = [
  {
    title: "Inspected before listing",
    body: "Level, rank, mythic sets, gun skins and linked socials are read off the account and published as-is. No marketing rewrite.",
    icon: ShieldCheck,
    span: "lg:col-span-3",
    visual: VaultFigure,
  },
  {
    title: "Ownership handed over clean",
    body: "Email, recovery and linked-login changes happen with the team on the call, step by step, before the order is closed.",
    icon: Fingerprint,
    span: "lg:col-span-2",
    visual: LockersFigure,
  },
  {
    title: "One buyer per account",
    body: "An account is locked to a single order the moment payment is confirmed, so the same inventory cannot be resold.",
    icon: Clock,
    span: "lg:col-span-2",
    visual: RelayFigure,
  },
  {
    title: "Full record kept",
    body: "Handover notes, screenshots and the delivery log stay attached to the order and remain readable from your dashboard.",
    icon: Check,
    span: "lg:col-span-3",
    visual: FormatFigure,
  },
];

export default function AccountsPage() {
  const router = useRouter();
  const { products, categories, loading, error, refresh } = useStoreCatalog();
  const items = useMemo(
    () => products.filter((product) => product.categorySlug === "accounts" && isVisible(product)),
    [products],
  );
  const catalogLoaded = !loading;
  const unavailable = !error && categories.length > 0 && !categories.some((category) => category.slug === "accounts");

  /* Hero collage pulls the three newest listings with artwork, so the first
     screen shows real inventory instead of decorative stock imagery. */
  const heroFrames = useMemo(
    () => items.filter((product) => Boolean(product.image)).slice(0, 3).map((product) => product.image as string),
    [items],
  );
  const heroStats = useMemo(
    () => [
      { value: String(items.length).padStart(2, "0"), label: "Listings live", icon: <Layers className="h-4 w-4" /> },
      { value: "48h", label: "Replacement", icon: <RefreshCw className="h-4 w-4" /> },
      { value: "24/7", label: "Support window", icon: <MessageCircle className="h-4 w-4" /> },
    ],
    [items.length],
  );
  const [query, setQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState(100000);
  const [selected, setSelected] = useState<Product | null>(null);
  const [wishlist, setWishlist] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("bgmi-wishlist") ?? "[]");
    } catch {
      return [];
    }
  });
  const [copied, setCopied] = useState(false);

  const shown = useMemo(() => {
    return items.filter((item) => {
      const matchQuery = item.title.toLowerCase().includes(query.toLowerCase());
      const matchPrice = item.price <= maxPrice;
      return matchQuery && matchPrice;
    });
  }, [items, query, maxPrice]);

  const toggleWishlist = (id: string) => {
    const next = wishlist.includes(id) ? wishlist.filter((x) => x !== id) : [...wishlist, id];
    setWishlist(next);
    localStorage.setItem("bgmi-wishlist", JSON.stringify(next));
  };

  useEffect(() => {
    if (!selected) return;
    viewContent({ id: selected.id, name: selected.title, price: selected.price, category: selected.categorySlug });
  }, [selected]);

  const checkout = async (item: Product) => {
    addToCart({ id: item.id, name: item.title, price: item.price, category: item.categorySlug });
    const target = `/checkout?product=${encodeURIComponent(item.title)}&amount=${item.price}&category=accounts`;
    await navigateToCheckout(router, target);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const activeFilters = (query ? 1 : 0) + (maxPrice < 100000 ? 1 : 0);

  /* Modal contract: Escape, scroll-lock, focus trap, restore, ARIA. */
  const { panelRef, panelProps } = useDialog<HTMLDivElement>({
    open: selected !== null,
    onClose: () => setSelected(null),
    labelId: "quickview-title",
  });

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main>
        <HeroSection
          index="01"
          eyebrow="Premium account store"
          title={
            <>
              Find the account
              <br />
              that matches your game.
            </>
          }
          subtitle="Browse detailed collections at your own pace. Every listing carries its key inventory, so you can make an informed selection before speaking with support."
          images={heroFrames}
          imageAlts={items.slice(0, 3).map((product) => product.title)}
          stats={heroStats}
          actions={[
            { text: "Browse listings", onClick: () => document.getElementById("listing-grid")?.scrollIntoView({ behavior: "smooth", block: "start" }), variant: "primary" },
            { text: "Talk to support", onClick: () => router.push("/support"), variant: "outline" },
          ]}
        />

        <section id="listing-grid" className="mx-auto max-w-[1400px] scroll-mt-24 px-4 pb-20 sm:px-6 lg:px-10">
          {/* ── Filter rail ────────────────────────────────────── */}
          <div className="bg-white/[.04] backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-white/[.09] px-3 py-2">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-[#9aa6bc]">
                <SlidersHorizontal className="text-[11px] text-[#ffb84d]" />
                Filters
                {activeFilters > 0 && (
                  <span className="bg-[#ffb84d] px-1.5 py-0.5 text-[10px] font-bold text-[#1a1000]">
                    {activeFilters}
                  </span>
                )}
              </div>
              <button
                onClick={() => {
                  setQuery("");
                  setMaxPrice(100000);
                }}
                className="text-[11px] font-semibold text-[#7e8aa0] transition-colors hover:text-[#ffb84d]"
              >
                Reset
              </button>
            </div>

            <div className="flex flex-col gap-px bg-white/[.07] md:flex-row">
              {/* search */}
              <div className="relative flex-1 bg-[#141c2c]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] text-[#7e8aa0]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search XSUIT, mythic, supercar…"
                  className="h-12 w-full border-0 bg-transparent pl-10 pr-3 font-mono text-[12px] text-[#f2f5fa] outline-none placeholder:text-[#7e8aa0]"
                />
              </div>

              {/* price */}
              <div className="flex items-center gap-3 bg-[#141c2c] px-3.5 md:w-[300px]">
                <span className="shrink-0 text-[11px] font-semibold text-[#7e8aa0]">
                  Max
                </span>
                <input
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  type="range"
                  min="1000"
                  max="100000"
                  step="1000"
                  aria-label="Maximum price"
                  className="h-1 flex-1 cursor-pointer appearance-none bg-white/15 accent-[#ffb84d] outline-none"
                />
                <span className="w-[74px] shrink-0 text-right font-mono text-[12px] font-medium text-[#ffb84d]">
                  {formatINR(maxPrice)}
                </span>
              </div>
            </div>
          </div>

          {/* ── Result strip ───────────────────────────────────── */}
          <div className="flex items-center justify-between border-x border-b border-white/[.1] px-3 py-2">
            <p className="font-mono text-[10px] text-[#7e8aa0]">
              <span className="text-[#ffb84d]">{String(shown.length).padStart(2, "0")}</span> / {items.length} listings
            </p>
            <p className="hidden font-mono text-[10px] text-[#7e8aa0] sm:block">
              Accounts · No UID Required
            </p>
          </div>

          {/* ── Grid ───────────────────────────────────────────── */}
          {!catalogLoaded ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-[#141c2c]">
                  <div className="aspect-[4/3] animate-pulse bg-white/[.04]" />
                  <div className="space-y-2 p-3.5">
                    <div className="h-3 w-4/5 animate-pulse bg-white/[.05]" />
                    <div className="h-2 w-3/5 animate-pulse bg-white/[.04]" />
                    <div className="mt-3 h-9 w-full animate-pulse bg-white/[.05]" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="mt-8 border border-[#ff7b7b]/30 bg-[#ff7b7b]/[.04] p-6">
              <p className="text-[11px] font-semibold text-[#ff7b7b]">
                Listings Offline
              </p>
              <p className="mt-2 text-[13px] leading-6 text-[#c6cfdd]">
                Account listings could not be loaded. This is usually a temporary database connection issue.
              </p>
              <button onClick={() => void refresh()} className="btn-outline mt-4">
                <RefreshCw /> Retry
              </button>
            </div>
          ) : unavailable ? (
            <div className="mt-8 border border-dashed border-white/15 px-6 py-16 text-center">
              <p className="font-mono text-[12px] font-medium text-[#c6cfdd]">
                Store temporarily unavailable
              </p>
              <p className="mt-2 text-[12px] text-[#7e8aa0]">
                Please check back soon or contact the official support desk.
              </p>
              <Link href="/" className="btn-primary mt-6">
                <ArrowLeft /> Back to Store
              </Link>
            </div>
          ) : shown.length ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {shown.map((item, index) => {
                const liked = wishlist.includes(item.id);
                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.3), ease: [0.2, 0.7, 0.3, 1] }}
                    className="premium-card gaming-card group flex flex-col overflow-hidden"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#1c2438]">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a1020] via-[#0a1020]/20 to-transparent" />

                      {/* top strip */}
                      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
                        <span className="bg-[#0a1020]/92 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#9aa6bc]">
                          {item.id.slice(0, 5).toUpperCase()}
                        </span>
                        {item.badge && (
                          <span className="bg-[#ffb84d] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#1a1000]">
                            {item.badge}
                          </span>
                        )}
                      </div>

                      {/* wishlist + quick view */}
                      <div className="absolute right-2.5 top-9 flex flex-col gap-1.5">
                        <button
                          onClick={() => toggleWishlist(item.id)}
                          className={`grid h-7 w-7 place-items-center border transition-colors ${
 liked
 ? "border-[#ff7b7b]/50 bg-[#ff7b7b]/15 text-[#ff7b7b]"
 : "border-white/15 bg-[#0a1020]/92 text-[#9aa6bc] hover:border-[#ff7b7b]/40 hover:text-[#ff7b7b]"
 }`}
                          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                        >
                          {liked ? <FaHeart className="text-[11px]" /> : <FaRegHeart className="text-[11px]" />}
                        </button>
                      </div>

                      <button
                        onClick={() => setSelected(item)}
                        className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 bg-[#0a1020]/95 px-2 py-1.5 font-mono text-[11px] font-medium text-[#c6cfdd] transition-colors hover:border-[#ffb84d]/50 hover:text-[#ffb84d]"
                      >
                        <Maximize2 className="text-[11px]" /> Quick View
                      </button>

                      <div className="absolute bottom-0 right-0 border-l border-t border-white/15 bg-[#0a1020]/92 px-2.5 py-1.5">
                        <PriceTag price={item.price} align="start" priceClass="font-mono text-[14px] font-bold text-[#ffb84d]" />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-3.5">
                      <h2 className="line-clamp-2 min-h-[36px] text-[13px] font-bold leading-[1.35] text-[#f2f5fa]">
                        {item.title}
                      </h2>

                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {item.features.slice(0, 3).map((x) => (
                          <span
                            key={x}
                            className="line-clamp-1 max-w-full border border-white/[.09] px-1.5 py-0.5 font-mono text-[10px] text-[#9aa6bc]"
                          >
                            {x}
                          </span>
                        ))}
                      </div>

                      <div className="mt-auto grid grid-cols-[1fr_1.35fr] gap-1.5 pt-3.5">
                        <AddToCartButton
                          item={{
                            id: item.id,
                            title: item.title,
                            price: item.price,
                            image: item.image,
                            categorySlug: item.categorySlug,
                          }}
                          compact
                          label="Add"
                          addedLabel="Added"
                        />
                        <button onClick={() => checkout(item)} className="btn-primary !px-2">
                          Checkout
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 border border-dashed border-white/15 px-6 py-16 text-center">
              <p className="font-mono text-[12px] font-medium text-[#c6cfdd]">
                No listings match
              </p>
              <p className="mt-2 text-[12px] text-[#7e8aa0]">
                Try widening the price filter or searching another collection.
              </p>
              <button
                onClick={() => {
                  setQuery("");
                  setMaxPrice(100000);
                }}
                className="btn-outline mt-5"
              >
                Clear filters
              </button>
            </div>
          )}

        </section>

        {/* ── Trust bento (Watermelon features block) ─────────── */}
        <FeaturesBlock
          eyebrow="Before you buy"
          heading={
            <>
              An account is a <span className="text-primary">handover</span>, not a download
            </>
          }
          items={ACCOUNT_FEATURES}
        />
      </main>
      <SiteFooter />

      {/* ── Quick view modal ─────────────────────────────────── */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#0a1020]/95 p-4"
            onMouseDown={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.985, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.985, y: 12 }}
              transition={{ duration: 0.28, ease: [0.2, 0.7, 0.3, 1] }}
              onMouseDown={(e) => e.stopPropagation()}
              ref={panelRef}
              {...panelProps}
              className="relative my-auto w-full max-w-5xl border border-white/[.14] bg-[#141c2c] outline-none"
            >
              <span className="absolute -left-px -top-px h-4 w-4 border-l border-t border-[#ffb84d]" />
              <span className="absolute -bottom-px -right-px h-4 w-4 border-b border-r border-[#ffb84d]" />

              <button
                onClick={() => setSelected(null)}
                className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center bg-[#0a1020] text-[#c6cfdd] transition-colors hover:border-[#ff7b7b]/50 hover:text-[#ff7b7b]"
                aria-label="Close"
              >
                <X />
              </button>

              <div className="grid md:grid-cols-[1.05fr_.95fr]">
                <div className="relative aspect-[4/3] overflow-hidden border-b border-white/[.09] md:aspect-auto md:border-b-0 md:border-r">
                  <img src={selected.image} alt={selected.title} className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141c2c] via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 bg-[#0a1020]/90 px-3 py-2">
                    <p className="font-mono text-[10px] text-[#7e8aa0]">Price</p>
                    <PriceTag price={selected.price} align="start" priceClass="mt-0.5 font-display text-[20px] font-semibold text-[#ffb84d]" />
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-[#ffb84d]">
                    <span className="h-px w-5 bg-[#ffb84d]" />
                    Account Inventory
                  </div>
                  <h2 id="quickview-title" className="mt-3 font-sans text-[20px] font-semibold leading-[1.08] tracking-[-.034em] text-[#f2f5fa]">
                    {selected.title}
                  </h2>

                  <div className="mt-5 border-t border-white/[.09]">
                    {selected.features.map((f) => (
                      <p key={f} className="flex items-start gap-2 border-b border-white/[.09] py-2 text-[12px] leading-5 text-[#c6cfdd]">
                        <Check className="mt-0.5 shrink-0 text-[11px] text-[#5fe0b0]" />
                        {f}
                      </p>
                    ))}
                  </div>

                  <div className="mt-5 grid gap-2 sm:grid-cols-3">
                    <button onClick={copy} className="btn-outline !px-2">
                      <Copy className="text-[11px]" />
                      <span className="text-[10px]">{copied ? "Copied" : "Copy"}</span>
                    </button>
                    <AddToCartButton
                      item={{
                        id: selected.id,
                        title: selected.title,
                        price: selected.price,
                        image: selected.image,
                        categorySlug: selected.categorySlug,
                      }}
                      compact
                      label="Add"
                      addedLabel="Added"
                      openDrawer
                    />
                    <button onClick={() => checkout(selected)} className="btn-primary !px-2">
                      Checkout
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

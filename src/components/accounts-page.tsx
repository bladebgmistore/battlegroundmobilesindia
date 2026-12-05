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
import { GridBackdrop, PageTitle, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useStoreCatalog } from "@/lib/use-store-catalog";
import { addToCart, viewContent } from "@/lib/fpixel";
import { navigateToCheckout } from "@/lib/checkout-auth";

import { ArrowLeft, Check, Clock, Copy, Fingerprint, Maximize2, RefreshCw, Search, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import FeaturesBlock, { type Feature } from "@/components/landing/features";
import { RadarVisual, HandoverVisual, StatusGridVisual, PipelineVisual } from "@/components/landing/feature-visuals";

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
    visual: RadarVisual,
  },
  {
    title: "Ownership handed over clean",
    body: "Email, recovery and linked-login changes happen with the team on the call, step by step, before the order is closed.",
    icon: Fingerprint,
    span: "lg:col-span-2",
    visual: HandoverVisual,
  },
  {
    title: "One buyer per account",
    body: "An account is locked to a single order the moment payment is confirmed, so the same inventory cannot be resold.",
    icon: Clock,
    span: "lg:col-span-2",
    visual: PipelineVisual,
  },
  {
    title: "Full record kept",
    body: "Handover notes, screenshots and the delivery log stay attached to the order and remain readable from your dashboard.",
    icon: Check,
    span: "lg:col-span-3",
    visual: StatusGridVisual,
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

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main>
        <PageTitle
          index="01"
          eyebrow="PREMIUM ACCOUNT STORE"
          title="Find the account that matches your game."
          copy="Browse detailed collections at your own pace. Every listing is presented with its key inventory so you can make an informed selection before speaking with support."
        />

        <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 lg:px-10">
          {/* ── Filter rail ────────────────────────────────────── */}
          <div className="border border-white/[.1] bg-[#0d0e13]">
            <div className="flex items-center justify-between border-b border-white/[.09] px-3 py-2">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.12em] text-[#8f918a]">
                <SlidersHorizontal className="text-[11px] text-[#a3ff12]" />
                Filters
                {activeFilters > 0 && (
                  <span className="bg-[#a3ff12] px-1.5 py-0.5 text-[8px] font-bold text-[#0b1400]">
                    {activeFilters}
                  </span>
                )}
              </div>
              <button
                onClick={() => {
                  setQuery("");
                  setMaxPrice(100000);
                }}
                className="text-[10px] font-semibold uppercase tracking-[.1em] text-[#5f625d] transition-colors hover:text-[#a3ff12]"
              >
                Reset
              </button>
            </div>

            <div className="flex flex-col gap-px bg-white/[.07] md:flex-row">
              {/* search */}
              <div className="relative flex-1 bg-[#0d0e13]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[13px] text-[#5f625d]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search XSUIT, mythic, supercar…"
                  className="h-12 w-full border-0 bg-transparent pl-10 pr-3 font-mono text-[12px] text-[#f2f2ef] outline-none placeholder:text-[#5f625d]"
                />
              </div>

              {/* price */}
              <div className="flex items-center gap-3 bg-[#0d0e13] px-3.5 md:w-[300px]">
                <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[.1em] text-[#5f625d]">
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
                  className="h-1 flex-1 cursor-pointer appearance-none bg-white/15 accent-[#a3ff12] outline-none"
                />
                <span className="w-[74px] shrink-0 text-right font-mono text-[11px] font-bold text-[#a3ff12]">
                  {formatINR(maxPrice)}
                </span>
              </div>
            </div>
          </div>

          {/* ── Result strip ───────────────────────────────────── */}
          <div className="flex items-center justify-between border-x border-b border-white/[.1] px-3 py-2">
            <p className="font-mono text-[9px] uppercase tracking-[.16em] text-[#5f625d]">
              <span className="text-[#a3ff12]">{String(shown.length).padStart(2, "0")}</span> / {items.length} listings
            </p>
            <p className="hidden font-mono text-[9px] uppercase tracking-[.16em] text-[#5f625d] sm:block">
              Accounts · No UID Required
            </p>
          </div>

          {/* ── Grid ───────────────────────────────────────────── */}
          {!catalogLoaded ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="border border-white/[.09] bg-[#0d0e13]">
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
            <div className="mt-8 border border-[#ff5b5b]/30 bg-[#ff5b5b]/[.04] p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#ff5b5b]">
                Listings Offline
              </p>
              <p className="mt-2 text-[13px] leading-6 text-[#c3c4bf]">
                Account listings could not be loaded. This is usually a temporary database connection issue.
              </p>
              <button onClick={() => void refresh()} className="btn-outline mt-4">
                <RefreshCw /> Retry
              </button>
            </div>
          ) : unavailable ? (
            <div className="mt-8 border border-dashed border-white/15 px-6 py-16 text-center">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#c3c4bf]">
                Store temporarily unavailable
              </p>
              <p className="mt-2 text-[12px] text-[#5f625d]">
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
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#12131a]">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#07070a] via-[#07070a]/20 to-transparent" />

                      {/* top strip */}
                      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
                        <span className="border border-white/15 bg-[#07070a]/80 px-1.5 py-0.5 font-mono text-[8px] font-bold tracking-[.14em] text-[#8f918a] backdrop-blur">
                          {item.id.slice(0, 5).toUpperCase()}
                        </span>
                        {item.badge && (
                          <span className="bg-[#a3ff12] px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[.14em] text-[#0b1400]">
                            {item.badge}
                          </span>
                        )}
                      </div>

                      {/* wishlist + quick view */}
                      <div className="absolute right-2.5 top-9 flex flex-col gap-1.5">
                        <button
                          onClick={() => toggleWishlist(item.id)}
                          className={`grid h-7 w-7 place-items-center border backdrop-blur transition-colors ${
                            liked
                              ? "border-[#ff5b5b]/50 bg-[#ff5b5b]/15 text-[#ff5b5b]"
                              : "border-white/15 bg-[#07070a]/80 text-[#8f918a] hover:border-[#ff5b5b]/40 hover:text-[#ff5b5b]"
                          }`}
                          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                        >
                          {liked ? <FaHeart className="text-[11px]" /> : <FaRegHeart className="text-[11px]" />}
                        </button>
                      </div>

                      <button
                        onClick={() => setSelected(item)}
                        className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 border border-white/15 bg-[#07070a]/85 px-2 py-1.5 font-mono text-[8px] font-bold uppercase tracking-[.14em] text-[#c3c4bf] backdrop-blur transition-colors hover:border-[#a3ff12]/50 hover:text-[#a3ff12]"
                      >
                        <Maximize2 className="text-[10px]" /> Quick View
                      </button>

                      <div className="absolute bottom-0 right-0 border-l border-t border-white/15 bg-[#07070a]/92 px-2.5 py-1.5 backdrop-blur">
                        <PriceTag price={item.price} align="start" priceClass="font-mono text-[14px] font-bold text-[#a3ff12]" />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-3.5">
                      <h2 className="line-clamp-2 min-h-[36px] text-[13px] font-bold leading-[1.35] text-[#f2f2ef]">
                        {item.title}
                      </h2>

                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {item.features.slice(0, 3).map((x) => (
                          <span
                            key={x}
                            className="line-clamp-1 max-w-full border border-white/[.09] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[.06em] text-[#8f918a]"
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
              <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#c3c4bf]">
                No listings match
              </p>
              <p className="mt-2 text-[12px] text-[#5f625d]">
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
        </section>
      </main>
      <SiteFooter />

      {/* ── Quick view modal ─────────────────────────────────── */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#07070a]/85 p-4 backdrop-blur-md"
            onMouseDown={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.985, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.985, y: 12 }}
              transition={{ duration: 0.28, ease: [0.2, 0.7, 0.3, 1] }}
              onMouseDown={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-5xl border border-white/[.14] bg-[#0d0e13]"
            >
              <span className="absolute -left-px -top-px h-4 w-4 border-l border-t border-[#a3ff12]" />
              <span className="absolute -bottom-px -right-px h-4 w-4 border-b border-r border-[#a3ff12]" />

              <button
                onClick={() => setSelected(null)}
                className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center border border-white/15 bg-[#07070a]/85 text-[#c3c4bf] backdrop-blur transition-colors hover:border-[#ff5b5b]/50 hover:text-[#ff5b5b]"
                aria-label="Close"
              >
                <X />
              </button>

              <div className="grid md:grid-cols-[1.05fr_.95fr]">
                <div className="relative aspect-[4/3] overflow-hidden border-b border-white/[.09] md:aspect-auto md:border-b-0 md:border-r">
                  <img src={selected.image} alt={selected.title} className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d0e13] via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 border border-white/15 bg-[#07070a]/90 px-3 py-2 backdrop-blur">
                    <p className="font-mono text-[7.5px] uppercase tracking-[.2em] text-[#5f625d]">Price</p>
                    <PriceTag price={selected.price} align="start" priceClass="mt-0.5 font-display text-[20px] font-black text-[#a3ff12]" />
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.12em] text-[#a3ff12]">
                    <span className="h-px w-5 bg-[#a3ff12]" />
                    Account Inventory
                  </div>
                  <h2 className="mt-3 font-sans text-[20px] font-extrabold leading-[1.08] tracking-[-.034em] text-[#f2f2ef]">
                    {selected.title}
                  </h2>

                  <div className="mt-5 border-t border-white/[.09]">
                    {selected.features.map((f) => (
                      <p key={f} className="flex items-start gap-2 border-b border-white/[.09] py-2 text-[12px] leading-5 text-[#c3c4bf]">
                        <Check className="mt-0.5 shrink-0 text-[11px] text-[#3ddc97]" />
                        {f}
                      </p>
                    ))}
                  </div>

                  <div className="mt-5 grid gap-2 sm:grid-cols-3">
                    <button onClick={copy} className="btn-outline !px-2">
                      <Copy className="text-[11px]" />
                      <span className="text-[9px]">{copied ? "Copied" : "Copy"}</span>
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

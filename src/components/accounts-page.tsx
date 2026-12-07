"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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

import { ArrowLeft, Check, Clock, Copy, Fingerprint, Layers, Maximize2, MessageCircle, RefreshCw, Search, ShieldCheck, SlidersHorizontal, X, Heart } from "lucide-react";
import { Features, type FeatureItem } from "@/components/sections/features";

/**
 * Account-buying pillars — the Watermelon features bento, scoped to the
 * questions an account buyer asks before paying for an inventory.
 */
const ACCOUNT_FEATURES: FeatureItem[] = [
  {
    title: "Inspected before listing",
    body: "Level, rank, mythic sets, gun skins and linked socials are read off the account and published as-is. No marketing rewrite.",
    icon: ShieldCheck,
  },
  {
    title: "Ownership handed over clean",
    body: "Email, recovery and linked-login changes happen with the team on the call, step by step, before the order is closed.",
    icon: Fingerprint,
  },
  {
    title: "One buyer per account",
    body: "An account is locked to a single order the moment payment is confirmed, so the same inventory cannot be resold.",
    icon: Clock,
  },
  {
    title: "Full record kept",
    body: "Handover notes, screenshots and the delivery log stay attached to the order and remain readable from your dashboard.",
    icon: Check,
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
          {/* ── Filter bar ─────────────────────────────────────── */}
          <div className="glass rounded-[24px] p-2.5">
            <div className="flex flex-col gap-2 md:flex-row md:items-center">
              {/* search — the icon sits in its own padded gutter so it can
                  never collide with the placeholder, whatever the font loads */}
              <label className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-full bg-white/70 px-3 py-2 ring-1 ring-black/[.10] transition focus-within:ring-2 focus-within:ring-[var(--accent)]/45 hover:ring-black/20">
                <Search size={16} strokeWidth={2.1} className="shrink-0 text-[var(--text-faint)] transition-colors group-focus-within:text-[var(--accent)]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search XSUIT, mythic, supercar…"
                  aria-label="Search accounts"
                  className="w-full min-w-0 border-0 bg-transparent text-[13px] leading-5 text-[var(--text)] outline-none placeholder:text-[var(--text-faint)]"
                />
                {query && (
                  <button
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-black/[.06] text-[var(--text-muted)] transition hover:bg-black/[.12] hover:text-[var(--text)]"
                  >
                    <X size={12} strokeWidth={2.6} />
                  </button>
                )}
              </label>

              {/* price */}
              <div className="flex items-center gap-3 rounded-full bg-white/70 px-3 py-2 ring-1 ring-black/[.10] md:w-[320px] md:shrink-0">
                <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[.06em] text-[var(--text-faint)]">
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
                  className="h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-black/15 accent-[var(--accent)] outline-none"
                />
                <span className="w-[74px] shrink-0 rounded-full bg-[var(--accent)]/10 px-2 py-1 text-center font-mono text-[12px] font-semibold text-[var(--accent)]">
                  {formatINR(maxPrice)}
                </span>
              </div>

              {/* reset only appears when it can do something */}
              {activeFilters > 0 && (
                <button
                  onClick={() => {
                    setQuery("");
                    setMaxPrice(100000);
                  }}
                  className="shrink-0 rounded-full px-3.5 py-2 text-[12px] font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/10"
                >
                  Reset {activeFilters}
                </button>
              )}
            </div>
          </div>

          {/* ── Result strip ───────────────────────────────────── */}
          <div className="flex items-center justify-between border-x border-b border-black/[.1] px-3 py-2">
            <p className="text-[11px] text-[var(--text-faint)]">
              <span className="font-semibold text-[var(--text)]">{shown.length}</span> of {items.length} listings
            </p>
            <p className="hidden text-[11px] text-[var(--text-faint)] sm:block">
              Accounts · No UID Required
            </p>
          </div>

          {/* ── Grid ───────────────────────────────────────────── */}
          {!catalogLoaded ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-black/[.045]">
                  <div className="aspect-[4/3] animate-pulse bg-black/[.04]" />
                  <div className="space-y-2 p-3.5">
                    <div className="h-3 w-4/5 animate-pulse bg-black/[.05]" />
                    <div className="h-2 w-3/5 animate-pulse bg-black/[.04]" />
                    <div className="mt-3 h-9 w-full animate-pulse bg-black/[.05]" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="mt-8 border border-[var(--danger)]/30 bg-[var(--danger)]/[.04] p-6">
              <p className="text-[11px] font-semibold text-[var(--danger)]">
                Listings Offline
              </p>
              <p className="mt-2 text-[13px] leading-6 text-[var(--text-soft)]">
                Account listings could not be loaded. This is usually a temporary database connection issue.
              </p>
              <button onClick={() => void refresh()} className="btn-outline mt-4">
                <RefreshCw /> Retry
              </button>
            </div>
          ) : unavailable ? (
            <div className="mt-8 border border-dashed border-black/15 px-6 py-16 text-center">
              <p className="text-[12px] font-medium text-[var(--text-soft)]">
                Store temporarily unavailable
              </p>
              <p className="mt-2 text-[12px] text-[var(--text-faint)]">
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
                    initial={false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.3), ease: [0.2, 0.7, 0.3, 1] }}
                    className="premium-card gaming-card group flex flex-col overflow-hidden"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-black/[.045]">
                      <img
                        src={item.image}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-contain p-2 opacity-95 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[var(--text)] via-[var(--text)]/20 to-transparent" />

                      {/* top strip */}
                      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
                        <span className="bg-black/[.075] px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                          {item.id.slice(0, 5).toUpperCase()}
                        </span>
                        {item.badge && (
                          <span className="bg-[var(--accent)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--sheet)]">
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
 ? "border-[var(--danger)]/50 bg-[var(--danger)]/15 text-[var(--danger)]"
 : "border-black/15 bg-black/[.075] text-[var(--text-muted)] hover:border-[var(--danger)]/40 hover:text-[var(--danger)]"
 }`}
                          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                        >
                          {liked ? <Heart size={13} strokeWidth={2.4} fill="currentColor" /> : <Heart size={13} strokeWidth={2.2} />}
                        </button>
                      </div>

                      <button
                        onClick={() => setSelected(item)}
                        className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/[.07] px-2 py-1.5 text-[11px] backdrop-blur-md font-medium text-[var(--text-soft)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
                      >
                        <Maximize2 className="text-[11px]" /> Quick View
                      </button>

                      <div className="absolute bottom-0 right-0 border-l border-t border-black/15 bg-black/[.075] px-2.5 py-1.5">
                        <PriceTag price={item.price} align="start" priceClass="font-mono text-[14px] font-bold text-[var(--accent)]" />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-3.5">
                      <h2 className="line-clamp-2 min-h-[36px] text-[13px] font-bold leading-[1.35] text-[var(--text)]">
                        {item.title}
                      </h2>

                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {item.features.slice(0, 3).map((x) => (
                          <span
                            key={x}
                            className="line-clamp-1 max-w-full border border-black/[.09] px-1.5 py-0.5 text-[11px] text-[var(--text-muted)]"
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
            <div className="mt-8 border border-dashed border-black/15 px-6 py-16 text-center">
              <p className="text-[12px] font-medium text-[var(--text-soft)]">
                No listings match
              </p>
              <p className="mt-2 text-[12px] text-[var(--text-faint)]">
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

        <Features
          eyebrow="Before you buy"
          heading="An account is a handover, not a download"
          items={ACCOUNT_FEATURES}
        />
      </main>
      <SiteFooter />

      {/* ── Quick view modal ─────────────────────────────────── */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[var(--bg-2)]/75 p-4 backdrop-blur-xl"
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
              className="glass relative my-auto w-full max-w-5xl outline-none"
            >
              <span className="absolute -left-px -top-px h-4 w-4 border-l border-t border-[var(--accent)]" />
              <span className="absolute -bottom-px -right-px h-4 w-4 border-b border-r border-[var(--accent)]" />

              {/* Sticky so the close control stays reachable while the panel
                  itself scrolls on short viewports. */}
              <div className="pointer-events-none sticky top-0 z-20 flex justify-end pt-2 pr-2">
                <button
                  onClick={() => setSelected(null)}
                  className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full border border-black/15 bg-black/[.09] text-[var(--text)] shadow-[0_8px_24px_rgba(16, 16, 16, .45)] backdrop-blur-xl transition hover:border-[var(--danger)]/60 hover:bg-[var(--danger)]/20 hover:text-[var(--danger)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  aria-label="Close quick view"
                >
                  <X size={17} strokeWidth={2.4} />
                </button>
              </div>

              <div className="-mt-12 grid md:grid-cols-[1.05fr_.95fr]">
                <div className="relative aspect-[4/3] overflow-hidden border-b border-black/[.09] md:aspect-auto md:border-b-0 md:border-r">
                  <img src={selected.image} alt={selected.title} className="absolute inset-0 h-full w-full object-contain p-3" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg)] via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 rounded-xl bg-black/[.07] px-3 py-2 backdrop-blur-md ring-1 ring-black/[.08]">
                    <p className="text-[11px] text-[var(--text-faint)]">Price</p>
                    <PriceTag price={selected.price} align="start" priceClass="mt-0.5 font-sans text-[20px] font-semibold text-[var(--accent)]" />
                  </div>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--accent)]">
                    <span className="h-px w-5 bg-[var(--accent)]" />
                    Account Inventory
                  </div>
                  <h2 id="quickview-title" className="mt-3 font-sans text-[20px] font-semibold leading-[1.08] tracking-[-.034em] text-[var(--text)]">
                    {selected.title}
                  </h2>

                  <div className="mt-5 border-t border-black/[.09]">
                    {selected.features.map((f) => (
                      <p key={f} className="flex items-start gap-2 border-b border-black/[.09] py-2 text-[12px] leading-5 text-[var(--text-soft)]">
                        <Check className="mt-0.5 shrink-0 text-[11px] text-[var(--accent)]" />
                        {f}
                      </p>
                    ))}
                  </div>

                  <div className="mt-5 grid gap-2 sm:grid-cols-3">
                    <button onClick={copy} className="btn-outline !px-2">
                      <Copy className="text-[11px]" />
                      <span className="text-[11px]">{copied ? "Copied" : "Copy"}</span>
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

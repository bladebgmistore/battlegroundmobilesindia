"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { FiArrowLeft, FiCheck, FiCopy, FiRefreshCw, FiSearch, FiSliders, FiX, FiZoomIn } from "react-icons/fi";
import { formatINR, Product } from "@/lib/store-data";
import { isVisible } from "@/lib/catalog";
import { PriceTag } from "@/components/price-tag";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { GridBackdrop, PageTitle, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useStoreCatalog } from "@/lib/use-store-catalog";
import { addToCart, viewContent } from "@/lib/fpixel";
import { navigateToCheckout } from "@/lib/checkout-auth";

export default function AccountsPage() {
  const router = useRouter();
  const { products, categories, loading, error, refresh } = useStoreCatalog();
  const items = useMemo(
    () => products.filter((product) => product.categorySlug === "accounts" && isVisible(product)),
    [products],
  );
  const catalogLoaded = !loading;
  // Disabled in admin → no products, no Checkout buttons. If the catalog API
  // failed altogether, `error` is shown instead of an "unavailable" message.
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

  // Meta Pixel: opening a listing's quick view is a product detail view.
  useEffect(() => {
    if (!selected) return;
    viewContent({ id: selected.id, name: selected.title, price: selected.price, category: selected.categorySlug });
  }, [selected]);

  // Accounts never require Player UID; only UC, Super Cars and X-Suits do.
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

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main>
        <PageTitle
          eyebrow="PREMIUM ACCOUNT STORE"
          title="Find the account that matches your game."
          copy="Browse detailed collections at your own pace. Every listing is presented with its key inventory so you can make an informed selection before speaking with support."
        />
        <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
          <div className="flex flex-col gap-4 rounded-2xl border border-[#1c2536] bg-[#0b101d] p-4 md:flex-row md:items-center shadow-sm">
            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search XSUIT, mythic, supercar..."
                className="h-12 w-full rounded-xl border border-[#1c2536] bg-[#0b101d] pl-11 pr-4 text-sm text-[#f1f5f9] outline-none placeholder:text-slate-400 focus:border-[#65a30d]"
              />
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-[#1c2536] bg-[#0b101d] px-4 py-2.5 md:w-[270px]">
              <FiSliders className="text-[#65a30d]" />
              <label className="grow text-[10px] font-bold tracking-[.12em] text-slate-400">UP TO {formatINR(maxPrice)}</label>
              <input
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                type="range"
                min="1000"
                max="100000"
                step="1000"
                aria-label="Maximum price"
                className="accent-[#65a30d]"
              />
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <p className="text-xs font-bold text-slate-400">
              <span className="text-[#65a30d]">{shown.length}</span> curated listings found
            </p>
            <button onClick={() => { setQuery(""); setMaxPrice(100000); }} className="text-[10px] font-bold tracking-[.12em] text-slate-400 hover:text-[#f1f5f9]">
              RESET FILTERS
            </button>
          </div>

          {!catalogLoaded ? (
            <div className="mt-7 rounded-2xl border border-dashed border-[#1c2536] bg-[#0b101d]/60 py-20 text-center" data-aos="fade-up">
              <p className="text-lg font-black text-[#f1f5f9]">Loading live account listings…</p>
              <p className="mt-2 text-sm text-slate-400">Only database products are shown here.</p>
            </div>
          ) : error ? (
            <div className="mt-7 rounded-2xl border border-dashed border-[#1c2536] bg-[#0b101d]/60 py-20 text-center">
              <p className="text-lg font-black text-[#f1f5f9]">Account listings could not be loaded.</p>
              <p className="mt-2 text-sm text-slate-400">This is usually a temporary database connection issue.</p>
              <button onClick={() => void refresh()} className="btn-outline mt-6 inline-flex items-center gap-2">
                <FiRefreshCw /> RETRY
              </button>
            </div>
          ) : unavailable ? (
            <div className="mt-7 rounded-2xl border border-dashed border-[#1c2536] bg-[#0b101d]/60 py-20 text-center">
              <p className="text-lg font-black text-[#f1f5f9]">The account store is temporarily unavailable.</p>
              <p className="mt-2 text-sm text-slate-400">Please check back soon or contact the official support desk.</p>
              <Link href="/" className="btn-primary mt-6 inline-flex items-center gap-2"><FiArrowLeft /> BACK TO STORE</Link>
            </div>
          ) : shown.length ? (
            <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((item, index) => (
                <article
                  key={item.id}
                  data-aos={index % 2 === 0 ? "fade-up" : "zoom-in"}
                  data-aos-delay={Math.min(index * 70, 350)}
                  className="group premium-card gaming-card overflow-hidden rounded-2xl"
                >
                  <div className="relative aspect-[1.22] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                    {item.badge && (
                      <span className="absolute left-4 top-4 rounded-md bg-[#65a30d] px-2.5 py-1 text-[9px] font-bold tracking-[.14em] text-white">
                        {item.badge}
                      </span>
                    )}
                    <button
                      onClick={() => toggleWishlist(item.id)}
                      className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-lg backdrop-blur transition ${
                        wishlist.includes(item.id) ? "bg-[#65a30d] text-white" : "bg-[#0b101d]/90 text-[#65a30d]"
                      }`}
                      aria-label="Add to wishlist"
                    >
                      {wishlist.includes(item.id) ? <FaHeart /> : <FaRegHeart />}
                    </button>
                    <button
                      onClick={() => setSelected(item)}
                      className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0b101d]/90 px-3 py-2 text-[10px] font-bold text-[#f1f5f9] backdrop-blur"
                    >
                      <FiZoomIn /> QUICK VIEW
                    </button>
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between gap-4">
                      <h2 className="text-[15px] font-black leading-5 text-[#f1f5f9]">{item.title}</h2>
                      <PriceTag price={item.price} className="shrink-0" priceClass="text-base font-black text-[#65a30d]" />
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {item.features.slice(0, 3).map((x) => (
                        <span key={x} className="rounded bg-[#0f1626] px-2 py-1 text-[9px] font-bold tracking-wide text-slate-400">
                          {x}
                        </span>
                      ))}
                    </div>
                    <div className="mt-5 grid gap-2 sm:grid-cols-2">
                      <AddToCartButton
                        item={{
                          id: item.id,
                          title: item.title,
                          price: item.price,
                          image: item.image,
                          categorySlug: item.categorySlug,
                        }}
                        compact
                        label="ADD TO CART"
                        addedLabel="ADDED"
                      />
                      <button onClick={() => checkout(item)} className="btn-primary !py-3.5 text-[11px]">
                        PROCEED TO CHECKOUT
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-7 rounded-2xl border border-dashed border-[#1c2536] bg-[#0b101d]/60 py-20 text-center">
              <p className="text-lg font-black text-[#f1f5f9]">No listings match that search.</p>
              <p className="mt-2 text-sm text-slate-400">Try widening the price filter or searching another collection.</p>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4 backdrop-blur-sm"
            onMouseDown={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 10 }}
              onMouseDown={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-4xl overflow-auto rounded-2xl border border-[#1c2536] bg-[#0b101d] p-3 shadow-2xl"
            >
              <button
                onClick={() => setSelected(null)}
                className="absolute right-5 top-5 z-10 grid h-9 w-9 place-items-center rounded-full bg-[#0f1626] text-lg text-[#cbd5e1]"
              >
                <FiX />
              </button>
              <div className="grid md:grid-cols-2">
                <div className="relative min-h-[300px] overflow-hidden rounded-xl">
                  <img src={selected.image} alt={selected.title} className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b101d]/60 via-[#0b101d]/20 to-transparent" />
                  <div className="absolute bottom-5 left-5 rounded-xl bg-[#0b101d]/85 px-3 py-2 backdrop-blur"><PriceTag price={selected.price} align="start" priceClass="text-2xl font-black text-[#f1f5f9]" /></div>
                </div>
                <div className="p-6">
                  <p className="text-[10px] font-bold tracking-[.16em] text-[#65a30d]">ACCOUNT INVENTORY</p>
                  <h2 className="mt-3 text-2xl font-black leading-7 text-[#f1f5f9]">{selected.title}</h2>
                  <div className="mt-5 grid gap-2">
                    {selected.features.map((f) => (
                      <p key={f} className="flex items-start gap-2 text-xs leading-5 text-slate-400">
                        <FiCheck className="mt-0.5 shrink-0 text-[#0e9f6e]" />
                        {f}
                      </p>
                    ))}
                  </div>
                  <div className="mt-7 grid gap-3 sm:grid-cols-3">
                    <button onClick={copy} className="inline-flex items-center justify-center gap-2 rounded-xl btn-outline py-3 text-[10px]">
                      <FiCopy />
                      {copied ? "LINK COPIED" : "COPY LINK"}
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
                      label="ADD TO CART"
                      addedLabel="ADDED"
                      openDrawer
                    />
                    <button onClick={() => checkout(selected)} className="btn-primary py-3 text-[10px]">
                      CHECKOUT NOW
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

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { isVisible } from "@/lib/catalog";
import { PriceTag } from "@/components/price-tag";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { GridBackdrop, PageTitle, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useStoreCatalog } from "@/lib/use-store-catalog";
import { useStoreSettings } from "@/lib/use-store-settings";
import { addToCart } from "@/lib/fpixel";
import { navigateToCheckout } from "@/lib/checkout-auth";

import { ArrowLeft, ArrowRight, Clock, Layers, RefreshCw, ShieldCheck, Wallet, Zap, MessageCircle , Coins} from "lucide-react";
import { Features, type FeatureItem } from "@/components/sections/features";
import { UC_ART, UC_ART_SM } from "@/lib/brand";
import { formatINR } from "@/lib/store-data";

/**
 * UC purchase pillars — same Watermelon bento used on the landing page, but
 * scoped to what a UC buyer actually needs to know before paying.
 */
const UC_FEATURES: FeatureItem[] = [
  {
    title: "UID delivered, not guessed",
    body: "The player UID you enter at checkout is the one the team loads against. It is re-read on the order before any credit is issued.",
    icon: ShieldCheck,
  },
  {
    title: "Bonus tiers honoured",
    body: "Where a bundle carries a first-recharge or bonus label, that label is printed on the order and honoured exactly as listed.",
    icon: Wallet,
  },
  {
    title: "GB region only",
    body: "UC packs are for India-region BGMI accounts. Cross-region UIDs are refused before payment instead of after.",
    icon: Layers,
  },
  {
    title: "Proof attached to every order",
    body: "Credit screenshot and payment proof stay on the order record, so a dispute can be settled from your dashboard.",
    icon: Clock,
  },
];

export default function UcPage() {
  const router = useRouter();
  const { whatsapp, whatsappEnabled } = useStoreSettings();
  const { ucPackages, categories, loading, error, refresh } = useStoreCatalog();

  const packs = ucPackages.filter(isVisible);
  const category = categories.find((item) => item.slug === "uc") ?? null;
  const catalogLoaded = !loading;
  const unavailable = !error && categories.length > 0 && !category;

  const checkout = async (pack: (typeof packs)[number]) => {
    const title = `${pack.ucAmount.toLocaleString("en-IN")} UC Package`;
    addToCart({ id: pack.id, name: title, price: pack.price, category: "uc" });
    const target = `/checkout?product=${encodeURIComponent(title)}&amount=${pack.price}&uid=1&category=uc`;
    await navigateToCheckout(router, target);
  };

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main>
        <PageTitle
          eyebrow="BGMI UC PURCHASE"
          title={category?.name ?? "BGMI UC Purchase"}
          copy={category?.description || "Live UC packages are loaded directly from the admin database."}
        />

        <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 lg:px-10">
          {/* ── Status bar ─────────────────────────────────────── */}
          <div className="grid grid-cols-2 bg-black/[.04] backdrop-blur-xl lg:grid-cols-4">
            {[
              { icon: Zap, label: "Instant Route", value: "Admin verified" },
              { icon: ShieldCheck, label: "Handover", value: "Guided by team" },
              { icon: Zap, label: "Bundles Live", value: String(packs.length).padStart(2, "0") },
              { icon: MessageCircle, label: "Support", value: whatsappEnabled ? "WhatsApp" : "Order desk" },
            ].map(({ icon: Icon, label, value }, i) => (
              <div
                key={label}
                className={`flex items-start gap-2.5 px-3.5 py-3 ${
 i % 2 !== 0 ? "border-l border-black/[.09]" : ""
 } ${i > 1 ? "border-t border-black/[.09] lg:border-t-0" : ""} ${
 i === 2 ? "lg:border-l lg:border-black/[.09]" : ""
 }`}
              >
                <Icon className="mt-0.5 shrink-0 text-[12px] text-[var(--accent)]" />
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-[var(--text-faint)]">{label}</p>
                  <p className="mt-0.5 truncate font-mono text-[12px] font-medium text-[var(--text-soft)]">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Coin showcase ─────────────────────────────────── */}
          <div className="mt-4 grid items-center gap-6 rounded-[26px] bg-white/60 p-5 ring-1 ring-black/[.09] lg:grid-cols-[1.1fr_.9fr] lg:gap-10 lg:p-8">
            <div className="relative order-2 lg:order-1">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-6 bottom-2 h-24 rounded-[50%] blur-2xl"
                style={{ background: "radial-gradient(ellipse, var(--glow), transparent 70%)" }}
              />
              <img
                src={UC_ART}
                alt="Stacks of BGMI Unknown Cash coins"
                width={768}
                height={716}
                className="relative mx-auto w-full max-w-[380px] object-contain"
                loading="eager"
                decoding="async"
              />
            </div>

            <div className="order-1 lg:order-2">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.14em] text-[var(--accent)]">
                <Coins className="h-3.5 w-3.5" aria-hidden />
                Unknown Cash
              </p>
              <h2 className="mt-2 font-display text-[26px] leading-[1.1] tracking-[-.03em] text-[var(--text)] sm:text-[32px]">
                Credit lands on the UID you give at checkout.
              </h2>
              <p className="mt-3 max-w-[46ch] text-[13px] leading-6 text-[var(--text-muted)]">
                Pick a bundle, confirm your player UID, and the credit is applied by the team.
                Most orders land within minutes; the listing price already includes the bonus UC
                shown on each pack.
              </p>

              <dl className="mt-5 grid max-w-md grid-cols-2 gap-3">
                {[
                  ["Bundles live", String(packs.length)],
                  ["Starting at", packs.length ? formatINR(Math.min(...packs.map((p) => p.price))) : "—"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-black/[.04] px-3 py-2.5">
                    <dt className="text-[10.5px] uppercase tracking-[.1em] text-[var(--text-faint)]">{k}</dt>
                    <dd className="mt-1 font-mono text-[16px] font-semibold text-[var(--text)]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* ── Package grid ───────────────────────────────────── */}
          {!catalogLoaded ? (
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-black/[.045] p-5">
                  <div className="h-8 w-2/3 animate-pulse bg-black/[.05]" />
                  <div className="mt-4 h-2 w-1/3 animate-pulse bg-black/[.04]" />
                  <div className="mt-6 h-10 w-full animate-pulse bg-black/[.05]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="mt-8 border border-[var(--danger)]/30 bg-[var(--danger)]/[.04] p-6">
              <p className="text-[11px] font-semibold text-[var(--danger)]">Packages Offline</p>
              <p className="mt-2 text-[13px] leading-6 text-[var(--text-soft)]">
                UC packages could not be loaded. This is usually a temporary database connection issue.
              </p>
              <button onClick={() => void refresh()} className="btn-outline mt-4">
                <RefreshCw /> Retry
              </button>
            </div>
          ) : unavailable ? (
            <div className="mt-8 border border-dashed border-black/15 px-6 py-16 text-center">
              <p className="font-mono text-[12px] font-medium text-[var(--text-soft)]">
                UC Purchase temporarily unavailable
              </p>
              <p className="mt-2 text-[12px] text-[var(--text-faint)]">Please check back soon or contact the support desk.</p>
              <Link href="/" className="btn-primary mt-6">
                <ArrowLeft /> Back to Store
              </Link>
            </div>
          ) : packs.length === 0 ? (
            <div className="mt-8 border border-dashed border-black/15 px-6 py-16 text-center">
              <p className="font-mono text-[12px] font-medium text-[var(--text-soft)]">
                No UC packages live
              </p>
              <p className="mt-2 text-[12px] text-[var(--text-faint)]">
                Add active UC packages in admin to show them here.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {packs.map((pack, index) => (
                <motion.article
                  key={pack.id}
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.045, 0.3), ease: [0.2, 0.7, 0.3, 1] }}
                  className="premium-card gaming-card group relative flex flex-col overflow-hidden p-5"
                >
                  {/* gold hairline accent for UC */}
                  <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[var(--accent)] via-[var(--accent)]/40 to-transparent" />

                  <div className="flex items-start justify-between gap-3">
                    <span className="font-mono text-[11px] font-medium text-[var(--accent)]">
                      {pack.bonusLabel ?? "UC Bundle"}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-faint)]">
                      #{String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <span className="relative grid h-[58px] w-[58px] shrink-0 place-items-center overflow-hidden rounded-2xl bg-[var(--bg-2)]/70 ring-1 ring-black/[.07]">
                      <img
                        src={UC_ART_SM}
                        alt=""
                        aria-hidden
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full scale-[1.08] object-contain transition-transform duration-500 group-hover:scale-[1.16]"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-[clamp(1.5rem,2.8vw,2rem)] font-semibold leading-none tracking-[-.04em] text-[var(--text)]">
                        {pack.ucAmount.toLocaleString("en-IN")}
                        <span className="ml-1.5 font-mono text-[12px] font-medium text-[var(--accent)]">UC</span>
                      </p>
                      <p className="mt-1.5 font-mono text-[11px] text-[var(--text-faint)]">
                        Unknown Cash
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-black/[.09] pt-4">
                    <div>
                      <p className="font-mono text-[11px] text-[var(--text-faint)]">Price</p>
                      <PriceTag price={pack.price} align="start" priceClass="mt-0.5 font-mono text-[17px] font-bold text-[var(--text)]" />
                    </div>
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
                      <button onClick={() => checkout(pack)} className="btn-gold group !px-2.5">
                        Checkout
                        <ArrowRight className="text-[11px] transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}


          {/* ── Process steps ──────────────────────────────────── */}
          <div className="mt-12 bg-black/[.04] backdrop-blur-xl">
            <div className="border-b border-black/[.09] px-4 py-2.5">
              <div className="section-mark !text-[var(--text-muted)]">Purchase Flow</div>
            </div>
            <div className="grid divide-y divide-black/[.09] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                ["Select Package", "Choose the UC bundle that fits your target."],
                ["Enter Player UID", "Confirm the BGMI UID that receives the currency."],
                ["Complete Payment", "Pay, upload proof, and track approval in your dashboard."],
              ].map(([no, title, copy]) => (
                <div key={no} className="p-4">
                  <p className="font-display text-[24px] font-semibold leading-none tracking-[-.04em] text-[var(--accent)]/25">{no}</p>
                  <p className="mt-2 font-mono text-[11px] font-medium text-[var(--text)]">{title}</p>
                  <p className="mt-1.5 text-[12px] leading-5 text-[var(--text-muted)]">{copy}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Support strip ──────────────────────────────────── */}
          <div className="mt-4 flex flex-col items-start justify-between gap-4 bg-black/[.04] backdrop-blur-xl p-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-[11px] font-medium text-[var(--text)]">
                Need help choosing a quantity?
              </p>
              <p className="mt-1 text-[12px] text-[var(--text-muted)]">Speak to the official support desk before you pay.</p>
            </div>
            {whatsappEnabled && whatsapp ? (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-whatsapp shrink-0">
                <MessageCircle className="text-sm" /> WhatsApp Support
              </a>
            ) : (
              <Link href="/contact" className="btn-outline shrink-0">
                Contact Support
              </Link>
            )}
          </div>
        </section>

        {/* ── Trust bento (Watermelon features block) ─────────── */}
        <Features eyebrow="Before you pay" heading="UC buying, without the guesswork" items={UC_FEATURES} />
      </main>
      <SiteFooter />
    </>
  );
}

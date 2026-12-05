"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FaBolt, FaWhatsapp } from "react-icons/fa";
import { isVisible } from "@/lib/catalog";
import { PriceTag } from "@/components/price-tag";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { GridBackdrop, PageTitle, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useStoreCatalog } from "@/lib/use-store-catalog";
import { useStoreSettings } from "@/lib/use-store-settings";
import { addToCart } from "@/lib/fpixel";
import { navigateToCheckout } from "@/lib/checkout-auth";

import { ArrowLeft, ArrowRight, Clock, Layers, RefreshCw, ShieldCheck, Wallet, Zap } from "lucide-react";
import FeaturesBlock, { type Feature } from "@/components/landing/features";
import { PipelineVisual, StatusGridVisual, RadarVisual, HandoverVisual } from "@/components/landing/feature-visuals";

/**
 * UC purchase pillars — same Watermelon bento used on the landing page, but
 * scoped to what a UC buyer actually needs to know before paying.
 */
const UC_FEATURES: Feature[] = [
  {
    title: "UID delivered, not guessed",
    body: "The player UID you enter at checkout is the one the team loads against. It is re-read on the order before any credit is issued.",
    icon: ShieldCheck,
    span: "lg:col-span-3",
    visual: PipelineVisual,
  },
  {
    title: "Bonus tiers honoured",
    body: "Where a bundle carries a first-recharge or bonus label, that label is printed on the order and honoured exactly as listed.",
    icon: Wallet,
    span: "lg:col-span-2",
    visual: RadarVisual,
  },
  {
    title: "GB region only",
    body: "UC packs are for India-region BGMI accounts. Cross-region UIDs are refused before payment instead of after.",
    icon: Layers,
    span: "lg:col-span-2",
    visual: HandoverVisual,
  },
  {
    title: "Proof attached to every order",
    body: "Credit screenshot and payment proof stay on the order record, so a dispute can be settled from your dashboard.",
    icon: Clock,
    span: "lg:col-span-3",
    visual: StatusGridVisual,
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
          index="02"
          eyebrow="BGMI UC PURCHASE"
          title={category?.name ?? "BGMI UC Purchase"}
          copy={category?.description || "Live UC packages are loaded directly from the admin database."}
        />

        <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 lg:px-10">
          {/* ── Status bar ─────────────────────────────────────── */}
          <div className="grid grid-cols-2 border border-white/[.1] bg-[#0d0e13] lg:grid-cols-4">
            {[
              { icon: FaBolt, label: "Instant Route", value: "Admin verified" },
              { icon: ShieldCheck, label: "Handover", value: "Guided by team" },
              { icon: Zap, label: "Bundles Live", value: String(packs.length).padStart(2, "0") },
              { icon: FaWhatsapp, label: "Support", value: whatsappEnabled ? "WhatsApp" : "Order desk" },
            ].map(({ icon: Icon, label, value }, i) => (
              <div
                key={label}
                className={`flex items-start gap-2.5 px-3.5 py-3 ${
                  i % 2 !== 0 ? "border-l border-white/[.09]" : ""
                } ${i > 1 ? "border-t border-white/[.09] lg:border-t-0" : ""} ${
                  i === 2 ? "lg:border-l lg:border-white/[.09]" : ""
                }`}
              >
                <Icon className="mt-0.5 shrink-0 text-[12px] text-[#a3ff12]" />
                <div className="min-w-0">
                  <p className="font-mono text-[7.5px] uppercase tracking-[.18em] text-[#5f625d]">{label}</p>
                  <p className="mt-0.5 truncate font-mono text-[10px] font-bold uppercase tracking-[.06em] text-[#c3c4bf]">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Package grid ───────────────────────────────────── */}
          {!catalogLoaded ? (
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="border border-white/[.09] bg-[#0d0e13] p-5">
                  <div className="h-8 w-2/3 animate-pulse bg-white/[.05]" />
                  <div className="mt-4 h-2 w-1/3 animate-pulse bg-white/[.04]" />
                  <div className="mt-6 h-10 w-full animate-pulse bg-white/[.05]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="mt-8 border border-[#ff5b5b]/30 bg-[#ff5b5b]/[.04] p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#ff5b5b]">Packages Offline</p>
              <p className="mt-2 text-[13px] leading-6 text-[#c3c4bf]">
                UC packages could not be loaded. This is usually a temporary database connection issue.
              </p>
              <button onClick={() => void refresh()} className="btn-outline mt-4">
                <RefreshCw /> Retry
              </button>
            </div>
          ) : unavailable ? (
            <div className="mt-8 border border-dashed border-white/15 px-6 py-16 text-center">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#c3c4bf]">
                UC Purchase temporarily unavailable
              </p>
              <p className="mt-2 text-[12px] text-[#5f625d]">Please check back soon or contact the support desk.</p>
              <Link href="/" className="btn-primary mt-6">
                <ArrowLeft /> Back to Store
              </Link>
            </div>
          ) : packs.length === 0 ? (
            <div className="mt-8 border border-dashed border-white/15 px-6 py-16 text-center">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#c3c4bf]">
                No UC packages live
              </p>
              <p className="mt-2 text-[12px] text-[#5f625d]">
                Add active UC packages in admin to show them here.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {packs.map((pack, index) => (
                <motion.article
                  key={pack.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.045, 0.3), ease: [0.2, 0.7, 0.3, 1] }}
                  className="premium-card gaming-card group relative flex flex-col overflow-hidden p-5"
                >
                  {/* gold hairline accent for UC */}
                  <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#ffc93c] via-[#ffc93c]/40 to-transparent" />

                  <div className="flex items-start justify-between gap-3">
                    <span className="font-mono text-[8px] font-bold uppercase tracking-[.18em] text-[#ffc93c]">
                      {pack.bonusLabel ?? "UC Bundle"}
                    </span>
                    <span className="font-mono text-[8px] uppercase tracking-[.14em] text-[#5f625d]">
                      #{String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="mt-5">
                    <p className="font-display text-[clamp(1.75rem,3.4vw,2.4rem)] font-black leading-none tracking-[-.04em] text-[#f2f2ef]">
                      {pack.ucAmount.toLocaleString("en-IN")}
                      <span className="ml-1.5 font-mono text-[11px] font-bold tracking-[.12em] text-[#ffc93c]">UC</span>
                    </p>
                    <p className="mt-1.5 font-mono text-[8px] uppercase tracking-[.2em] text-[#5f625d]">
                      Unknown Cash
                    </p>
                  </div>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-white/[.09] pt-4">
                    <div>
                      <p className="font-mono text-[7.5px] uppercase tracking-[.2em] text-[#5f625d]">Price</p>
                      <PriceTag price={pack.price} align="start" priceClass="mt-0.5 font-mono text-[17px] font-bold text-[#f2f2ef]" />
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
                        <ArrowRight className="text-[10px] transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}

          {/* ── Trust bento (Watermelon features block) ─────────── */}
          <FeaturesBlock
            eyebrow="Before you pay"
            heading={
              <>
                UC that lands on <span className="text-primary">your</span> UID
              </>
            }
            items={UC_FEATURES}
          />

          {/* ── Process steps ──────────────────────────────────── */}
          <div className="mt-12 border border-white/[.1] bg-[#0d0e13]">
            <div className="border-b border-white/[.09] px-4 py-2.5">
              <div className="section-mark !text-[#8f918a]">Purchase Flow</div>
            </div>
            <div className="grid divide-y divide-white/[.09] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                ["01", "Select Package", "Choose the UC bundle that fits your target."],
                ["02", "Enter Player UID", "Confirm the BGMI UID that receives the currency."],
                ["03", "Complete Payment", "Pay, upload proof, and track approval in your dashboard."],
              ].map(([no, title, copy]) => (
                <div key={no} className="p-4">
                  <p className="font-display text-[24px] font-black leading-none tracking-[-.04em] text-[#a3ff12]/25">{no}</p>
                  <p className="mt-2 font-mono text-[9px] font-bold uppercase tracking-[.16em] text-[#f2f2ef]">{title}</p>
                  <p className="mt-1.5 text-[12px] leading-5 text-[#8f918a]">{copy}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Support strip ──────────────────────────────────── */}
          <div className="mt-4 flex flex-col items-start justify-between gap-4 border border-white/[.1] bg-[#0d0e13] p-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-[9px] font-bold uppercase tracking-[.16em] text-[#f2f2ef]">
                Need help choosing a quantity?
              </p>
              <p className="mt-1 text-[12px] text-[#8f918a]">Speak to the official support desk before you pay.</p>
            </div>
            {whatsappEnabled && whatsapp ? (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-whatsapp shrink-0">
                <FaWhatsapp className="text-sm" /> WhatsApp Support
              </a>
            ) : (
              <Link href="/contact" className="btn-outline shrink-0">
                Contact Support
              </Link>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

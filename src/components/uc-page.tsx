"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaBolt, FaWhatsapp } from "react-icons/fa";
import { FiArrowLeft, FiArrowRight, FiRefreshCw, FiShield } from "react-icons/fi";
import { isVisible } from "@/lib/catalog";
import { PriceTag } from "@/components/price-tag";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { GridBackdrop, PageTitle, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useStoreCatalog } from "@/lib/use-store-catalog";
import { useStoreSettings } from "@/lib/use-store-settings";
import { addToCart } from "@/lib/fpixel";
import { navigateToCheckout } from "@/lib/checkout-auth";

export default function UcPage() {
  const router = useRouter();
  const { whatsapp, whatsappEnabled } = useStoreSettings();
  const { ucPackages, categories, loading, error, refresh } = useStoreCatalog();

  const packs = ucPackages.filter(isVisible);
  const category = categories.find((item) => item.slug === "uc") ?? null;
  const catalogLoaded = !loading;
  const unavailable = !error && categories.length > 0 && !category;

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main>
        <PageTitle
          eyebrow="BGMI UC PURCHASE"
          title={category?.name ?? "BGMI UC Purchase"}
          copy={category?.description || "Live UC packages are loaded from your admin database."}
        />
        <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
          <div className="relative mb-8 overflow-hidden rounded-2xl border border-[#1c2536] bg-[#0b101d] shadow-sm">
            {category?.image ? (
              <img src={category.image} alt={category.name} className="absolute inset-0 h-full w-full object-cover opacity-10" />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-[#0c2230] via-[#0b101d] to-[#0f1626]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#eef4fb] via-[#0b101d] to-transparent" />
            <div className="relative flex flex-col justify-between gap-6 p-7 sm:flex-row sm:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-[#16240f] px-3 py-1.5 text-[9px] font-bold tracking-[.14em] text-[#65a30d]"><FaBolt /> INSTANT SUPPORT ROUTE</div>
                <h2 className="mt-4 text-2xl font-black tracking-[-.04em] text-[#f1f5f9]">{category?.name ?? "UC"} packages.</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">{category?.description ?? "Only live database packages are shown."}</p>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-[#1c2536] bg-[#0b101d] px-4 py-3 text-xs font-bold text-[#cbd5e1]"><FiShield className="text-lg text-[#65a30d]" /> Verified support path</div>
            </div>
          </div>

          {!catalogLoaded ? (
            <div className="rounded-2xl border border-dashed border-[#2a3648] bg-[#0b101d]/60 py-20 text-center" data-aos="fade-up">
              <p className="text-lg font-black text-[#f1f5f9]">Loading live UC packages…</p>
              <p className="mt-2 text-sm text-slate-400">Only database packages are shown here.</p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-dashed border-[#2a3648] bg-[#0b101d]/60 py-20 text-center">
              <p className="text-lg font-black text-[#f1f5f9]">UC packages could not be loaded.</p>
              <p className="mt-2 text-sm text-slate-400">This is usually a temporary database connection issue.</p>
              <button onClick={() => void refresh()} className="btn-outline mt-6 inline-flex items-center gap-2">
                <FiRefreshCw /> RETRY
              </button>
            </div>
          ) : unavailable ? (
            <div className="rounded-2xl border border-dashed border-[#2a3648] bg-[#0b101d]/60 py-20 text-center">
              <p className="text-lg font-black text-[#f1f5f9]">UC Purchase is temporarily unavailable.</p>
              <p className="mt-2 text-sm text-slate-400">Please check back soon or contact the official support desk.</p>
              <Link href="/" className="btn-primary mt-6 inline-flex items-center gap-2"><FiArrowLeft /> BACK TO STORE</Link>
            </div>
          ) : packs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#2a3648] bg-[#0b101d]/60 py-20 text-center" data-aos="fade-up">
              <p className="text-lg font-black text-[#f1f5f9]">No UC packages are live right now.</p>
              <p className="mt-2 text-sm text-slate-400">Add active UC packages in admin to show them here.</p>
            </div>
          ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {packs.map((pack, index) => (
              <article
                key={pack.id}
                data-aos={index % 2 === 0 ? "fade-up" : "zoom-in"}
                data-aos-delay={Math.min(index * 70, 350)}
                className="premium-card gaming-card group p-6"
              >
                <div className="flex items-start justify-between">
                  <span className="rounded bg-[#16240f] px-2 py-1 text-[9px] font-bold tracking-[.12em] text-[#65a30d]">{pack.bonusLabel ?? "UC BUNDLE"}</span>
                  <FaBolt className="text-2xl text-[#f4b400]" />
                </div>
                <div className="mt-6">
                  <p className="text-4xl font-black tracking-[-.06em] text-[#f1f5f9]">{pack.ucAmount.toLocaleString("en-IN")} <span className="text-lg text-[#65a30d]">UC</span></p>
                  <p className="mt-1 text-xs font-bold text-slate-400">UNKNOWN CASH</p>
                </div>
                <div className="relative mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#1c2536] pt-5">
                  <PriceTag price={pack.price} align="start" priceClass="text-xl font-black text-[#f1f5f9]" />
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
                    <button
                      onClick={async () => {
                        addToCart({ id: pack.id, name: `${pack.ucAmount.toLocaleString("en-IN")} UC Package`, price: pack.price, category: "uc" });
                        const target = `/checkout?product=${encodeURIComponent(`${pack.ucAmount.toLocaleString("en-IN")} UC Package`)}&amount=${pack.price}&uid=1&category=uc`;
                        await navigateToCheckout(router, target);
                      }}
                      className="btn-primary group !py-2 !px-3.5 !text-[10px]"
                    >
                      CHECKOUT <FiArrowRight className="transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          )}

          <div className="mt-14 grid gap-4 rounded-2xl border border-[#1c2536] bg-[#0b101d] p-6 md:grid-cols-3 shadow-sm">
            {[["01", "SELECT PACKAGE"], ["02", "TAP CHECKOUT"], ["03", "COMPLETE PAYMENT"]].map(([no, text]) => (
              <div className="flex items-center gap-3" key={no}>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#16240f] text-xs font-bold text-[#65a30d]">{no}</span>
                <span className="text-[10px] font-bold tracking-[.12em] text-slate-400">{text}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-xl border border-[#1c2536] bg-[#0b101d] p-5 text-center sm:flex-row sm:text-left shadow-sm">
            <p className="text-sm text-slate-400">Need help choosing a UC quantity? Speak to the official support desk.</p>
            {whatsappEnabled && whatsapp ? (
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-outline !py-2.5 !px-4 text-xs"><FaWhatsapp className="text-sm" /> WHATSAPP SUPPORT</a>
            ) : (
              <Link href="/contact" className="btn-outline !py-2.5 !px-4 text-xs">CONTACT SUPPORT</Link>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

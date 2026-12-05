"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import { isVisible } from "@/lib/catalog";
import { PriceTag } from "@/components/price-tag";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { GridBackdrop, PageTitle, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useStoreCatalog } from "@/lib/use-store-catalog";
import { useStoreSettings } from "@/lib/use-store-settings";
import { addToCart } from "@/lib/fpixel";
import { navigateToCheckout } from "@/lib/checkout-auth";

import { ArrowLeft, ArrowRight, Check, RefreshCw } from "lucide-react";

type Props = {
  category: string;
  eyebrow: string;
  title: string;
  copy: string;
};

export default function SpecialCategoryPage({ category, eyebrow, title, copy }: Props) {
  const router = useRouter();
  const { whatsapp, whatsappEnabled } = useStoreSettings();
  const { categories, products, loading, error, refresh } = useStoreCatalog();

  const categoryRow = categories.find((row) => row.slug === category);
  const catalogLoaded = !loading;
  // A disabled category is intentionally not returned by `/api/store`; treat
  // that as unavailable. If the API itself failed, show a retry instead of
  // pretending the category was deleted.
  const unavailable = !error && categories.length > 0 && !categoryRow;
  const items = products.filter((product) => product.categorySlug === category && isVisible(product));

  const requiresUid = category === "super-cars" || category === "x-suits";
  const buy = async (name: string, price: number, id?: string) => {
    addToCart({ id: id ?? name, name, price, category });
    const target = `/checkout?product=${encodeURIComponent(name)}&amount=${price}${requiresUid ? "&uid=1" : ""}&category=${encodeURIComponent(category)}`;
    await navigateToCheckout(router, target);
  };

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main>
        <div className="mx-auto max-w-[1400px] px-5 pt-10 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[.12em] text-slate-400 hover:text-[#f2f2ef]"
          >
            <ArrowLeft /> BACK TO STORE
          </Link>
        </div>
        <PageTitle
          index="06"
          eyebrow={eyebrow}
          title={categoryRow?.name ? `${categoryRow.name} packages.` : title}
          copy={categoryRow?.description || copy}
        />

        <section className="mx-auto max-w-[1400px] px-5 pb-20 lg:px-8">
          {!catalogLoaded ? (
            <div className="rounded-[2px] border border-dashed border-white/[.12] bg-[#161719]/60 py-20 text-center" data-aos="fade-up">
              <p className="text-lg font-semibold text-[#f2f2ef]">Loading live products…</p>
              <p className="mt-2 text-sm text-slate-400">Only database products are shown here.</p>
            </div>
          ) : error ? (
            <div className="rounded-[2px] border border-dashed border-white/[.12] bg-[#161719]/60 py-20 text-center">
              <p className="text-lg font-semibold text-[#f2f2ef]">Live products could not be loaded.</p>
              <p className="mt-2 text-sm text-slate-400">This is usually a temporary database connection issue.</p>
              <button onClick={() => void refresh()} className="btn-outline mt-6 inline-flex items-center gap-2">
                <RefreshCw /> RETRY
              </button>
            </div>
          ) : unavailable ? (
            <div className="rounded-[2px] border border-dashed border-white/[.12] bg-[#161719]/60 py-20 text-center">
              <p className="text-lg font-semibold text-[#f2f2ef]">This category is temporarily unavailable.</p>
              <p className="mt-2 text-sm text-slate-400">Please check back soon or contact the official support desk.</p>
              <Link href="/" className="btn-primary mt-6 inline-flex items-center gap-2"><ArrowLeft /> BACK TO STORE</Link>
            </div>
          ) : items.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-[1100px] mx-auto">
              {items.map((item, index) => (
                <article
                  key={item.id}
                  data-aos={index % 2 === 0 ? "fade-up" : "zoom-in"}
                  data-aos-delay={Math.min(index * 80, 360)}
                  className="premium-card gaming-card group overflow-hidden rounded-[2px] border border-white/[.1] bg-[#161719]"
                >
                  <div className="relative aspect-[1.25] overflow-hidden bg-[#1c1c1e]">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                    {item.badge && (
                      <span className="absolute left-4 top-4 rounded-[2px] bg-[#a3ff12] px-2.5 py-1 text-[10px] font-bold tracking-[.14em] text-white">
                        {item.badge}
                      </span>
                    )}
                    <span className="absolute bottom-4 right-4 rounded-[2px] bg-[#161719]/92 px-3 py-1.5 shadow-sm backdrop-blur">
                      <PriceTag price={item.price} priceClass="text-sm font-semibold text-[#f2f2ef]" />
                    </span>
                  </div>
                  <div className="p-5">
                    <h2 className="text-lg font-semibold tracking-[.02em] text-[#f2f2ef]">{item.title}</h2>
                    <div className="mt-4 space-y-2">
                      {item.features.map((feature) => (
                        <div
                          key={feature}
                          className="flex items-center gap-2 text-[11px] font-semibold tracking-wide text-[#cbd5e1]"
                        >
                          <Check className="shrink-0 text-[#3ddc97]" />
                          {feature}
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
                          categorySlug: category,
                        }}
                        compact
                        label="ADD TO CART"
                        addedLabel="ADDED"
                      />
                      <button
                        onClick={() => buy(item.title, item.price, item.id)}
                        className="btn-primary group !py-3.5 text-xs tracking-[.1em]"
                      >
                        CHECKOUT <ArrowRight className="text-base transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-[2px] border border-dashed border-white/[.12] bg-[#161719]/60 py-20 text-center">
              <p className="text-lg font-semibold text-[#f2f2ef]">No packages available right now.</p>
              <p className="mt-2 text-sm text-slate-400">Please check back soon or contact support.</p>
            </div>
          )}

          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-[2px] border border-white/[.1] bg-[#1c1c1e] p-5 text-center sm:flex-row sm:text-left">
            <p className="text-sm text-slate-400">
              Need help choosing a package? Talk to our official support desk.
            </p>
            {whatsappEnabled && whatsapp ? (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline !px-4 !py-2.5 text-[11px] tracking-[.1em]"
              >
                <FaWhatsapp className="text-sm" /> WHATSAPP SUPPORT
              </a>
            ) : (
              <Link href="/contact" className="btn-outline !px-4 !py-2.5 text-[11px] tracking-[.1em]">
                CONTACT SUPPORT
              </Link>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

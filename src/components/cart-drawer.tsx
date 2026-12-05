"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useCart } from "@/components/cart-provider";
import { formatINR } from "@/lib/store-data";
import { navigateToCheckout } from "@/lib/checkout-auth";

import { ArrowRight, Lock, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";

/**
 * Slide-over cart drawer.
 *
 * Mounted once in the root layout so it can be opened from anywhere (navbar
 * icon, "add to cart" flash, etc.). Quantities, removal and the running total
 * are all live — the same numbers the checkout page receives.
 */
export function CartDrawer() {
  const { items, count, subtotal, savings, isOpen, isReady, closeCart, increment, decrement, removeItem, clear, buildCheckoutUrl, requiresUid } =
    useCart();
  const router = useRouter();

  /* Escape closes the drawer. */
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeCart, isOpen]);

  /* Lock background scrolling while the drawer is open. */
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  const checkout = async () => {
    const url = buildCheckoutUrl();
    closeCart();
    await navigateToCheckout(router, url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        /* The direct AnimatePresence child is a motion element so the exit
           animation is guaranteed to run before the subtree unmounts. */
        <motion.div
          key="cart-drawer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70]"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
        >
          <div onClick={closeCart} className="absolute inset-0 bg-black/45 backdrop-blur-sm" />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-white/[.1] bg-[#161719] shadow-2xl"
          >
            {/* Header */}
            <header className="flex items-center justify-between gap-3 border-b border-white/[.1] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-[2px] bg-[#a3ff12]/[.08] text-lg text-[#a3ff12]">
                  <ShoppingBag />
                </span>
                <div>
                  <p className="text-[11px] font-bold tracking-[.18em] text-[#a3ff12]">YOUR CART</p>
                  <p className="text-sm font-semibold tracking-[-.02em] text-[#f2f2ef]">
                    {count === 0 ? "No items yet" : `${count} item${count === 1 ? "" : "s"}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="grid h-9 w-9 place-items-center rounded-[2px] border border-white/[.1] text-lg text-[#cbd5e1] transition hover:border-[#a3ff12]/40 hover:text-[#a3ff12]"
              >
                <X />
              </button>
            </header>

            {/* Items */}
            <div className="grow overflow-y-auto px-5 py-4">
              {!isReady ? (
                <p className="py-16 text-center text-xs font-bold tracking-[.14em] text-slate-500">LOADING CART…</p>
              ) : items.length === 0 ? (
                <div className="grid place-items-center gap-3 py-16 text-center">
                  <span className="grid h-16 w-16 place-items-center rounded-[2px] border border-white/[.1] bg-white/[.04] text-2xl text-[#a3ff12]">
                    <ShoppingBag />
                  </span>
                  <p className="text-base font-semibold text-[#f2f2ef]">Your cart is empty</p>
                  <p className="max-w-[16rem] text-xs leading-5 text-slate-400">
                    Browse the live catalog and tap <span className="font-bold">ADD TO CART</span> on any listing.
                  </p>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <button type="button" onClick={closeCart} className="btn-primary !py-3 !px-5 text-[11px]">
                      CONTINUE SHOPPING
                    </button>
                    <Link href="/accounts" onClick={closeCart} className="btn-outline !py-3 !px-5 text-[11px]">
                      BROWSE ACCOUNTS
                    </Link>
                  </div>
                </div>
              ) : (
                <ul className="grid gap-3">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="fade-in flex gap-3 rounded-[2px] border border-white/[.1] bg-[#161719] p-3 shadow-sm"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[2px] border border-[#161719] bg-[#1c1c1e]">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.image} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <span className="grid h-full w-full place-items-center text-slate-500">
                            <ShoppingBag />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 grow">
                        <div className="flex items-start justify-between gap-2">
                          <p className="line-clamp-2 text-[12px] font-bold leading-4 text-[#f2f2ef]">{item.title}</p>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.title}`}
                            className="shrink-0 rounded-[2px] p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-[#f87171]"
                          >
                            <Trash2 />
                          </button>
                        </div>

                        {item.categorySlug ? (
                          <p className="mt-1 text-[10px] font-bold tracking-[.14em] text-[#a3ff12]">
                            {item.categorySlug.replace(/-/g, " ").toUpperCase()}
                          </p>
                        ) : null}

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => decrement(item.id)}
                              aria-label="Decrease quantity"
                              className="grid h-7 w-7 place-items-center rounded-[2px] border border-white/[.1] text-sm text-[#cbd5e1] transition hover:border-[#a3ff12]/40 hover:text-[#a3ff12]"
                            >
                              <Minus />
                            </button>
                            <span className="min-w-[2rem] text-center text-xs font-semibold text-[#f2f2ef]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => increment(item.id)}
                              aria-label="Increase quantity"
                              className="grid h-7 w-7 place-items-center rounded-[2px] border border-white/[.1] text-sm text-[#cbd5e1] transition hover:border-[#a3ff12]/40 hover:text-[#a3ff12]"
                            >
                              <Plus />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-[#f2f2ef]">{formatINR(item.price * item.quantity)}</p>
                            {item.quantity > 1 ? (
                              <p className="text-[11px] font-semibold text-slate-500">{formatINR(item.price)} each</p>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer / totals */}
            {isReady && items.length > 0 ? (
              <footer className="border-t border-white/[.1] bg-[#1c1c1e] px-5 py-4">
                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Subtotal ({count} item{count === 1 ? "" : "s"})</span>
                    <strong className="text-sm text-[#f2f2ef]">{formatINR(subtotal)}</strong>
                  </div>
                  {savings > 0 ? (
                    <div className="flex items-center justify-between text-xs text-[#3ddc97]">
                      <span>You save</span>
                      <strong className="text-sm">{formatINR(savings)}</strong>
                    </div>
                  ) : null}
                  <div className="mt-1 flex items-center justify-between border-t border-white/[.1] pt-2.5">
                    <span className="text-xs font-bold tracking-[.1em] text-[#cbd5e1]">TOTAL PAYABLE</span>
                    <strong className="text-xl font-semibold tracking-[-.03em] text-[#f2f2ef]">{formatINR(subtotal)}</strong>
                  </div>
                </div>

                {requiresUid ? (
                  <p className="mt-3 rounded-[2px] border border-white/[.1] bg-[#1c1c1e] px-3 py-2 text-[11px] font-bold leading-4 tracking-wide text-[#a3ff12]">
                    A BGMI PLAYER UID IS REQUIRED FOR ONE OR MORE ITEMS — YOU’LL ADD IT AT CHECKOUT.
                  </p>
                ) : null}

                <button type="button" onClick={checkout} className="btn-primary mt-4 w-full !py-4 text-xs">
                  PROCEED TO CHECKOUT <ArrowRight className="text-base" />
                </button>
                <div className="mt-2.5 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={closeCart}
                    className="text-[11px] font-bold tracking-[.12em] text-slate-400 transition hover:text-[#f2f2ef]"
                  >
                    CONTINUE SHOPPING
                  </button>
                  <button
                    type="button"
                    onClick={clear}
                    className="text-[11px] font-bold tracking-[.12em] text-[#f87171] transition hover:text-[#8f2020]"
                  >
                    CLEAR CART
                  </button>
                </div>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium tracking-wide text-slate-500">
                  <Lock /> Coupons can still be applied on the checkout page.
                </p>
              </footer>
            ) : null}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

import { useCart } from "@/components/cart-provider";
import { formatINR } from "@/lib/store-data";
import { navigateToCheckout } from "@/lib/checkout-auth";
import { useDialog } from "@/lib/use-dialog";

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

  /* Dialog contract: Escape, scroll-lock, focus trap, focus restore. */
  const { panelRef, panelProps } = useDialog<HTMLElement>({
    open: isOpen,
    onClose: closeCart,
  });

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
        >
          <div onClick={closeCart} className="absolute inset-0 bg-black/45 backdrop-blur-sm" />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            ref={panelRef}
            {...panelProps}
            aria-label="Shopping cart"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-black/[.1] bg-black/[.045] shadow-2xl outline-none"
          >
            {/* Header */}
            <header className="flex items-center justify-between gap-3 border-b border-black/[.1] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-2xl bg-[var(--accent)]/[.08] text-lg text-[var(--accent)]">
                  <ShoppingBag />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-[var(--accent)]">Your cart</p>
                  <p className="text-sm font-semibold tracking-[-.02em] text-[var(--text)]">
                    {count === 0 ? "No items yet" : `${count} item${count === 1 ? "" : "s"}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="grid h-9 w-9 place-items-center rounded-2xl border border-black/[.08] text-lg text-[var(--text-soft)] transition hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
              >
                <X />
              </button>
            </header>

            {/* Items */}
            <div className="grow overflow-y-auto px-5 py-4">
              {!isReady ? (
                <p className="py-16 text-center text-xs font-bold text-[var(--text-faint)]">LOADING CART…</p>
              ) : items.length === 0 ? (
                <div className="grid place-items-center gap-3 py-16 text-center">
                  <span className="grid h-16 w-16 place-items-center rounded-2xl bg-black/[.04] text-2xl text-[var(--accent)]">
                    <ShoppingBag />
                  </span>
                  <p className="text-base font-semibold text-[var(--text)]">Your cart is empty</p>
                  <p className="max-w-[16rem] text-xs leading-5 text-[var(--text-muted)]">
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
                      className="fade-in flex gap-3 rounded-2xl bg-black/[.04] backdrop-blur-xl p-3"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-[var(--bg)] bg-black/[.045]">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.image} alt="" className="h-full w-full object-contain p-0.5" />
                        ) : (
                          <span className="grid h-full w-full place-items-center text-[var(--text-faint)]">
                            <ShoppingBag />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 grow">
                        <div className="flex items-start justify-between gap-2">
                          <p className="line-clamp-2 text-[12px] font-bold leading-4 text-[var(--text)]">{item.title}</p>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.title}`}
                            className="shrink-0 rounded-2xl p-1.5 text-[var(--text-faint)] transition hover:bg-red-500/10 hover:text-[var(--danger)]"
                          >
                            <Trash2 />
                          </button>
                        </div>

                        {item.categorySlug ? (
                          <p className="mt-1 text-[11px] font-bold text-[var(--accent)]">
                            {item.categorySlug.replace(/-/g, " ").toUpperCase()}
                          </p>
                        ) : null}

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => decrement(item.id)}
                              aria-label="Decrease quantity"
                              className="grid h-7 w-7 place-items-center rounded-2xl border border-black/[.08] text-sm text-[var(--text-soft)] transition hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
                            >
                              <Minus />
                            </button>
                            <span className="min-w-[2rem] text-center text-xs font-semibold text-[var(--text)]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => increment(item.id)}
                              aria-label="Increase quantity"
                              className="grid h-7 w-7 place-items-center rounded-2xl border border-black/[.08] text-sm text-[var(--text-soft)] transition hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
                            >
                              <Plus />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-[var(--text)]">{formatINR(item.price * item.quantity)}</p>
                            {item.quantity > 1 ? (
                              <p className="text-[11px] font-semibold text-[var(--text-faint)]">{formatINR(item.price)} each</p>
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
              <footer className="border-t border-black/[.1] bg-black/[.045] px-5 py-4">
                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>Subtotal ({count} item{count === 1 ? "" : "s"})</span>
                    <strong className="text-sm text-[var(--text)]">{formatINR(subtotal)}</strong>
                  </div>
                  {savings > 0 ? (
                    <div className="flex items-center justify-between text-xs text-[var(--accent)]">
                      <span>You save</span>
                      <strong className="text-sm">{formatINR(savings)}</strong>
                    </div>
                  ) : null}
                  <div className="mt-1 flex items-center justify-between border-t border-black/[.1] pt-2.5">
                    <span className="text-xs font-bold text-[var(--text-soft)]">TOTAL PAYABLE</span>
                    <strong className="text-xl font-semibold tracking-[-.03em] text-[var(--text)]">{formatINR(subtotal)}</strong>
                  </div>
                </div>

                {requiresUid ? (
                  <p className="mt-3 rounded-2xl bg-black/[.04] backdrop-blur-xl px-3 py-2 text-[11px] font-bold leading-4 tracking-[0.005em] text-[var(--accent)]">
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
                    className="text-[11px] font-bold text-[var(--text-muted)] transition hover:text-[var(--text)]"
                  >
                    CONTINUE SHOPPING
                  </button>
                  <button
                    type="button"
                    onClick={clear}
                    className="text-[11px] font-bold text-[var(--danger)] transition hover:text-[var(--text-soft)]"
                  >
                    CLEAR CART
                  </button>
                </div>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium tracking-[0.005em] text-[var(--text-faint)]">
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

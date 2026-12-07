"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/components/cart-provider";

import { ShoppingCart } from "lucide-react";

/**
 * Navbar cart control — live badge with the number of units in the cart.
 *
 * Mounted in the header (desktop + mobile) from `src/components/site-chrome.tsx`.
 * The badge only renders after hydration (`isReady`) so the server-rendered
 * HTML always matches the first client render.
 */
export function CartButton({ className = "" }: { className?: string }) {
  const { count, isReady, isOpen, toggleCart, lastAddedId } = useCart();
  const badge = isReady ? count : 0;
  const label = badge === 0 ? "Open cart" : `Open cart, ${badge} item${badge === 1 ? "" : "s"}`;

  return (
    <button
      type="button"
      onClick={toggleCart}
      aria-label={label}
      aria-expanded={isOpen}
      className={`relative grid h-9 w-9 place-items-center rounded-2xl border border-black/[.08] bg-black/[.04] backdrop-blur-xl text-[var(--text-soft)] transition hover:border-[var(--accent)]/40 hover:text-[var(--accent)] ${className}`}
    >
      {/* Small nudge when something is added — pure CSS, no layout shift. */}
      <motion.span
        animate={lastAddedId ? { scale: [1, 1.22, 1] } : { scale: 1 }}
        transition={{ duration: 0.42 }}
        className="grid place-items-center text-base"
      >
        <ShoppingCart />
      </motion.span>

      <AnimatePresence>
        {badge > 0 && (
          <motion.span
            key="cart-badge"
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: "spring", stiffness: 480, damping: 22 }}
            className="absolute -right-1.5 -top-1.5 grid h-[17px] min-w-[17px] place-items-center rounded-2xl bg-[var(--danger)] px-1 text-[11px] font-semibold text-[#FFFFFF] shadow-sm"
          >
            {badge > 99 ? "99+" : badge}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

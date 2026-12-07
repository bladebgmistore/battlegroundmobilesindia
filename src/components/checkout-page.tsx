"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { DISCOUNT_PERCENT, formatINR, mrpOf, savingsOf } from "@/lib/store-data";
import { canonicalCategorySlug } from "@/lib/catalog";
import { GridBackdrop, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useStoreCatalog } from "@/lib/use-store-catalog";
import { useStoreSettings } from "@/lib/use-store-settings";
import { useCart } from "@/components/cart-provider";
import { initiateCheckout, viewContent } from "@/lib/fpixel";

import { ArrowLeft, CircleCheck, CreditCard, Gift, Loader, Lock, ShieldCheck, ShoppingBag, TriangleAlert, User, MessageCircle } from "lucide-react";

type CheckoutForm = { name: string; whatsapp: string; playerUid: string };
type CouponResult = { code: string; discountAmount: number; finalAmount: number; valid: boolean };
type UidStatus = "idle" | "checking" | "verified" | "soft-pass" | "error";

export default function CheckoutPage() {
  const params = useSearchParams();
  const router = useRouter();
  const product = params.get("product") ?? "Selected product";
  const baseAmount = Number(params.get("amount") ?? 0);
  const categorySlug = params.get("category") ?? "";
  const [busy, setBusy] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [couponResult, setCouponResult] = useState<CouponResult | null>(null);
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<CheckoutForm>();
  const [authedUser, setAuthedUser] = useState<{ name: string; whatsapp: string | null; email: string | null } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  // Becomes true if the server rejects the order with 401 (session expired
  // mid-checkout) — flips the page back to the sign-in gate.
  const [authRequired, setAuthRequired] = useState(false);
  // If the product's category was disabled in admin, block checkout entirely
  // so no Checkout button can route to a usable form. The check is derived
  // from the shared catalog snapshot and only blocks when we actually have a
  // category list — a failed `/api/store` request must not lock checkout.
  const { categories, loading: catalogLoading } = useStoreCatalog();
  const categoryBlocked =
    Boolean(categorySlug) &&
    !catalogLoading &&
    categories.length > 0 &&
    !categories.some((category) => canonicalCategorySlug(category.slug) === canonicalCategorySlug(categorySlug));

  // Cart checkout (`?cart=1`, produced by the slide-over drawer): the same page
  // and the same order API, but the line items are listed from the cart and the
  // cart is emptied once the order has been registered.
  const cartCheckout = params.get("cart") === "1";
  const { items: cartItems, isReady: cartReady, clear: clearCart } = useCart();

  // Prefill name/WhatsApp if the customer is signed in (order is linked to the
  // account server-side via the session cookie).
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (data?.authenticated && data.user) {
          const u = data.user as { name: string; whatsapp: string | null; email: string | null };
          setAuthedUser(u);
          if (u.name) setValue("name", u.name);
          if (u.whatsapp) setValue("whatsapp", u.whatsapp);
        }
      } catch {
        // ignore
      } finally {
        setAuthChecked(true);
      }
    })();
  }, [setValue]);
  const { whatsappWithText, whatsappNumber, checkoutMode, whatsappEnabled } = useStoreSettings();

  const payableAmount = couponResult?.finalAmount ?? baseAmount;
  const discountAmount = couponResult?.discountAmount ?? 0;

  // Meta Pixel: the checkout screen is the product detail view for this store.
  useEffect(() => {
    if (!(baseAmount > 0)) return;
    viewContent({ id: product, name: product, price: baseAmount, category: categorySlug || undefined });
  }, [product, baseAmount, categorySlug]);

  // UID verification is enabled ONLY for UC, SUPER-CARS and X-SUIT categories.
  // Those category pages append uid=1 to the Checkout URL; account deals never do.
  const needsUid = params.get("uid") === "1";

  // ── BGMI UID auto-verification state ─────────────────────────────
  const [uidStatus, setUidStatus] = useState<UidStatus>("idle");
  const [playerName, setPlayerName] = useState("");
  const [uidMessage, setUidMessage] = useState("");
  const uidValue = watch("playerUid") ?? "";
  const verifyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastVerifiedUid = useRef("");

  const verifyUid = async (uid: string) => {
    if (!/^\d{8,12}$/.test(uid)) {
      setUidStatus("error");
      setPlayerName("");
      setUidMessage("Enter a valid BGMI UID (8-12 digits).");
      return;
    }
    if (uid === lastVerifiedUid.current && (uidStatus === "verified" || uidStatus === "soft-pass")) return;
    setUidStatus("checking");
    setPlayerName("");
    setUidMessage("");
    try {
      const response = await fetch(`/api/bgmi/verify-uid?uid=${encodeURIComponent(uid)}`, { cache: "no-store" });
      const data = await response.json().catch(() => null);
      if (data?.verified && data.playerName) {
        lastVerifiedUid.current = uid;
        setUidStatus("verified");
        setPlayerName(String(data.playerName));
        setUidMessage("");
      } else if (response.ok && data && !data.verified && /busy|continue/i.test(String(data.error ?? ""))) {
        // Lookup service unreachable — UID format valid, allow checkout.
        lastVerifiedUid.current = uid;
        setUidStatus("soft-pass");
        setUidMessage(String(data.error));
      } else {
        setUidStatus("error");
        setUidMessage(String(data?.error ?? "Could not verify this UID. Please re-check it."));
      }
    } catch {
      lastVerifiedUid.current = uid;
      setUidStatus("soft-pass");
      setUidMessage("Verification service unreachable — your UID format looks valid, you can continue.");
    }
  };

  // Debounced auto-fetch: verify automatically once a complete UID is typed.
  useEffect(() => {
    if (!needsUid) return;
    const uid = uidValue.trim();
    if (verifyTimer.current) clearTimeout(verifyTimer.current);
    if (!uid) {
      setUidStatus("idle");
      setPlayerName("");
      setUidMessage("");
      return;
    }
    if (!/^\d{8,12}$/.test(uid)) {
      setUidStatus("idle");
      setPlayerName("");
      return;
    }
    verifyTimer.current = setTimeout(() => void verifyUid(uid), 600);
    return () => {
      if (verifyTimer.current) clearTimeout(verifyTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uidValue, needsUid]);

  const applyCoupon = async () => {

    if (!coupon.trim() || !baseAmount) return;
    setCouponBusy(true);
    setCouponError("");
    try {
      const response = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: coupon, amount: baseAmount }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.valid) {
        setCouponResult(null);
        setCouponError(data?.error ?? "Coupon could not be applied.");
        return;
      }
      setCouponResult(data);
    } finally {
      setCouponBusy(false);
    }
  };

  const submit = async (values: CheckoutForm) => {
    if (needsUid && !values.playerUid?.trim()) {
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: values.name,
          customerWhatsapp: values.whatsapp,
          playerUid: values.playerUid?.trim() || null,
          playerName: playerName || null,
          productName: product,
          categorySlug: categorySlug || null,
          baseAmount,
          couponCode: couponResult?.code ?? null,
        }),
      });
      const data = await response.json().catch(() => null);
      // Session expired (or guest) — server refuses orders without an account.
      if (response.status === 401) {
        setAuthRequired(true);
        return;
      }
      const finalAmount = data?.finalAmount ?? payableAmount;
      const orderCode = data?.orderCode ?? `BG-${Date.now().toString(36).toUpperCase()}`;
      const uid = values.playerUid?.trim() || "";

      // The order is registered server-side — the cart has done its job.
      if (cartCheckout && response.ok) clearCart();

      // Meta Pixel: order created → the customer is entering the payment step.
      initiateCheckout(
        {
          items: [{ id: product, name: product, price: finalAmount, category: categorySlug || undefined }],
          value: finalAmount,
          currency: "INR",
        },
        { params: { order_id: orderCode } },
      );

      if (checkoutMode === "qr") {
        // Go to premium QR payment page
        const qs = new URLSearchParams({
          orderCode,
          product,
          amount: String(finalAmount),
          baseAmount: String(baseAmount),
          ...(couponResult?.code ? { coupon: couponResult.code, discount: String(discountAmount) } : {}),
          ...(uid ? { uid } : {}),
          ...(playerName ? { ign: playerName } : {}),
          // Needed by the payment page: UC purchases show a dedicated success
          // screen and never appear in the buyer's order history.
          ...(categorySlug ? { category: categorySlug } : {}),
          name: values.name,
          whatsapp: values.whatsapp,
        }).toString();
        router.push(`/payment?${qs}`);
      } else {
        // WhatsApp flow
        let message = `Hello, I want to purchase: ${product}. Original price: ${formatINR(baseAmount)}.`;
        if (uid) message += ` Player UID: ${uid}.`;
        if (playerName) message += ` Player Name: ${playerName}.`;
        if (discountAmount) message += ` Discount: ${formatINR(discountAmount)} with coupon ${couponResult?.code}.`;

        message += ` Final amount: ${formatINR(finalAmount)}. Order reference: ${orderCode}. Name: ${values.name}, WhatsApp: ${values.whatsapp}`;
        window.open(whatsappWithText(message), "_blank", "noopener,noreferrer");
      }
    } finally {
      setBusy(false);
    }
  };

  // The WhatsApp checkout flow is a contact channel — it is only available
  // while the admin has enabled WhatsApp contact (Site Controls). Otherwise
  // the buyer always gets the on-site UPI QR flow.
  const isQrMode = checkoutMode === "qr" || !whatsappEnabled;
  // Login is compulsory to checkout — guests see a sign-in gate instead of the form.
  const checkoutLocked = authChecked && (!authedUser || authRequired);
  // Preserve the full product/amount/uid/category query when sending the buyer
  // to sign-in so they land right back on this checkout after authentication.
  const checkoutNext = encodeURIComponent(`/checkout${params.toString() ? `?${params.toString()}` : ""}`);

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (authChecked && (!authedUser || authRequired)) {
      router.push(`/login?next=${checkoutNext}`);
    }
  }, [authChecked, authedUser, authRequired, checkoutNext, router]);

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 pb-20 pt-10 sm:px-6 lg:px-10 lg:pt-14">
        {categoryBlocked ? (
          <div className="border border-dashed border-black/15 px-6 py-20 text-center">
            <p className="text-[12px] font-medium text-[var(--danger)]">Unavailable</p>
            <p className="mt-3 font-sans text-[22px] font-semibold tracking-[-.02em] text-[var(--text)]">
              This product is no longer available.
            </p>
            <p className="mx-auto mt-2 max-w-md text-[13px] leading-6 text-[var(--text-muted)]">
              The store has updated its catalog. Please choose another item from the store.
            </p>
            <Link href="/" className="btn-primary mt-6"><ArrowLeft /> Back to Store</Link>
          </div>
        ) : !authChecked ? (
          <div className="grid place-items-center py-24">
            <div className="flex items-center gap-3 bg-black/[.04] backdrop-blur-xl px-5 py-4">
              <span className="spinner" />
              <span className="text-[12px] font-medium text-[var(--text-muted)]">
                Verifying session…
              </span>
            </div>
          </div>
        ) : checkoutLocked ? (
          <section className="mx-auto max-w-md">
            <div className="glass relative p-7 sm:p-9">
              <span className="absolute -left-px -top-px h-4 w-4 border-l border-t border-[var(--accent)]" />
              <div className="grid h-11 w-11 place-items-center border border-[var(--accent)]/35 bg-[var(--accent)]/[.08] text-[var(--accent)]">
                <Lock />
              </div>
              <p className="mt-5 text-[11px] font-medium text-[var(--accent)]">
                Account Required
              </p>
              <h1 className="mt-2.5 font-sans text-[26px] font-semibold leading-[1.08] tracking-[-.034em] text-[var(--text)]">
                Sign in to continue checkout
              </h1>
              <p className="mt-3 text-[13px] leading-6 text-[var(--text-muted)]">
                Sign in with Google to place your order. Your order, payment screenshot and delivery
                details stay saved in your account.
              </p>
              <div className="mt-6">
                <Link href={`/login?next=${checkoutNext}`} className="btn-primary w-full">
                  <Lock /> Continue with Google
                </Link>
              </div>
              {authRequired && authedUser && (
                <p className="mt-4 border-l-2 border-[var(--accent)] bg-[var(--accent)]/[.06] px-3 py-2.5 text-[11px] leading-4 text-[var(--accent)]">
                  Session expired — sign in again to place this order.
                </p>
              )}
              <Link
                href="/"
                className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold text-[var(--text-faint)] transition-colors hover:text-[var(--text)]"
              >
                <ArrowLeft /> Back to store
              </Link>
            </div>
          </section>
        ) : (
          <>
            <Link
              href="/accounts"
              className="inline-flex items-center gap-2 text-[11px] font-semibold text-[var(--text-faint)] transition-colors hover:text-[var(--text)]"
            >
              <ArrowLeft /> Back to store
            </Link>

            {/* ── Page header ─────────────────────────────────── */}
            <div className="mt-7 border-b border-black/[.09] pb-5">
              <div className="wm-eyebrow">
                
                Secure checkout
              </div>
              <h1 className="mt-4 font-sans text-[clamp(1.7rem,4vw,2.9rem)] font-semibold leading-[1.04] tracking-[-.038em] text-[var(--text)]">
                Confirm your order.
              </h1>

              {/* Progress: where this screen sits, and what is already done. */}
              <ol className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-2 text-[11px]">
                {([
                  ["Selection", true],
                  ["Sign in", true],
                  ["Confirm order", true],
                  [isQrMode ? "Pay on UPI" : "Pay on WhatsApp", false],
                ] as const).map(([label, done], i, all) => (
                  <li key={label} className="flex items-center gap-2">
                    <span
                      className={`grid h-5 w-5 place-items-center rounded-full border ${
                        done
                          ? "border-[var(--accent)]/40 bg-[var(--accent)]/[.08] text-[var(--accent)]"
                          : "border-black/15 text-[var(--text-faint)]"
                      }`}
                    >
                      {done ? (
                        <CircleCheck className="h-3 w-3" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
                      )}
                    </span>
                    <span className={done ? "text-[var(--text-soft)]" : "text-[var(--text-faint)]"}>{label}</span>
                    {i < all.length - 1 && <span className="mx-1 h-px w-5 bg-black/10" aria-hidden />}
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-7 grid gap-4 lg:grid-cols-[.85fr_1.15fr] lg:gap-5">
              {/* ── Order summary ─────────────────────────────── */}
              <aside className="bg-black/[.04] backdrop-blur-xl">
                <div className="flex items-center justify-between border-b border-black/[.09] px-4 py-2.5">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                    Your selection
                  </span>
                  <span className="text-[11px] text-[var(--text-faint)]">
                    {isQrMode ? "UPI QR" : "WhatsApp"}
                  </span>
                </div>

                <div className="p-4">
                  <h2 className="font-sans text-[17px] font-semibold leading-[1.15] tracking-[-.02em] text-[var(--text)]">
                    {product}
                  </h2>

                  {cartCheckout && cartReady && cartItems.length > 1 && (
                    <ul className="mt-4 border-t border-black/[.09]">
                      {cartItems.map((item) => (
                        <li key={item.id} className="flex items-start justify-between gap-3 border-b border-black/[.09] py-2">
                          <span className="flex min-w-0 items-start gap-2 text-[11.5px] text-[var(--text-soft)]">
                            <ShoppingBag className="mt-0.5 shrink-0 text-[11px] text-[var(--text-faint)]" />
                            <span className="line-clamp-2">
                              {item.title}
                              {item.quantity > 1 ? <span className="text-[var(--text-faint)]"> × {item.quantity}</span> : null}
                            </span>
                          </span>
                          <strong className="shrink-0 text-[11.5px] font-bold text-[var(--text)]">
                            {formatINR(item.price * item.quantity)}
                          </strong>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-4 space-y-2.5 border-t border-black/[.09] pt-4">
                    {[
                      ["MRP", baseAmount ? formatINR(mrpOf(baseAmount)) : "—", "line-through text-[var(--text-faint)]"],
                      [`Store discount (${DISCOUNT_PERCENT}%)`, baseAmount ? `- ${formatINR(savingsOf(baseAmount))}` : "—", "text-[var(--accent)]"],
                      ["Listed price", baseAmount ? formatINR(baseAmount) : "On request", "text-[var(--text)]"],
                    ].map(([label, value, cls]) => (
                      <div key={label} className="flex items-center justify-between gap-3">
                        <span className="text-[11.5px] text-[var(--text-muted)]">{label}</span>
                        <span className={`text-[11.5px] font-bold ${cls}`}>{value}</span>
                      </div>
                    ))}
                    {discountAmount > 0 && (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11.5px] text-[var(--text-muted)]">Coupon discount</span>
                        <span className="text-[11.5px] font-bold text-[var(--accent)]">- {formatINR(discountAmount)}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-end justify-between border-t border-black/[.09] pt-4">
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">
                      Final amount
                    </span>
                    <span className="font-sans text-[24px] font-semibold leading-none tracking-[-.03em] text-[var(--accent)]">
                      {baseAmount ? formatINR(payableAmount) : "On request"}
                    </span>
                  </div>

                  {needsUid && (
                    <p className="mt-3 border-l-2 border-[var(--accent)] pl-2.5 text-[11px] leading-4 text-[var(--accent)]">
                      Player UID required for this product
                    </p>
                  )}
                </div>

                <div className="border-t border-black/[.09] p-4">
                  <div className="space-y-2">
                    {[
                      isQrMode ? "Secure UPI QR payment" : "Official WhatsApp follow-up",
                      isQrMode ? "Instant order confirmation" : "Guided completion steps",
                      "Never share OTP or recovery codes",
                    ].map((line) => (
                      <p key={line} className="flex items-start gap-2 text-[11.5px] leading-5 text-[var(--text-muted)]">
                        <CircleCheck className="mt-0.5 shrink-0 text-[11px] text-[var(--accent)]" />
                        {line}
                      </p>
                    ))}
                    {whatsappEnabled && whatsappNumber && (
                      <p className="flex items-start gap-2 text-[11.5px] leading-5 text-[var(--text-muted)]">
                        <MessageCircle className="mt-0.5 shrink-0 text-[11px] text-[var(--accent)]" />
                        Official support: +91 {whatsappNumber}
                      </p>
                    )}
                  </div>

                  {isQrMode && (
                    <div className="mt-4 border border-[var(--accent)]/20 bg-[var(--accent)]/[.04] p-3">
                      <p className="flex items-center gap-2 text-[11px] font-semibold text-[var(--accent)]">
                        <CreditCard /> UPI QR enabled
                      </p>
                      <p className="mt-1.5 text-[11.5px] leading-5 text-[var(--text-muted)]">
                        After filling details you get an instant UPI QR for {formatINR(payableAmount)}.
                      </p>
                    </div>
                  )}
                </div>
              </aside>

              {/* ── Payment form ──────────────────────────────── */}
              <section className="bg-black/[.04] backdrop-blur-xl">
                <div className="flex items-start gap-3 border-b border-black/[.09] p-4 sm:p-5">
                  <div className={`grid h-10 w-10 shrink-0 place-items-center border text-lg ${
 isQrMode
 ? "border-[var(--accent)]/35 bg-[var(--accent)]/[.08] text-[var(--accent)]"
 : "border-[var(--accent)]/35 bg-[var(--accent)]/[.08] text-[var(--accent)]"
 }`}>
                    {isQrMode ? <CreditCard /> : <TriangleAlert />}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-[11px] font-semibold ${isQrMode ? "text-[var(--accent)]" : "text-[var(--accent)]"}`}>
                      {isQrMode ? "Secure checkout" : "Gateway notice"}
                    </p>
                    <h2 className="mt-1.5 font-sans text-[19px] font-semibold leading-[1.1] tracking-[-.02em] text-[var(--text)]">
                      {isQrMode ? `Pay ${formatINR(payableAmount)} via UPI QR` : "Payments under maintenance"}
                    </h2>
                    <p className="mt-2 text-[12px] leading-5 text-[var(--text-muted)]">
                      {isQrMode
                        ? `Your order is placed instantly and a UPI QR code is generated for ${product}. Complete payment to confirm.`
                        : "Contact our official admin to complete your purchase. We'll confirm the next step and delivery flow directly on WhatsApp."}
                    </p>
                  </div>
                </div>

                {/* coupon */}
                <div className="border-b border-black/[.09] p-4 sm:p-5">
                  <p className="text-[11px] font-semibold text-[var(--text-muted)]">Coupon</p>
                  <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                    <input
                      value={coupon}
                      onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                      placeholder="Enter coupon code"
                      className="form-input flex-1"
                    />
                    <button type="button" onClick={applyCoupon} disabled={couponBusy || !coupon.trim()} className="btn-outline">
                      <Gift /> {couponBusy ? "Applying…" : "Apply"}
                    </button>
                  </div>
                  {couponError && <p className="mt-2 text-[11px] text-[var(--danger)]">{couponError}</p>}
                  {couponResult && (
                    <p className="mt-2 text-[11px] text-[var(--accent)]">
                      Coupon {couponResult.code} applied
                    </p>
                  )}
                </div>

                <form onSubmit={handleSubmit(submit)} className="p-4 sm:p-5">
                  {authedUser && (
                    <div className="mb-4 flex items-center gap-2 border-l-2 border-[var(--accent)] bg-[var(--accent)]/[.06] px-3 py-2.5">
                      <CircleCheck className="shrink-0 text-[13px] text-[var(--accent)]" />
                      <span className="text-[11.5px] text-[var(--text-soft)]">
                        Signed in as <strong className="text-[var(--text)]">{authedUser.name}</strong> —{" "}
                        <Link href="/account" className="text-[var(--accent)] underline decoration-[var(--accent)]/40">My orders</Link>
                      </span>
                    </div>
                  )}

                  <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {isQrMode ? "Details for QR & order" : "Details for support reference"}
                  </p>

                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="grid gap-1.5">
                      <span className="text-[11px] font-semibold text-[var(--text-soft)]">Your name</span>
                      <input {...register("name", { required: "Name is required" })} placeholder="Player name" className="form-input" />
                      {errors.name && <span className="text-[11px] text-[var(--danger)]">{errors.name.message}</span>}
                    </label>
                    <label className="grid gap-1.5">
                      <span className="text-[11px] font-semibold text-[var(--text-soft)]">WhatsApp number</span>
                      <input
                        {...register("whatsapp", {
                          required: "WhatsApp number is required",
                          minLength: { value: 10, message: "Enter a valid number" },
                        })}
                        inputMode="numeric"
                        placeholder="10-digit number"
                        className="form-input"
                      />
                      {errors.whatsapp && <span className="text-[11px] text-[var(--danger)]">{errors.whatsapp.message}</span>}
                    </label>
                  </div>

                  {needsUid && (
                    <div className="fade-in mt-3">
                      <label className="grid gap-1.5">
                        <span className="text-[11px] font-semibold text-[var(--text-soft)]">
                          BGMI UID <span className="text-[var(--accent)]">*required</span>
                        </span>
                        <div className="relative">
                          <input
                            {...register("playerUid", {
                              required: needsUid ? "BGMI UID is required for UC / Super Cars / X-Suit" : false,
                              pattern: { value: /^\d{8,12}$/, message: "UID must be 8-12 digits" },
                            })}
                            inputMode="numeric"
                            placeholder="Enter your BGMI UID"
                            className={`form-input pr-10 ${
 uidStatus === "verified" ? "!border-[var(--accent)]" : uidStatus === "error" ? "!border-[var(--danger)]" : ""
 }`}
                            autoComplete="off"
                          />
                          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm">
                            {uidStatus === "checking" && <Loader className="animate-spin text-[var(--accent)]" />}
                            {uidStatus === "verified" && <CircleCheck className="text-[var(--accent)]" />}
                            {uidStatus === "soft-pass" && <ShieldCheck className="text-[var(--accent)]" />}
                            {uidStatus === "error" && <TriangleAlert className="text-[var(--danger)]" />}
                          </span>
                        </div>
                        {errors.playerUid && (
                          <span className="text-[11px] text-[var(--danger)]">{errors.playerUid.message}</span>
                        )}
                      </label>

                      {uidStatus === "checking" && (
                        <div className="fade-in mt-2 flex items-center gap-2 border-l-2 border-[var(--accent)] bg-[var(--accent)]/[.05] px-2.5 py-2 text-[11px] text-[var(--accent)]">
                          <Loader className="animate-spin" /> Verifying UID…
                        </div>
                      )}
                      {uidStatus === "verified" && playerName && (
                        <div className="fade-in mt-2 flex items-center gap-2.5 border-l-2 border-[var(--accent)] bg-[var(--accent)]/[.06] px-2.5 py-2">
                          <User className="shrink-0 text-[13px] text-[var(--accent)]" />
                          <div className="min-w-0">
                            <p className="text-[11px] text-[var(--accent)]">Player verified</p>
                            <p className="truncate text-[12px] font-bold text-[var(--text)]">{playerName}</p>
                          </div>
                          <CircleCheck className="ml-auto shrink-0 text-[13px] text-[var(--accent)]" />
                        </div>
                      )}
                      {uidStatus === "soft-pass" && uidMessage && (
                        <p className="fade-in mt-2 border-l-2 border-[var(--accent)] bg-[var(--accent)]/[.06] px-2.5 py-2 text-[11px] leading-4 text-[var(--accent)]">
                          {uidMessage}
                        </p>
                      )}
                      {uidStatus === "error" && uidMessage && (
                        <p className="fade-in mt-2 border-l-2 border-[var(--danger)] bg-[var(--danger)]/[.06] px-2.5 py-2 text-[11px] leading-4 text-[var(--danger)]">
                          {uidMessage}
                        </p>
                      )}
                      <span className="mt-1.5 block text-[11px] text-[var(--text-faint)]">
                        Auto-verification runs as you type · required for UC, Super Cars &amp; X-Suit
                      </span>
                    </div>
                  )}

                  <button
                    disabled={busy}
                    className={`mt-5 w-full !py-4 ${isQrMode ? "btn-primary" : "btn-whatsapp"}`}
                  >
                    {isQrMode ? (
                      <>
                        <CreditCard className="text-base" />
                        {busy ? "Generating QR…" : `Pay ${formatINR(payableAmount)} & Place Order`}
                      </>
                    ) : (
                      <>
                        <MessageCircle className="text-base" />
                        {busy ? "Opening WhatsApp…" : "Continue to Official WhatsApp"}
                      </>
                    )}
                  </button>
                  <p className="mt-3 text-center text-[11px] text-[var(--text-faint)]">
                    {isQrMode ? "Secure UPI · Instant QR · Order saved automatically" : "Order will also be saved for admin tracking"}
                  </p>
                </form>
              </section>
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

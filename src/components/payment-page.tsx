"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { formatINR, buildUpiUrl, buildQrImageUrl } from "@/lib/store-data";
import { GridBackdrop, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useStoreSettings } from "@/lib/use-store-settings";
import { compressImageFile, formatBytes } from "@/lib/client-image";
import { purchase } from "@/lib/fpixel";

import { ArrowLeft, CircleCheck, Clock, Copy, CreditCard, Download, Loader, Lock, ShieldCheck, Upload, User, X } from "lucide-react";

type UploadState = "idle" | "compressing" | "uploading" | "done" | "error";

export default function PaymentPage() {
  const params = useSearchParams();
  const router = useRouter();
  const orderCode = params.get("orderCode") ?? "BG-XXXX";
  const product = params.get("product") ?? "Selected product";
  const amount = Number(params.get("amount") ?? 0);
  const baseAmount = Number(params.get("baseAmount") ?? amount);
  const coupon = params.get("coupon");
  const discount = Number(params.get("discount") ?? 0);
  const uid = params.get("uid") ?? "";
  const ign = params.get("ign") ?? "";
  const category = (params.get("category") ?? "").trim();
  /** UC top-ups never land in the buyer's order history — see requirement 2. */
  const isUcOrder = category === "uc";

  const { upiId } = useStoreSettings();
  const [copied, setCopied] = useState(false);
  const [showPaidModal, setShowPaidModal] = useState(false);
  const [screenshot, setScreenshot] = useState("");
  const [screenshotBytes, setScreenshotBytes] = useState(0);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [uploadError, setUploadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [transactionRef, setTransactionRef] = useState("");
  // Guard against a double submission after the success screen appears.
  const [paid, setPaid] = useState(false);

  const upiUrl = buildUpiUrl({ upiId, amount, orderCode, productName: product });
  const qrUrl = buildQrImageUrl(upiUrl);

  const screenshotUploaded = uploadState === "done";

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const uploadScreenshot = async (file?: File) => {
    if (!file) return;
    setUploadError("");
    setUploadState("compressing");
    try {
      // 1. Compress client-side — guaranteed < 2 MB before it leaves the browser.
      const compressed = await compressImageFile(file);
      setScreenshot(compressed.dataUrl);
      setScreenshotBytes(compressed.bytes);

      // 2. Upload the compressed Base64 straight to our same-origin API
      //    (stored on the order row — no CORS, no 413).
      setUploadState("uploading");
      const response = await fetch("/api/orders/confirm-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderCode, screenshot: compressed.dataUrl }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.ok === false) {
        throw new Error(data?.error ?? "Upload failed. Please try again.");
      }
      setUploadState("done");
    } catch (error) {
      setUploadState("error");
      setUploadError(error instanceof Error ? error.message : "Could not process the screenshot. Please try again.");
    }
  };

  const transactionValid = /^[A-Za-z0-9]{6,40}$/.test(transactionRef.trim());
  const canConfirm = !paid && screenshotUploaded && (!isUcOrder || transactionValid);

  const handlePaid = async () => {
    if (!canConfirm || busy) return;
    setBusy(true);
    try {
      await fetch("/api/orders/confirm-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderCode,
          markPaid: true,
          transactionId: transactionRef.trim() || null,
        }),
      }).catch(() => null);

      // Meta Pixel: buyer confirmed the UPI transfer + payment screenshot.
      // Revenue is reported in INR with the store's own order code.
      purchase({
        orderId: orderCode,
        value: amount,
        currency: "INR",
        items: [{ id: product, name: product, price: amount, category: "upi-checkout" }],
        paymentMethod: "upi",
      });

      setPaid(true);
      setShowPaidModal(true);
      // UC purchases are handled by the admin's UC Orders desk, so the buyer
      // stays on the confirmation screen instead of "My Orders".
      if (!isUcOrder) {
        router.prefetch?.("/account");
        setTimeout(() => router.push("/account"), 2400);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-5 py-10 lg:px-8 lg:py-14">
        <Link href="/" className="inline-flex items-center gap-2 text-[11px] font-semibold text-[#9aa6bc] transition-colors hover:text-[#f2f5fa]">
          <ArrowLeft /> BACK TO HOME
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_.95fr]">
          {/* Left: QR */}
          <div className="premium-card fade-in p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[#ffb84d]/[.08] text-[#ffb84d]"><CreditCard className="text-xl" /></div>
              <div>
                <p className="text-[11px] font-semibold text-[#ffb84d]">SECURE UPI PAYMENT</p>
                <h1 className="text-xl font-semibold text-[#f2f5fa]">Scan & Pay {formatINR(amount)}</h1>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-center">
              <div className="rounded-2xl bg-white/[.04] backdrop-blur-xl p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrUrl} alt={`UPI QR for ${formatINR(amount)}`} width={280} height={280} className="h-[280px] w-[280px] object-contain" />
              </div>
              <p className="mt-4 flex items-center gap-2 rounded-2xl bg-[#ffb84d]/[.08] px-3 py-1.5 text-[11px] font-semibold tracking-[0.005em] text-[#ffb84d]"><Clock /> QR valid for this order • Amount fixed</p>

              <div className="mt-6 w-full rounded-2xl bg-white/[.04] backdrop-blur-xl p-4">
                <p className="text-[11px] font-semibold text-[#9aa6bc]">UPI ID</p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="truncate font-mono text-sm font-semibold text-[#f2f5fa]">{upiId}</p>
                  <button onClick={copyUpi} className="inline-flex items-center gap-1.5 rounded-2xl border border-white/[.08] bg-white/[.04] backdrop-blur-xl px-3 py-2 text-[11px] font-semibold text-[#f2f5fa] transition-colors hover:border-[#ffb84d]/40 hover:bg-[#1c2438]">
                    <Copy /> {copied ? "COPIED" : "COPY"}
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-[#9aa6bc]">Amount</span>
                  <span className="text-lg font-semibold text-[#ffb84d]">{formatINR(amount)}</span>
                </div>
                {discount > 0 && (
                  <p className="mt-1 text-right text-[11px] font-bold text-[#9aa6bc]">Coupon {coupon} saved {formatINR(discount)}</p>
                )}
              </div>

              <div className="mt-4 grid w-full grid-cols-2 gap-3">
                <a href={upiUrl} className="btn-primary !py-3.5 text-center text-xs">
                  <CreditCard /> OPEN UPI APP
                </a>
                <a href={qrUrl} download={`QR-${orderCode}.png`} target="_blank" rel="noopener noreferrer" className="btn-outline !py-3.5 text-center text-xs">
                  <Download /> DOWNLOAD QR
                </a>
              </div>

              <p className="mt-4 text-center text-[11px] leading-4 text-[#7e8aa0]">UPI apps: Google Pay • PhonePe • Paytm • BHIM • Any UPI app<br />Scanning will open your UPI app with amount pre-filled</p>
            </div>
          </div>

          {/* Right: Order Details */}
          <div className="space-y-5">
            <div className="premium-card slide-up p-6">
              <p className="text-[11px] font-bold text-[#ffb84d]">ORDER CONFIRMED</p>
              <h2 className="mt-3 text-2xl font-semibold leading-6 text-[#f2f5fa]">{product}</h2>
              <div className="mt-5 space-y-2.5 rounded-2xl bg-white/[.04] backdrop-blur-xl p-4 text-sm">
                <div className="flex justify-between"><span className="text-[#9aa6bc]">Order ID</span><span className="font-mono font-semibold text-[#ffb84d]">{orderCode}</span></div>
                <div className="flex justify-between"><span className="text-[#9aa6bc]">Product</span><span className="font-bold text-[#f2f5fa] text-right max-w-[60%] truncate">{product}</span></div>
                {uid && <div className="flex justify-between"><span className="text-[#9aa6bc]">BGMI UID</span><span className="font-mono font-semibold text-[#ffb84d]">{uid}</span></div>}
                {ign && <div className="flex justify-between"><span className="text-[#9aa6bc]">Player Name</span><span className="inline-flex items-center gap-1.5 font-semibold text-[#5fe0b0]"><User /> {ign}</span></div>}
                <div className="my-2 h-px bg-[#2a3450]" />
                <div className="flex justify-between"><span className="text-[#9aa6bc]">Base Price</span><span className="text-[#f2f5fa]">{formatINR(baseAmount)}</span></div>
                {discount > 0 && <div className="flex justify-between text-[#5fe0b0]"><span>Discount ({coupon})</span><span>-{formatINR(discount)}</span></div>}
                <div className="flex justify-between text-base"><span className="font-bold text-[#f2f5fa]">Payable</span><span className="text-xl font-semibold text-[#ffb84d]">{formatINR(amount)}</span></div>
              </div>

              <div className="mt-5 rounded-2xl bg-white/[.04] backdrop-blur-xl p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-[#ffb84d]"><ShieldCheck /> HOW TO PAY</p>
                <ol className="mt-3 list-decimal list-inside space-y-2 text-xs leading-5 text-[#c6cfdd]">
                  <li>Open any UPI app (GPay / PhonePe / Paytm)</li>
                  <li>Tap <b className="text-[#f2f5fa]">Scan & Pay</b> and scan the QR</li>
                  <li>Verify amount <b className="text-[#f2f5fa]">{formatINR(amount)}</b> and UPI ID <b className="text-[#f2f5fa]">{upiId}</b></li>
                  <li>Upload the payment screenshot below</li>
                  <li>Tap <b className="text-[#f2f5fa]">I Have Paid</b> to finish</li>
                </ol>
              </div>

              {/* UPI transaction reference (UTR) — required for UC orders so the
                  admin can reconcile the payment in the UC Orders desk. */}
              <div className="mt-5 rounded-2xl bg-white/[.04] backdrop-blur-xl p-4">
                <label htmlFor="transaction-ref" className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.005em] text-[#ffb84d]">
                  <CreditCard /> TRANSACTION ID / UTR
                  {isUcOrder ? <span className="text-[#ff7b7b]">*REQUIRED</span> : <span className="font-bold text-[#7e8aa0]">(OPTIONAL)</span>}
                </label>
                <input
                  id="transaction-ref"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 40))}
                  inputMode="text"
                  autoComplete="off"
                  placeholder="e.g. 412345678901"
                  className="mt-2 w-full rounded-2xl border border-white/[.08] px-3.5 py-3 font-mono text-sm font-bold text-[#f2f5fa] outline-none transition focus:border-[#ffb84d]/40"
                />
                <p className="mt-2 text-[11px] leading-4 text-[#7e8aa0]">
                  Copy the 12-digit reference from your UPI app (GPay / PhonePe / Paytm) — found in the payment details of the transaction.
                </p>
              </div>

              {/* Screenshot upload — REQUIRED to unlock the paid button */}
              <div className={`mt-5 rounded-2xl border p-4 transition-colors duration-300 ${screenshotUploaded ? "border-[#1d3b38] bg-[#0b2f2b]" : "border-white/[.1] bg-[#141c2c]"}`}>
                <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.005em] text-[#ffb84d]">
                  <Upload /> UPLOAD PAYMENT SCREENSHOT <span className="text-[#ff7b7b]">*REQUIRED</span>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {screenshot && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={screenshot} alt="Payment screenshot preview" className="fade-in h-16 w-16 rounded-2xl border border-white/[.08] object-cover" />
                  )}
                  <label className={`inline-flex cursor-pointer items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-bold transition-[color,background-color,border-color,opacity,transform] duration-200 ${uploadState === "compressing" || uploadState === "uploading" ? "border-white/[.1] bg-[#1c2438] text-[#7e8aa0]" : "border-white/[.1] text-[#ffb84d] hover:border-[#ffb84d]/40 hover:bg-[#1c2438]"}`}>
                    {uploadState === "compressing" || uploadState === "uploading" ? <Loader className="animate-spin" /> : <Upload />}
                    {uploadState === "compressing" ? "COMPRESSING…" : uploadState === "uploading" ? "UPLOADING…" : screenshotUploaded ? "CHANGE IMAGE" : "CHOOSE IMAGE"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadState === "compressing" || uploadState === "uploading"}
                      onChange={(e) => {
                        void uploadScreenshot(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {screenshotUploaded && (
                    <span className="fade-in inline-flex items-center gap-1.5 rounded-2xl bg-[#5fe0b0]/10 px-3 py-1.5 text-[11px] font-semibold text-[#5fe0b0]">
                      <CircleCheck /> UPLOADED • {formatBytes(screenshotBytes)}
                    </span>
                  )}
                </div>
                {uploadState === "error" && uploadError && (
                  <p className="fade-in mt-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-[11px] font-semibold text-[#ff7b7b]">{uploadError}</p>
                )}
                {!screenshotUploaded && uploadState !== "error" && (
                  <p className="mt-3 text-[11px] leading-4 text-[#7e8aa0]">Image is auto-compressed under 2 MB in your browser before upload. The <b>I Have Paid</b> button unlocks after a successful upload.</p>
                )}
              </div>

              <button
                onClick={handlePaid}
                disabled={!canConfirm || busy}
                className={`mt-5 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-semibold tracking-[0.005em] transition-[color,background-color,border-color,opacity,transform] duration-300 ${ canConfirm ? "bg-[#ffb84d] text-[#1a1000] hover:-translate-y-0.5 hover:bg-[#1d3b38]" : "cursor-not-allowed bg-white/[.08] text-[#7e8aa0]" }`}
              >
                {busy ? <Loader className="animate-spin text-lg" /> : canConfirm ? <CircleCheck className="text-lg" /> : <Lock className="text-lg" />}
                {paid
                  ? "ORDER CONFIRMED"
                  : !screenshotUploaded
                    ? "UPLOAD SCREENSHOT TO UNLOCK"
                    : isUcOrder && !transactionValid
                      ? "ENTER TRANSACTION ID TO CONFIRM"
                      : "I HAVE PAID - CONFIRM ORDER"}
              </button>
              <p className="mt-3 text-center text-[11px] text-[#7e8aa0]">Your payment will be verified by the admin before delivery. Keep your payment screenshot safe.</p>
            </div>

            <div className="premium-card p-5">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.005em] text-[#9aa6bc]"><ShieldCheck className="text-[#ffb84d]" /> Buyer Protection</p>
              <ul className="mt-3 space-y-2 text-xs leading-5 text-[#9aa6bc]">
                <li>• Order is saved instantly with ID <b className="text-[#f2f5fa]/80">{orderCode}</b></li>
                <li>• Payment screenshot is stored securely with your order</li>
                <li>• Admin will verify payment and deliver within minutes</li>
                <li>• Screen-record the payment for safety</li>
              </ul>
            </div>
          </div>
        </div>

        {showPaidModal && (
          <div className="modal-overlay fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setShowPaidModal(false)}>
            <div onClick={(e) => e.stopPropagation()} className="modal-card w-full max-w-md rounded-2xl bg-white/[.04] backdrop-blur-xl p-6 text-center shadow-[0_30px_80px_rgba(0,0,0,.25)]">
              <button onClick={() => setShowPaidModal(false)} aria-label="Close" className="ml-auto grid h-8 w-8 place-items-center rounded-2xl text-[#7e8aa0] transition-colors hover:bg-[#1c2438] hover:text-[#f2f5fa]"><X /></button>
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#5fe0b0]/12 text-2xl text-[#5fe0b0]"><CircleCheck /></div>
              <h3 className="mt-4 text-xl font-semibold text-[#f2f5fa]">
                {isUcOrder ? "Order Confirmed!" : "Payment Noted!"}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#9aa6bc]">
                {isUcOrder
                  ? "Your order has been confirmed successfully! Our team is processing it."
                  : <>Your order <b className="text-[#f2f5fa]">{orderCode}</b> for <b className="text-[#f2f5fa]">{formatINR(amount)}</b> has been saved with your payment screenshot. Admin verification will happen shortly before delivery.</>}
              </p>
              {isUcOrder && (
                <p className="mt-3 rounded-2xl border border-[#2a3450] bg-[#1c2438] px-3 py-2 text-[11px] leading-5 text-[#ffb84d]">
                  Your UC will be credited to Player ID <b className="font-mono">{uid || "—"}</b>. Keep an eye on WhatsApp for the delivery update.
                </p>
              )}
              {!isUcOrder && (
                <p className="mt-3 flex items-center justify-center gap-2 text-[11px] font-semibold text-[#ffb84d]"><Loader className="animate-spin" /> TAKING YOU TO MY ORDERS…</p>
              )}
              <button onClick={() => router.push(isUcOrder ? "/" : "/account")} className="btn-primary mt-4 w-full justify-center !py-3 text-xs">
                {isUcOrder ? "BACK TO STORE" : "GO TO MY ORDERS"}
              </button>
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

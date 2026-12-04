"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { FiArrowLeft, FiCheckCircle, FiCopy, FiDownload, FiShield, FiClock, FiCreditCard, FiUpload, FiLoader, FiLock, FiRefreshCw, FiZap, FiX } from "react-icons/fi";
import { formatINR, buildUpiUrl, buildQrImageUrl } from "@/lib/store-data";
import { GridBackdrop, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { useStoreSettings } from "@/lib/use-store-settings";
import { compressImageFile, formatBytes } from "@/lib/client-image";

type UploadState = "idle" | "compressing" | "uploading" | "done" | "error";

/**
 * Refundable verification-payment page.
 *  - type=otp   → GET OTP (delivered account): ₹1,499 verification payment
 *  - type=charge→ WEBSITE CHARGE (UC / X-Suit / Super-Car): ₹499
 * Both are refunded to the buyer's UPI within 15–20 minutes.
 */
export default function VerifyPage() {
  const params = useSearchParams();
  const router = useRouter();
  const orderCode = params.get("orderCode") ?? "BG-XXXX";
  const type = params.get("type") === "charge" ? "charge" : "otp";
  const product = params.get("product") ?? "Delivered order";
  const amount = Number(params.get("amount") ?? (type === "charge" ? 499 : 1499));

  const isAccount = type === "otp";
  const title = isAccount ? "Verification Payment" : "Website Charge";
  const heading = isAccount ? "GET ACCOUNT OTP" : "WEBSITE CHARGE";
  const note = isAccount
    ? "This is a one-time verification payment for a NEW account OTP. Once paid, your request goes straight to the store team — approval generates a brand-new 6-digit OTP automatically in My Orders. The full amount is refunded to your UPI within 15–20 minutes."
    : "This is a website delivery charge for your order. The full amount will be refunded back to your UPI within 15–20 minutes after verification.";

  const { upiId } = useStoreSettings();
  const [copied, setCopied] = useState(false);
  const [showPaidModal, setShowPaidModal] = useState(false);
  const [screenshot, setScreenshot] = useState("");
  const [screenshotBytes, setScreenshotBytes] = useState(0);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [uploadError, setUploadError] = useState("");
  const [busy, setBusy] = useState(false);
  // Prevents a duplicate submission after the confirmation screen appears.
  const [submitted, setSubmitted] = useState(false);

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
      const compressed = await compressImageFile(file);
      setScreenshot(compressed.dataUrl);
      setScreenshotBytes(compressed.bytes);
      setUploadState("uploading");
      const response = await fetch("/api/orders/verify-payment", {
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

  const handlePaid = async () => {
    if (!screenshotUploaded || busy || submitted) return;
    setBusy(true);
    try {
      await fetch("/api/orders/verify-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderCode, markPaid: true }),
      }).catch(() => null);
      setSubmitted(true);
      setShowPaidModal(true);
      // Payment note hote hi buyer ko "My Orders" par redirect.
      router.prefetch?.("/account");
      setTimeout(() => router.push("/account"), 1600);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main className="mx-auto max-w-[1100px] px-5 py-10 lg:px-8 lg:py-14">
        <Link href="/account" className="inline-flex items-center gap-2 text-[10px] font-black tracking-[.12em] text-slate-400 transition-colors hover:text-[#f2f2ef]">
          <FiArrowLeft /> BACK TO ORDERS
        </Link>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_.95fr]">
          {/* Left: QR */}
          <div className="premium-card fade-in p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-[2px] bg-[#5eead4]/[.08] text-[#5eead4]">{isAccount ? <FiCreditCard className="text-xl" /> : <FiZap className="text-xl" />}</div>
              <div>
                <p className="text-[10px] font-black tracking-[.15em] text-[#5eead4]">{title.toUpperCase()}</p>
                <h1 className="text-xl font-black text-[#f2f2ef]">{heading} · {formatINR(amount)}</h1>
              </div>
            </div>

            <div className="mt-6 flex flex-col items-center">
              <div className="rounded-[2px] border border-white/[.1] bg-[#0d0e13] p-4 shadow-[0_10px_36px_rgba(101,163,13,.12)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrUrl} alt={`UPI QR for ${formatINR(amount)}`} width={280} height={280} className="h-[280px] w-[280px] object-contain" />
              </div>
              <p className="mt-4 flex items-center gap-2 rounded-[2px] bg-[#5eead4]/[.08] px-3 py-1.5 text-[10px] font-black tracking-wide text-[#5eead4]"><FiClock /> QR valid for this order • Amount fixed</p>

              <div className="mt-6 w-full rounded-[2px] border border-white/[.1] bg-[#12131a] p-4">
                <p className="text-[10px] font-black tracking-[.12em] text-slate-400">UPI ID</p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="truncate font-mono text-sm font-black text-[#f2f2ef]">{upiId}</p>
                  <button onClick={copyUpi} className="inline-flex items-center gap-1.5 rounded-[2px] border border-white/[.1] bg-[#0d0e13] px-3 py-2 text-[10px] font-black text-[#f2f2ef] transition-colors hover:border-[#5eead4]/40 hover:bg-[#12131a]">
                    <FiCopy /> {copied ? "COPIED" : "COPY"}
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Amount</span>
                  <span className="text-lg font-black text-[#5eead4]">{formatINR(amount)}</span>
                </div>
              </div>

              <div className="mt-4 grid w-full grid-cols-2 gap-3">
                <a href={upiUrl} className="btn-primary !py-3.5 text-center text-xs"><FiCreditCard /> OPEN UPI APP</a>
                <a href={qrUrl} download={`charge-${orderCode}.png`} target="_blank" rel="noopener noreferrer" className="btn-outline !py-3.5 text-center text-xs"><FiDownload /> DOWNLOAD QR</a>
              </div>

              <p className="mt-4 text-center text-[10px] leading-4 text-slate-500">UPI apps: Google Pay • PhonePe • Paytm • BHIM • Any UPI app<br />Scanning will open your UPI app with amount pre-filled</p>
            </div>
          </div>

          {/* Right: details + note + proof */}
          <div className="space-y-5">
            <div className="premium-card slide-up p-6">
              <p className="text-[10px] font-bold tracking-[.15em] text-[#5eead4]">ORDER REFERENCE</p>
              <h2 className="mt-3 text-2xl font-black leading-6 text-[#f2f2ef]">{product}</h2>
              <div className="mt-5 space-y-2.5 rounded-[2px] border border-white/[.1] bg-[#12131a] p-4 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">Order ID</span><span className="font-mono font-black text-[#5eead4]">{orderCode}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Charge type</span><span className="font-bold text-[#f2f2ef]">{title}</span></div>
                <div className="my-2 h-px bg-[#1c2536]" />
                <div className="flex justify-between text-base"><span className="font-bold text-[#f2f2ef]">Payable</span><span className="text-xl font-black text-[#5eead4]">{formatINR(amount)}</span></div>
              </div>

              <div className="mt-5 rounded-[2px] border border-white/[.1] bg-[#12131a] p-4">
                <p className="flex items-center gap-2 text-xs font-black text-[#5eead4]"><FiShield /> REFUNDABLE VERIFICATION PAYMENT</p>
                <p className="mt-3 text-xs leading-6 text-[#cbd5e1]">{note}</p>
              </div>

              {/* Re-payment guidance applies only to account OTP generation. */}
              {isAccount && (
                <div className="mt-4 rounded-[2px] border border-[#16240f] bg-[#12131a] p-4">
                  <p className="flex items-center gap-2 text-[11px] font-black text-[#5eead4]"><FiRefreshCw /> ALREADY GENERATED A CODE BEFORE?</p>
                  <p className="mt-2 text-[11px] leading-5 text-[#cbd5e1]">
                    If you already generated a code earlier and it did not work, you can safely pay again on this page.
                    <b className="text-[#f2f2ef]"> All of your previous payments for this order will be refunded to your UPI within 24 hours.</b>
                  </p>
                </div>
              )}

              {/* Screenshot upload */}
              <div className={`mt-5 rounded-[2px] border p-4 transition-colors duration-300 ${screenshotUploaded ? "border-[#134e3a] bg-[#0c231b]" : "border-white/[.1] bg-[#0d0e13]"}`}>
                <p className="flex items-center gap-2 text-[10px] font-black tracking-wide text-[#5eead4]">
                  <FiUpload /> UPLOAD PAYMENT SCREENSHOT <span className="text-red-500">*REQUIRED</span>
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {screenshot && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={screenshot} alt="Payment screenshot preview" className="fade-in h-16 w-16 rounded-[2px] border border-white/[.1] object-cover" />
                  )}
                  <label className={`inline-flex cursor-pointer items-center gap-2 rounded-[2px] border px-4 py-3 text-xs font-bold transition-all duration-200 ${uploadState === "compressing" || uploadState === "uploading" ? "border-white/[.1] bg-[#12131a] text-slate-500" : "border-white/[.1] text-[#5eead4] hover:border-[#5eead4]/40 hover:bg-[#12131a]"}`}>
                    {uploadState === "compressing" || uploadState === "uploading" ? <FiLoader className="animate-spin" /> : <FiUpload />}
                    {uploadState === "compressing" ? "COMPRESSING…" : uploadState === "uploading" ? "UPLOADING…" : screenshotUploaded ? "CHANGE IMAGE" : "CHOOSE IMAGE"}
                    <input type="file" accept="image/*" className="hidden" disabled={uploadState === "compressing" || uploadState === "uploading"} onChange={(e) => { void uploadScreenshot(e.target.files?.[0]); e.target.value = ""; }} />
                  </label>
                  {screenshotUploaded && (
                    <span className="fade-in inline-flex items-center gap-1.5 rounded-[2px] bg-[#3ddc97]/10 px-3 py-1.5 text-[10px] font-black text-[#3ddc97]"><FiCheckCircle /> UPLOADED • {formatBytes(screenshotBytes)}</span>
                  )}
                </div>
                {uploadState === "error" && uploadError && <p className="fade-in mt-3 rounded-[2px] border border-red-500/30 bg-red-500/10 px-3 py-2 text-[11px] font-semibold text-red-400">{uploadError}</p>}
                {!screenshotUploaded && uploadState !== "error" && <p className="mt-3 text-[10px] leading-4 text-slate-500">Image is auto-compressed under 2 MB in your browser. The <b>I Have Paid</b> button unlocks after a successful upload.</p>}
              </div>

              <button onClick={handlePaid} disabled={!screenshotUploaded || busy || submitted} className={`mt-5 flex w-full items-center justify-center gap-2 rounded-[2px] py-4 text-sm font-black tracking-wide transition-all duration-300 ${screenshotUploaded ? "bg-[#5eead4] text-white shadow-[0_10px_26px_rgba(101,163,13,.28)] hover:-translate-y-0.5 hover:bg-[#4d7c0f]" : "cursor-not-allowed bg-white/[.08] text-slate-500"}`}>
                {busy ? <FiLoader className="animate-spin text-lg" /> : screenshotUploaded ? <FiCheckCircle className="text-lg" /> : <FiLock className="text-lg" />}
                {submitted ? "PAYMENT SUBMITTED" : screenshotUploaded ? "I HAVE PAID - SUBMIT" : "UPLOAD SCREENSHOT TO UNLOCK"}
              </button>
              <p className="mt-3 text-center text-[10px] text-slate-500">Your refundable payment will be verified by the admin. The amount is refunded to your UPI within 15–20 minutes.</p>
            </div>

            {isAccount && (
              <div className="premium-card p-5">
                <p className="flex items-center gap-2 text-xs font-black tracking-wide text-slate-400"><FiRefreshCw className="text-[#5eead4]" /> Already paid?</p>
                <p className="mt-2 text-xs leading-5 text-slate-400">If a previous code did not work, pay again here without worry — your earlier payments for this order are refunded to your UPI <b className="text-[#f2f2ef]">within 24 hours</b>. You can also tap <b className="text-[#f2f2ef]">GENERATE AGAIN</b> from your orders.</p>
              </div>
            )}
          </div>
        </div>

        {showPaidModal && (
          <div className="modal-overlay fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setShowPaidModal(false)}>
            <div onClick={(e) => e.stopPropagation()} className="modal-card w-full max-w-md rounded-[2px] border border-white/[.1] bg-[#0d0e13] p-6 text-center shadow-[0_30px_80px_rgba(0,0,0,.25)]">
              <button onClick={() => setShowPaidModal(false)} aria-label="Close" className="ml-auto grid h-8 w-8 place-items-center rounded-[2px] text-slate-500 transition-colors hover:bg-[#12131a] hover:text-[#f2f2ef]"><FiX /></button>
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-[2px] bg-[#3ddc97]/12 text-2xl text-[#3ddc97]"><FiCheckCircle /></div>
              <h3 className="mt-4 text-xl font-black text-[#f2f2ef]">
                {isAccount ? "OTP Request Submitted" : "Payment Noted!"}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Your {title.toLowerCase()} payment of <b className="text-[#f2f2ef]">{formatINR(amount)}</b> for order <b className="text-[#f2f2ef]">{orderCode}</b> has been saved. The amount will be refunded to your UPI within 15–20 minutes.
                {isAccount && " As soon as the store team approves the request, a brand-new 6-digit OTP appears automatically in My Orders. If you paid before, all earlier payments are refunded within 24 hours."}
              </p>
              <p className="mt-3 flex items-center justify-center gap-2 text-[11px] font-black tracking-[.1em] text-[#5eead4]"><FiLoader className="animate-spin" /> TAKING YOU TO MY ORDERS…</p>
              <Link href="/account" className="btn-primary mt-4 inline-flex w-full justify-center !py-3 text-xs">GO TO MY ORDERS</Link>
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

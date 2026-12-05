"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { GridBackdrop, SiteHeader } from "@/components/site-chrome";
import { images } from "@/lib/store-data";
import { safeAuthRedirect } from "@/lib/auth-redirect";

import { ArrowLeft, Check, Lock, ShieldCheck } from "lucide-react";

const ERRORS: Record<string, string> = {
  config:
    "Google sign-in is not configured on this server yet — the GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET environment variables are missing.",
  denied: "You cancelled the Google sign-in. Please try again to continue.",
  state: "Your sign-in session expired. Please try again.",
  token: "Google could not verify this sign-in. Please try again.",
  profile: "We could not read your Google profile. Please try again.",
  unverified: "Your Google email address is not verified.",
  disabled: "This account has been disabled by the administrator.",
  forbidden: "You do not have permission to open that page.",
  invalid_request: "Something went wrong during sign-in. Please try again.",
};

export interface AuthViewProps {
  next?: string;
  error?: string;
  signedOut?: boolean;
}

/** Google sign-in — split briefing panel, tactical edition. */
export default function AuthView({ next = "/dashboard", error, signedOut }: AuthViewProps) {
  const [busy, setBusy] = useState(false);
  const safeNext = safeAuthRedirect(next);
  const googleHref = `/auth/google?next=${encodeURIComponent(safeNext)}`;

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main className="relative flex min-h-[calc(100vh-4rem)] w-full items-center justify-center px-4 py-16">
        <div className="w-full max-w-4xl">
          {/* status line — quiet chrome, one live dot, no badge */}
          <div className="mb-5 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-[11px] text-[#8f918a] transition-colors hover:text-[#f2f2ef]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to store
            </Link>
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-[#3ddc97]">
              <span className="h-1 w-1 rounded-full bg-[#3ddc97]" />
              secure sign-in
            </span>
          </div>

          <div className="grid border border-white/[.12] bg-[#161719] lg:grid-cols-[.9fr_1.1fr]">
            {/* ── Left: identity panel ─────────────────────── */}
            <div className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[.09] p-8 lg:flex">
              <div className="absolute inset-0 bg-[linear-gradient(150deg,rgba(200,255,61,.07),transparent_55%,rgba(53,230,208,.05))]" />
              <div className="absolute inset-0 bg-[linear-gradient(rgba(244,244,242,.03)_1px,transparent_1px),linear-gradient(90deg,rgba(244,244,242,.03)_1px,transparent_1px)] bg-[size:38px_38px]" />
              <span className="absolute -left-px -top-px h-4 w-4 border-l border-t border-[#a3ff12]" />

              <div className="relative">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center overflow-hidden border border-white/15 bg-[#0c0c0c]">
                    <img src={images.logo} alt="" className="h-full w-full object-cover" />
                  </span>
                  <div>
                    <p className="font-mono text-[8px] text-[#5f625d]">Battlegrounds</p>
                    <p className="font-mono text-[11px] font-bold text-[#f2f2ef]">
                      Mobile India Store
                    </p>
                  </div>
                </div>

                <h1 className="mt-10 font-sans text-[32px] font-semibold leading-[1.02] tracking-[-.04em] text-[#f2f2ef]">
                  Player
                  <br />
                  <span className="text-[#a3ff12]">Access.</span>
                </h1>
                <p className="mt-4 max-w-[15rem] text-[12px] leading-6 text-[#8f918a]">
                  One account for orders, UC delivery, proofs and support.
                </p>
              </div>

              <div className="relative mt-10 border-t border-white/[.09] pt-5">
                {["Order history & tracking", "UC & account deliveries", "Rewards and referral points"].map((line) => (
                  <p key={line} className="flex items-start gap-2 py-1 text-[11.5px] leading-5 text-[#8f918a]">
                    <Check className="mt-0.5 shrink-0 text-[10px] text-[#a3ff12]" />
                    {line}
                  </p>
                ))}
              </div>
            </div>

            {/* ── Right: sign-in ───────────────────────────── */}
            <div className="p-6 sm:p-8 lg:p-10">
              <p className="font-mono text-[9px] font-bold text-[#a3ff12]">
                Identity Verification
              </p>
              <h2 className="mt-3 font-sans text-[26px] font-semibold leading-[1.08] tracking-[-.034em] text-[#f2f2ef]">
                Sign in to continue
              </h2>
              <p className="mt-3 text-[12.5px] leading-6 text-[#8f918a]">
                Access your BGMI purchases, UC balance, order tracking and exclusive discounts.
              </p>

              {error && ERRORS[error] && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 border-l-2 border-[#ff5b5b] bg-[#ff5b5b]/[.07] px-3 py-2.5"
                >
                  <p className="text-[11.5px] leading-5 text-[#ff5b5b]">{ERRORS[error]}</p>
                </motion.div>
              )}
              {signedOut && !error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 border-l-2 border-[#3ddc97] bg-[#3ddc97]/[.07] px-3 py-2.5"
                >
                  <p className="text-[11.5px] leading-5 text-[#3ddc97]">Signed out successfully.</p>
                </motion.div>
              )}

              <a
                href={googleHref}
                onClick={() => setBusy(true)}
                aria-busy={busy}
                className="mt-6 flex w-full items-center justify-center gap-3 border border-white/[.14] bg-[#1c1c1e] px-5 py-3.5 font-mono text-[11px] font-bold text-[#f2f2ef] transition-[color,background-color,border-color,opacity,transform] hover:-translate-y-0.5 hover:border-[#a3ff12]/50 hover:bg-[#1c1c1e] hover:shadow-[4px_4px_0_0_rgba(200,255,61,.15)]"
              >
                <FcGoogle className="text-lg" />
                {busy ? "Redirecting to Google…" : "Continue with Google"}
              </a>

              <div className="mt-6 border-t border-white/[.09] pt-5">
                <p className="flex items-start gap-2 text-[11px] leading-5 text-[#5f625d]">
                  <Lock className="mt-0.5 shrink-0 text-[12px] text-[#a3ff12]/70" />
                  Secure Google sign-in. Only your verified email and basic public profile are used
                  for your player account.
                </p>
                <p className="mt-3 flex items-center gap-2 font-mono text-[8.5px] text-[#5f625d]">
                  <ShieldCheck className="text-[11px]" /> Google protected · No password stored
                </p>
              </div>
            </div>
          </div>

          {/* ── Trust strip — Watermelon mono labels + crosshair ticks ── */}
          <div className="mt-5 grid grid-cols-1 border border-white/[.09] bg-[#161719] sm:grid-cols-3">
            {[
              ["//", "Verified catalog", "Every listing is DB-backed"],
              ["//", "Guided handover", "Team walks the transfer"],
              ["//", "Tracked orders", "Proof attached to each order"],
            ].map(([mark, label, copy], i) => (
              <div
                key={label}
                className={`relative px-4 py-3.5 ${
                  i > 0 ? "border-t border-white/[.09] sm:border-l sm:border-t-0" : ""
                }`}
              >
                <span className="absolute left-0 top-0 h-1.5 w-1.5 border-l border-t border-[#a3ff12]/60" />
                <p className="flex items-center gap-1.5 font-mono text-[8.5px] font-bold text-[#a3ff12]">
                  <span className="opacity-70">{mark}</span>
                  {label}
                </p>
                <p className="mt-1.5 text-[11px] leading-4 text-[#8f918a]">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}

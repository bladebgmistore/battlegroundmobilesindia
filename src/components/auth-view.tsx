"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { FiArrowLeft, FiLock, FiShield, FiCheck } from "react-icons/fi";
import { GridBackdrop } from "@/components/site-chrome";
import { images } from "@/lib/store-data";
import { safeAuthRedirect } from "@/lib/auth-redirect";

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
      <main className="relative flex min-h-screen w-full items-center justify-center px-4 py-10">
        <div className="w-full max-w-4xl">
          {/* top bar */}
          <div className="mb-5 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[.14em] text-[#5c5e58] transition-colors hover:text-[#f4f4f2]"
            >
              <FiArrowLeft /> Back to store
            </Link>
            <span className="flex items-center gap-1.5 border border-[#3ddc97]/30 bg-[#3ddc97]/[.07] px-2 py-1 font-mono text-[8.5px] font-bold uppercase tracking-[.16em] text-[#3ddc97]">
              <span className="h-1 w-1 animate-pulse rounded-full bg-[#3ddc97]" />
              Secure sign-in
            </span>
          </div>

          <div className="grid border border-white/[.12] bg-[#0d0e13] lg:grid-cols-[.9fr_1.1fr]">
            {/* ── Left: identity panel ─────────────────────── */}
            <div className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[.09] p-8 lg:flex">
              <div className="absolute inset-0 bg-[linear-gradient(150deg,rgba(200,255,61,.07),transparent_55%,rgba(53,230,208,.05))]" />
              <div className="absolute inset-0 bg-[linear-gradient(rgba(244,244,242,.03)_1px,transparent_1px),linear-gradient(90deg,rgba(244,244,242,.03)_1px,transparent_1px)] bg-[size:38px_38px]" />
              <span className="absolute -left-px -top-px h-4 w-4 border-l border-t border-[#c8ff3d]" />

              <div className="relative">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center overflow-hidden border border-white/15 bg-[#07070a]">
                    <img src={images.logo} alt="" className="h-full w-full object-cover" />
                  </span>
                  <div>
                    <p className="font-mono text-[8px] uppercase tracking-[.24em] text-[#5c5e58]">Battlegrounds</p>
                    <p className="font-display text-[11px] font-black uppercase tracking-[.08em] text-[#f4f4f2]">
                      Mobile India Store
                    </p>
                  </div>
                </div>

                <h1 className="mt-10 font-display text-[32px] font-black uppercase leading-[.94] tracking-[-.035em] text-[#f4f4f2]">
                  Player
                  <br />
                  <span className="text-[#c8ff3d]">Access.</span>
                </h1>
                <p className="mt-4 max-w-[15rem] text-[12px] leading-6 text-[#8a8c85]">
                  One account for orders, UC delivery, proofs and support.
                </p>
              </div>

              <div className="relative mt-10 border-t border-white/[.09] pt-5">
                {["Order history & tracking", "UC & account deliveries", "Rewards and referral points"].map((line) => (
                  <p key={line} className="flex items-start gap-2 py-1 text-[11.5px] leading-5 text-[#8a8c85]">
                    <FiCheck className="mt-0.5 shrink-0 text-[10px] text-[#c8ff3d]" />
                    {line}
                  </p>
                ))}
              </div>
            </div>

            {/* ── Right: sign-in ───────────────────────────── */}
            <div className="p-6 sm:p-8 lg:p-10">
              <p className="font-mono text-[9px] font-bold uppercase tracking-[.2em] text-[#c8ff3d]">
                Identity Verification
              </p>
              <h2 className="mt-3 font-display text-[26px] font-black uppercase leading-[1] tracking-[-.03em] text-[#f4f4f2]">
                Sign in to continue
              </h2>
              <p className="mt-3 text-[12.5px] leading-6 text-[#8a8c85]">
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
                className="mt-6 flex w-full items-center justify-center gap-3 border border-white/[.14] bg-[#12131a] px-5 py-3.5 font-mono text-[11px] font-bold uppercase tracking-[.14em] text-[#f4f4f2] transition-all hover:-translate-y-0.5 hover:border-[#c8ff3d]/50 hover:bg-[#171923] hover:shadow-[4px_4px_0_0_rgba(200,255,61,.15)]"
              >
                <FcGoogle className="text-lg" />
                {busy ? "Redirecting to Google…" : "Continue with Google"}
              </a>

              <div className="mt-6 border-t border-white/[.09] pt-5">
                <p className="flex items-start gap-2 text-[11px] leading-5 text-[#5c5e58]">
                  <FiLock className="mt-0.5 shrink-0 text-[12px] text-[#c8ff3d]/70" />
                  Secure Google sign-in. Only your verified email and basic public profile are used
                  for your player account.
                </p>
                <p className="mt-3 flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[.16em] text-[#5c5e58]">
                  <FiShield className="text-[11px]" /> Google protected · No password stored
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

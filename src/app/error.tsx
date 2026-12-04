"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FiAlertTriangle, FiArrowLeft, FiRefreshCw } from "react-icons/fi";
import { GridBackdrop } from "@/components/site-chrome";

/**
 * Route-level error boundary.
 *
 * Deliberately minimal: it must never depend on data, fonts or 3D code,
 * because those are exactly the things that break. If a single component
 * throws (a failed model loader, a bad API payload), the rest of the site
 * keeps working and the user gets a way out.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[route error]", error);
  }, [error]);

  // Never leak stack traces or internal messages to the visitor.
  const isDev = process.env.NODE_ENV === "development";

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-4 text-center">
      <GridBackdrop />
      <div className="relative w-full max-w-md">
        <div className="mx-auto grid h-14 w-14 place-items-center border border-[#ffab3d]/35 bg-[#ffab3d]/[.08]">
          <FiAlertTriangle className="text-xl text-[#ffab3d]" />
        </div>

        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[.16em] text-[#ffab3d]">
          Something went wrong
        </p>
        <h1 className="mt-2.5 font-display text-[clamp(1.7rem,5vw,2.4rem)] font-bold uppercase leading-[1.02] tracking-[-.01em] text-[#f2f2ef]">
          This section could not load
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-[13px] leading-6 text-[#8f918a]">
          The rest of the store is still working. Try this page again, or head back to the
          storefront and pick up where you left off.
        </p>

        {isDev && (
          <pre className="mt-4 max-h-32 overflow-auto border border-white/10 bg-[#0d0e13] p-3 text-left font-mono text-[10px] leading-4 text-[#ff8f8f]">
            {error.message}
          </pre>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <button onClick={() => reset()} className="btn-primary">
            <FiRefreshCw className="text-sm" /> Try again
          </button>
          <Link href="/" className="btn-outline">
            <FiArrowLeft className="text-sm" /> Back to store
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-[#5f625d]">
          <Link href="/accounts" className="transition-colors hover:text-[#5eead4]">Accounts</Link>
          <span aria-hidden>·</span>
          <Link href="/uc-purchase" className="transition-colors hover:text-[#5eead4]">UC store</Link>
          <span aria-hidden>·</span>
          <Link href="/contact" className="transition-colors hover:text-[#5eead4]">Support</Link>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useEffect } from "react";
import Link from "next/link";
import { GridBackdrop } from "@/components/site-chrome";

import { ArrowLeft, RefreshCw, TriangleAlert } from "lucide-react";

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
        <div className="mx-auto grid h-14 w-14 place-items-center border border-[var(--accent)]/35 bg-[var(--accent)]/[.08]">
          <TriangleAlert className="text-xl text-[var(--accent)]" />
        </div>

        <p className="mt-5 text-[11px] font-semibold text-[var(--accent)]">
          Something went wrong
        </p>
        <h1 className="mt-2.5 font-sans text-[clamp(1.7rem,5vw,2.4rem)] font-bold leading-[1.02] tracking-[-.01em] text-[var(--text)]">
          This section could not load
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-[13px] leading-6 text-[var(--text-muted)]">
          The rest of the store is still working. Try this page again, or head back to the
          storefront and pick up where you left off.
        </p>

        {isDev && (
          <pre className="glass relative mt-4 max-h-32 overflow-auto border border-black/10 p-3 text-left text-[11px] leading-4 text-[var(--accent)]">
            {error.message}
          </pre>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <button onClick={() => reset()} className="btn-primary">
            <RefreshCw className="text-sm" /> Try again
          </button>
          <Link href="/" className="btn-outline">
            <ArrowLeft className="text-sm" /> Back to store
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-[var(--text-faint)]">
          <Link href="/accounts" className="transition-colors hover:text-[var(--accent)]">Accounts</Link>
          <span aria-hidden>·</span>
          <Link href="/uc-purchase" className="transition-colors hover:text-[var(--accent)]">UC store</Link>
          <span aria-hidden>·</span>
          <Link href="/contact" className="transition-colors hover:text-[var(--accent)]">Support</Link>
        </div>
      </div>
    </main>
  );
}

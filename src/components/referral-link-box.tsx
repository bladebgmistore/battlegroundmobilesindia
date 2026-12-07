"use client";

import { useState, useSyncExternalStore } from "react";
import { copyToClipboard } from "@/lib/clipboard";
import { referralLinkPath } from "@/lib/referral-config";

import { Check, Copy, MessageCircle } from "lucide-react";

const subscribeToNothing = () => () => undefined;
const readOrigin = () => window.location.origin;
const serverOrigin = () => "";

/**
 * The shareable Refer & Earn link with a COPY button and a WhatsApp share.
 * The origin is read from the browser, so the link always uses the visitor's domain.
 */
export function ReferralLinkBox({ code, variant = "light" }: { code: string; variant?: "light" | "dark" }) {
  const origin = useSyncExternalStore(subscribeToNothing, readOrigin, serverOrigin);
  const [copied, setCopied] = useState(false);

  const link = `${origin}${referralLinkPath(code)}`;
  const shareText = `Join the Battleground Official India Store with my referral link and get the best BGMI deals: ${link}`;
  const dark = variant === "dark";

  const copy = async () => {
    if (await copyToClipboard(link)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-3">
      <div className={`flex flex-col gap-2 rounded-2xl border p-2 sm:flex-row ${dark ? "border-black/25 bg-black/[.04]" : "border-black/[.1] bg-black/[.045]"}`}>
        <input
          readOnly
          aria-label="Your referral link"
          value={link}
          onFocus={(event) => event.currentTarget.select()}
          className={`min-w-0 flex-1 rounded-2xl bg-transparent px-3 py-2.5 text-sm font-semibold outline-none ${dark ? "text-[var(--text)] placeholder:text-[var(--text-muted)]" : "text-[var(--text)]"}`}
        />
        <button
          type="button"
          onClick={copy}
          className={`flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-semibold transition ${
 dark ? "bg-black/[.045] text-[var(--accent)] hover:bg-[var(--accent)]/[.08]" : "btn-primary !py-2.5"
 }`}
        >
          {copied ? <Check /> : <Copy />} {copied ? "COPIED" : "COPY LINK"}
        </button>
      </div>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-2 text-xs font-semibold ${dark ? "text-[var(--text)] hover:text-[var(--accent)]" : "text-[var(--accent)] hover:text-[var(--text-soft)]"}`}
      >
        <MessageCircle className="text-base" /> SHARE ON WHATSAPP
      </a>
    </div>
  );
}

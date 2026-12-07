"use client";

import { motion } from "framer-motion";
import { GridBackdrop, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { AcmeHero } from "@/components/ui/acme-hero";
import { useStoreSettings } from "@/lib/use-store-settings";

import { ArrowUpRight, Check, MessageCircle } from "lucide-react";

type InfoKind = "how" | "terms" | "refund";

const rules = [
  "Payment is completed before the delivery process begins.",
  "Account ID & password login details are shared in your order section after the payment is confirmed.",
  "UC is credited to your account within 10–15 minutes of payment confirmation.",
  "Account ownership transfers after delivery is confirmed by both parties.",
];

export default function InfoPage({ kind }: { kind: InfoKind }) {
  const isHow = kind === "how";
  const isTerms = kind === "terms";
  const eyebrow = isHow ? "Buying Guide" : isTerms ? "Terms & Conditions" : "Refund Policy";
  const index = isHow ? "08" : isTerms ? "09" : "10";
  const title = isHow
    ? "A simple, guided buying flow."
    : isTerms
      ? "Terms for a fair, transparent marketplace."
      : "Refund expectations, stated clearly.";
  const copy = isHow
    ? "Choose your item, complete the payment, and receive your account or UC from your order section. Here is exactly how it works."
    : isTerms
      ? "Please review these conditions before beginning a purchase. They protect both buyers and the marketplace team."
      : "Digital goods require a precise policy. Please read this information before you make a payment.";

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main>
        <AcmeHero
          title={title}
          subtitle={copy}
          links={[
            { label: "How to buy", href: "/how-to-buy" },
            { label: "Terms", href: "/terms" },
            { label: "Refunds", href: "/refund-policy" },
            { label: "Support", href: "/support" },
          ]}
          primaryAction={{ label: "Browse accounts", href: "/accounts" }}
          secondaryAction={{ label: "Buy UC", href: "/uc" }}
          previewAlt={`${eyebrow} overview`}
          showPreview={false}
        />
        {isHow && <HowContent />}
        {isTerms && <TermsContent />}
        {kind === "refund" && <RefundContent />}
      </main>
      <SiteFooter />
    </>
  );
}

/* How to buy: a plain vertical flow, no step counters */
function HowContent() {
  const steps: [string, string][] = [
    ["Select your product", "Browse the store and choose the account or UC package that suits your game."],
    ["Tap checkout", "Select the item you want and press the Checkout button to open the secure checkout."],
    ["Complete payment", "Fill in your details and complete the payment. Your order is saved and shown in your account immediately."],
    ["Receive it in your order section", "For accounts, your ID and password are shared in your order section once payment is confirmed. For UC, the credit lands within 10 to 15 minutes."],
  ];

  return (
    <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 lg:px-10">
      <div className="grid gap-8 lg:grid-cols-[.6fr_1.4fr] lg:gap-12">
        <div>
          <div className="wm-eyebrow">Process</div>
          <p className="mt-4 max-w-xs text-[13px] leading-6 text-[var(--text-muted)]">
            Four steps from selection to delivery. No hidden stages, no offline negotiation.
          </p>
        </div>

        <div className="border-t border-black/[.09]">
          {steps.map(([heading, body], i) => (
            <motion.div
              key={heading}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: i * 0.06, ease: [0.2, 0.7, 0.3, 1] }}
              className="group border-b border-black/[.09] py-6 transition-colors hover:bg-white/[.72]"
            >
              <h2 className="text-[16px] font-semibold leading-[1.2] tracking-[-.015em] text-[var(--text)]">
                {heading}
              </h2>
              <p className="mt-2 max-w-xl text-[13px] leading-6 text-[var(--text-muted)]">{body}</p>
            </motion.div>
          ))}
        </div>
      </div>
      <Rules />
    </section>
  );
}

/* ── Terms: legal doc with numbered clauses ─────────────────────── */
function TermsContent() {
  return (
    <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 lg:px-10">
      <div className="grid gap-8 lg:grid-cols-[.6fr_1.4fr] lg:gap-12">
        <div>
          <div className="wm-eyebrow">Clauses</div>
          <p className="mt-4 max-w-xs text-[13px] leading-6 text-[var(--text-muted)]">
            Five clauses covering marketplace status, listing accuracy, buyer obligations, delivery
            and conduct.
          </p>
        </div>

        <div className="border-t border-black/[.09]">
          {[
            ["Independent marketplace", "Battleground Official India Store is an independent BGMI digital marketplace. It is not affiliated with, endorsed by, or sponsored by Krafton or BGMI."],
            ["Product information", "Listings are provided with material inventory details. Buyers should read a listing and clarify any concerns with support before payment."],
            ["Buyer responsibility", "Buyers must provide accurate contact details, protect their personal security details, and follow the handover instructions shared by support."],
            ["Delivery confirmation", "The delivery process is treated as completed after the buyer has been provided the agreed product and confirms the delivery flow."],
            ["Acceptable conduct", "Threatening, abusive, fraudulent, or deceptive behavior may result in a request being declined and access to support being restricted."],
          ].map(([h, b], i) => (
            <motion.article
              key={h}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="border-b border-black/[.09] py-5"
            >
              <div>
                <h2 className="font-sans text-[15px] font-bold tracking-[-.024em] text-[var(--text)]">{h}</h2>
                <p className="mt-1.5 text-[12.5px] leading-6 text-[var(--text-muted)]">{b}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
      <Rules />
    </section>
  );
}

/* ── Refund ──────────────────────────────────────────────────────── */
function RefundContent() {
  return (
    <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6 lg:px-10">
      <div className="relative overflow-hidden border border-[var(--danger)]/25 bg-black/[.045] p-6 sm:p-8">
        <span className="absolute -left-px -top-px h-4 w-4 border-l border-t border-[var(--danger)]" />
        <span className="absolute inset-0 bg-[linear-gradient(115deg,rgba(192, 57, 43,.06),transparent_55%)]" />
        <div className="relative">
          <p className="font-mono text-[11px] font-medium text-[var(--danger)]">
            Digital goods policy
          </p>
          <h2 className="mt-3 max-w-2xl font-sans text-[clamp(1.5rem,3.4vw,2.3rem)] font-semibold leading-[1.04] tracking-[-.038em] text-[var(--text)]">
            No refund after successful delivery.
          </h2>
          <p className="mt-3 max-w-2xl text-[13px] leading-6 text-[var(--text-muted)]">
            Because products are digital and account ownership can transfer immediately, we cannot
            reverse a completed delivery. Please inspect the listing and ask support any questions
            before making payment.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {[
          ["Before delivery", "If a confirmed item becomes unavailable before delivery, our support team will offer an alternative option or discuss the appropriate resolution."],
          ["Record the process", "We strongly recommend a continuous screen recording during account handover. It provides useful evidence for all parties."],
        ].map(([h, b], i) => (
          <article key={h} className="bg-black/[.04] backdrop-blur-xl p-5">
            <p className="font-mono text-[11px] font-medium text-[var(--text-faint)]">
              {String(i + 1).padStart(2, "0")}
            </p>
            <h2 className="mt-2 font-sans text-[15px] font-bold tracking-[-.024em] text-[var(--text)]">
              {h}
            </h2>
            <p className="mt-2 text-[12.5px] leading-6 text-[var(--text-muted)]">{b}</p>
          </article>
        ))}
      </div>

      <Rules />
    </section>
  );
}

/* ── Shared rules block ──────────────────────────────────────────── */
function Rules() {
  const { whatsapp, whatsappEnabled } = useStoreSettings();

  return (
    <div className="mt-12 bg-black/[.04] backdrop-blur-xl">
      <div className="border-b border-black/[.09] px-5 py-2.5">
        <div className="wm-eyebrow">
          <span className="text-[var(--text-muted)]">R</span>
          Important rules
        </div>
      </div>
      <div className="grid divide-y divide-black/[.09] md:grid-cols-2 md:divide-x md:divide-y-0">
        {rules.map((rule, i) => (
          <p
            key={rule}
            className={`flex items-start gap-2.5 px-5 py-4 text-[12.5px] leading-5 text-[var(--text-muted)] ${
 i > 1 ? "md:border-t md:border-black/[.09]" : ""
 } ${i === 2 ? "md:border-l-0" : ""}`}
          >
            <Check className="mt-0.5 shrink-0 text-[11px] text-[var(--accent)]" />
            {rule}
          </p>
        ))}
      </div>
      {whatsappEnabled && whatsapp && (
        <div className="border-t border-black/[.09] px-5 py-3.5">
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 text-[11px] font-semibold text-[var(--accent)] transition-colors hover:text-[var(--text)]"
          >
            <MessageCircle className="text-[13px]" /> Ask support a question
            <ArrowUpRight className="text-[11px] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      )}
    </div>
  );
}

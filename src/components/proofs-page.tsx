"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { GridBackdrop, PageTitle, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { formatINR } from "@/lib/store-data";
import { PROOF_SEED, proofImageFor } from "@/lib/proof-seed";
import { PLACEHOLDER_PROOF_IMAGE, type Proof } from "@/lib/proof-shared";

import { Calendar, CircleCheck, Clock, Eye, ShieldCheck, User, X } from "lucide-react";

/**
 * Offline fallback — the pre-loaded deliveries straight from
 * src/lib/proof-seed.ts. Used only when the database cannot be reached, so the
 * page still shows real product titles & prices instead of an empty state.
 */
const FALLBACK_PROOFS: Proof[] = PROOF_SEED.map((seed, index) => ({
  id: `seed-${index}`,
  customerName: seed.customerName,
  orderCode: seed.orderCode,
  productTitle: seed.productTitle,
  amount: seed.amount,
  proofImage: proofImageFor(seed.orderCode),
  isActive: true,
  deliveredAt: new Date(seed.deliveredAt).toISOString(),
  sortOrder: seed.sortOrder,
  createdAt: null,
  updatedAt: null,
}));

/** Shown when a proof has no uploaded image yet. */


const deliveredLabel = (iso: string | null) => {
  if (!iso) return "Recently delivered";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently delivered";
  return `Delivered ${date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`;
};

const cardVariants = {
  hidden: { opacity: 0, y: 26, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring" as const, stiffness: 220, damping: 24 },
  },
};

/**
 * Public "Customer Proofs / Order Deliveries" page.
 *
 * Responsive grid of verified delivery cards — each card shows the proof
 * image/invoice, the customer name, the random order id (#ORD-xxxx), the
 * exact product title and the amount paid (₹). Data comes live from
 * GET /api/proofs, so anything the admin publishes appears here instantly.
 */
export default function ProofsPage() {
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [lightbox, setLightbox] = useState<Proof | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/proofs?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("failed"))))
      .then((data: { proofs?: Proof[]; databaseOnline?: boolean }) => {
        if (!alive) return;
        setProofs(Array.isArray(data?.proofs) ? data.proofs : []);
        setOffline(data?.databaseOnline === false);
      })
      .catch(() => {
        if (!alive) return;
        setProofs(FALLBACK_PROOFS);
        setOffline(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const totalPaid = useMemo(() => proofs.reduce((sum, proof) => sum + proof.amount, 0), [proofs]);

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main>
        <PageTitle
          eyebrow="100% VERIFIED DELIVERIES"
          title="Customer Proofs"
          copy="Real orders delivered to real players. Every card below is a completed BGMI account or UC delivery — published only after the handover was confirmed."
        />

        {/* Trust strip */}
        <section className="mx-auto max-w-[1400px] px-5 pb-10 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: CircleCheck, label: "VERIFIED ORDERS", value: loading ? "…" : `${proofs.length}+`, sub: "Deliveries published" },
              { icon: ShieldCheck, label: "SECURE HANDOVERS", value: "100%", sub: "Guided & recorded" },
              { icon: Clock, label: "VALUE DELIVERED", value: loading ? "…" : formatINR(totalPaid), sub: "Across published proofs" },
            ].map(({ icon: Icon, label, value, sub }) => (
              <div key={label} className="premium-card flex items-center gap-4 p-5" data-aos="fade-up">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[var(--accent)]/[.08] text-xl text-[var(--accent)]">
                  <Icon />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[var(--text-muted)]">{label}</p>
                  <p className="mt-0.5 truncate text-xl font-semibold tracking-[-.03em] text-[var(--text)]">{value}</p>
                  <p className="text-[11px] font-medium text-[var(--text-faint)]">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Proofs grid */}
        <section className="mx-auto max-w-[1400px] px-5 pb-8 lg:px-8">
          {loading && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="premium-card overflow-hidden rounded-2xl">
                  <div className="aspect-[4/3] animate-pulse bg-black/[.045]" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-2/3 animate-pulse rounded-xl bg-black/[.045]" />
                    <div className="h-3 w-full animate-pulse rounded-xl bg-black/[.045]" />
                    <div className="h-3 w-5/6 animate-pulse rounded-xl bg-black/[.045]" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && offline && (
            <div className="mb-5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-4 py-3 text-xs font-bold text-[var(--accent)]">
              Live database is unreachable right now — showing the pre-loaded deliveries. Reconnect the database to see admin-published proofs.
            </div>
          )}

          {!loading && !offline && proofs.length === 0 && (
            <div className="premium-card p-10 text-center">
              <p className="text-sm font-semibold text-[var(--text)]">No proofs published yet.</p>
              <p className="mt-2 text-xs text-[var(--text-muted)]">Verified deliveries will appear here as soon as orders are completed.</p>
            </div>
          )}

          {!loading && !offline && proofs.length > 0 && (
            <motion.div
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {proofs.map((proof) => (
                <motion.article key={proof.id} variants={cardVariants} className="premium-card gaming-card group flex flex-col overflow-hidden rounded-2xl">
                  {/* Proof image / invoice */}
                  <button
                    type="button"
                    onClick={() => setLightbox(proof)}
                    className="relative aspect-[4/3] overflow-hidden bg-black/[.045] text-left"
                    aria-label={`View proof image for order ${proof.orderCode}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={proof.proofImage || PLACEHOLDER_PROOF_IMAGE}
                      alt={`Delivery proof for ${proof.orderCode}`}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-2xl bg-[var(--accent)] px-2 py-1 text-[11px] font-semibold text-[var(--text-soft)] shadow">
                      <CircleCheck /> VERIFIED
                    </span>
                    <span className="absolute right-3 top-3 rounded-2xl bg-black/[.075] px-2 py-1 text-[11px] font-semibold text-[var(--accent)] shadow">
                      {proof.orderCode}
                    </span>
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-2xl bg-black/80 px-2 py-1 text-[11px] font-medium text-[var(--text-soft)]">
                      <Eye /> VIEW PROOF
                    </span>
                  </button>

                  {/* Card details */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text)]">
                        <User className="text-[var(--accent)]" /> {proof.customerName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-muted)]">
                        <Calendar className="text-[var(--text-faint)]" /> {deliveredLabel(proof.deliveredAt)}
                      </span>
                    </div>
                    <h3 className="mt-3 line-clamp-2 min-h-[40px] text-[13px] font-semibold leading-5 text-[var(--text)]">
                      {proof.productTitle}
                    </h3>
                    <div className="mt-auto flex items-end justify-between border-t border-black/[.1] pt-4">
                      <div>
                        <p className="text-[11px] font-semibold text-[var(--text-faint)]">AMOUNT PAID</p>
                        <p className="mt-0.5 text-lg font-semibold tracking-[-.02em] text-[var(--accent)]">{formatINR(proof.amount)}</p>
                      </div>
                      <span className="rounded-2xl bg-[var(--accent)]/[.08] px-2 py-1 text-[11px] font-semibold text-[var(--accent)]">
                        {proof.orderCode}
                      </span>
                    </div>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          )}
        </section>

        {/* Reassurance CTA */}
        <section className="mx-auto max-w-[1400px] px-5 py-16 lg:px-8">
          <div data-aos="zoom-in" className="premium-card px-7 py-10 text-center sm:px-12">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[var(--accent)]/[.08] text-2xl text-[var(--accent)]">
              <ShieldCheck />
            </span>
            <h2 className="mt-5 text-3xl font-semibold tracking-[-.045em] text-[var(--text)]">Your order could be next.</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[var(--text-muted)]">
              Every delivery on this page was completed with a guided, secure handover. Browse the store and get the same experience.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <a href="/accounts" className="btn-primary">EXPLORE ACCOUNTS</a>
              <a href="/uc-purchase" className="btn-outline">EXPLORE UC PACKAGES</a>
            </div>
          </div>
        </section>
      </main>

      {/* Proof image lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(event) => event.stopPropagation()}
              className="glass relative max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-black/20 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close"
                className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-2xl bg-black/50 text-[var(--text-soft)] transition hover:bg-black/70"
              >
                <X />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightbox.proofImage || PLACEHOLDER_PROOF_IMAGE}
                alt={`Delivery proof for ${lightbox.orderCode}`}
                className="max-h-[70vh] w-full object-contain"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 px-5 py-4 text-[var(--text-soft)]">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{lightbox.customerName} · {lightbox.productTitle}</p>
                  <p className="mt-0.5 text-[11px] font-bold text-[var(--text-muted)]">{deliveredLabel(lightbox.deliveredAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-[var(--text-soft)]">{lightbox.orderCode}</p>
                  <p className="mt-0.5 text-lg font-semibold text-[var(--accent)]">{formatINR(lightbox.amount)}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SiteFooter />
    </>
  );
}

"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { GridBackdrop, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { ReferralLinkBox } from "@/components/referral-link-box";
import { StatusChip, formatDateTime, formatPoints, formatSignedPoints } from "@/components/referral-ui";
import type { ReferralDashboard } from "@/lib/referrals";

import { ArrowRight, Award, Gift, Link2, RefreshCw, ShoppingBag, Users } from "lucide-react";

type DashboardResponse = ReferralDashboard & { ok: true };

const STEPS = [
  {
    icon: Link2,
    title: "Share your link",
    copy: "Copy your referral link or share it on WhatsApp. Anyone who signs up through it is linked to you.",
  },
  {
    icon: ShoppingBag,
    title: "They buy, you earn",
    copy: "When a referred friend's order is confirmed, 20% of the amount they paid is credited to you as points.",
  },
  {
    icon: Award,
    title: "Redeem for UC",
    copy: "Spend your points in the Points Store to get UC delivered to your BGMI character ID.",
  },
];

/** Refer & Earn dashboard: referral link, totals, referred friends and points history. */
export default function ReferEarnPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/referrals", { cache: "no-store", credentials: "same-origin" });
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.ok) {
        setError(body?.error ?? "Could not load your referral dashboard.");
        return;
      }
      setData(body as DashboardResponse);
      setError("");
    } catch {
      setError("Network error. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Deferred like the other admin panels, so the first fetch never runs inside the effect body.
    const id = setTimeout(() => void load(), 0);
    return () => clearTimeout(id);
  }, [load]);

  const refresh = () => {
    setLoading(true);
    void load();
  };

  const stats = data?.stats;
  const pct = stats?.commissionPercent ?? 20;

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-5 py-12 lg:px-8 lg:py-16">
        {/* ── Hero: link + call to action ─────────────────────────── */}
        <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--accent)] via-[var(--accent)] to-[var(--bg-2)] p-7 text-[#FFFFFF] shadow-lg lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
            <div>
              <p className="text-[11px] font-semibold text-[var(--accent)]">REFER &amp; EARN</p>
              <h1 className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Invite friends. Earn {pct}% in points.</h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--text)]">
                Every purchase your friends confirm earns you {pct}% of the amount they paid, credited automatically as points.
                Spend points on UC in the Points Store.
              </p>
              <Link
                href="/rewards"
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-black/[.045] px-5 py-3 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/[.08]"
              >
                REDEEM IN POINTS STORE <ArrowRight />
              </Link>
            </div>

            <div className="glass relative rounded-2xl border border-black/20 p-5">
              <p className="text-[11px] font-semibold text-[var(--text-soft)]">YOUR REFERRAL LINK</p>
              {data?.referralCode ? (
                <div className="mt-3 space-y-4">
                  <ReferralLinkBox code={data.referralCode} variant="dark" />
                  <p className="text-xs text-[var(--text-soft)]">
                    Your code: <span className="font-semibold text-[#FFFFFF]">{data.referralCode}</span>
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-[var(--text)]">{loading ? "Loading your link…" : error || "Your link is not available yet."}</p>
              )}
            </div>
          </div>
        </section>

        {error && data === null && !loading && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-4 py-3 text-xs font-bold text-[var(--accent)]">
            <span>{error}</span>
            <button onClick={refresh} className="inline-flex items-center gap-1 rounded-2xl border border-[var(--accent)] px-3 py-1.5 text-[11px] font-semibold">
              <RefreshCw /> TRY AGAIN
            </button>
          </div>
        )}

        {/* ── Totals ───────────────────────────────────────────────── */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total referrals", value: stats?.totalReferrals ?? 0, sub: "friends who signed up", icon: Users },
            { label: "Friends who bought", value: stats?.purchasingReferrals ?? 0, sub: "with a confirmed order", icon: ShoppingBag },
            { label: "Points earned", value: stats?.totalEarnedPoints ?? 0, sub: "lifetime commission", icon: Gift },
            { label: "Available points", value: stats?.availablePoints ?? 0, sub: `${formatPoints(stats?.redeemedPoints ?? 0)} redeemed so far`, icon: Award },
          ].map(({ label, value, sub, icon: Icon }) => (
            <article key={label} className="rounded-2xl bg-black/[.04] backdrop-blur-xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[var(--text-muted)]">{label}</p>
                <Icon className="text-lg text-[var(--accent)]" />
              </div>
              <p className="mt-4 text-3xl font-semibold tracking-[-.04em] text-[var(--text)]">{formatPoints(value)}</p>
              <p className="mt-1 text-[11px] font-semibold text-[var(--text-muted)]">{sub}</p>
            </article>
          ))}
        </section>

        {/* ── How it works ─────────────────────────────────────────── */}
        <section className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, copy }, index) => (
            <article key={title} className="rounded-2xl bg-black/[.04] backdrop-blur-xl p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--accent)]/[.08] text-[var(--accent)]">
                  <Icon />
                </span>
                <span className="text-[11px] font-semibold text-[var(--text-faint)]">STEP {index + 1}</span>
              </div>
              <p className="mt-4 text-sm font-semibold text-[var(--text)]">{title}</p>
              <p className="mt-2 text-xs leading-5 text-[var(--text-muted)]">{copy}</p>
            </article>
          ))}
        </section>

        {/* ── Referred friends ─────────────────────────────────────── */}
        <section className="mt-8 overflow-hidden rounded-2xl bg-black/[.04] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-[var(--bg)] p-5">
            <h2 className="flex items-center gap-2 font-semibold text-[var(--text)]">
              <Users className="text-[var(--accent)]" /> Your referrals
            </h2>
            <span className="text-[11px] font-bold text-[var(--text-muted)]">{data?.referrals.length ?? 0} SHOWN</span>
          </div>
          {!data || data.referrals.length === 0 ? (
            <p className="p-8 text-center text-sm text-[var(--text-muted)]">
              {loading ? "Loading…" : "No referrals yet. Share your link to invite your first friend."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-black/[.045] text-[11px] font-semibold text-[var(--text-muted)]">
                  <tr>
                    <th className="px-5 py-3">Friend</th>
                    <th className="px-5 py-3">Joined</th>
                    <th className="px-5 py-3">Purchases</th>
                    <th className="px-5 py-3 text-right">Points earned</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--bg)]">
                  {data.referrals.map((friend) => (
                    <tr key={friend.id} className="hover:bg-white/[.72]">
                      <td className="px-5 py-3">
                        <p className="font-bold text-[var(--text)]">{friend.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">{friend.maskedEmail}</p>
                      </td>
                      <td className="px-5 py-3 text-xs text-[var(--text-muted)]">{formatDateTime(friend.joinedAt)}</td>
                      <td className="px-5 py-3 text-xs font-bold text-[var(--text-soft)]">{friend.purchases}</td>
                      <td className="px-5 py-3 text-right font-semibold text-emerald-400">{formatSignedPoints(friend.earnedPoints)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ── Points history ───────────────────────────────────────── */}
        <section className="mt-8 overflow-hidden rounded-2xl bg-black/[.04] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-[var(--bg)] p-5">
            <h2 className="flex items-center gap-2 font-semibold text-[var(--text)]">
              <Award className="text-[var(--accent)]" /> Points history
            </h2>
            <button onClick={refresh} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)]">
              <RefreshCw className={loading ? "animate-spin" : ""} /> REFRESH
            </button>
          </div>
          {!data || data.history.length === 0 ? (
            <p className="p-8 text-center text-sm text-[var(--text-muted)]">
              {loading ? "Loading…" : "No points activity yet. Commissions and redemptions will appear here."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-black/[.045] text-[11px] font-semibold text-[var(--text-muted)]">
                  <tr>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Activity</th>
                    <th className="px-5 py-3">Details</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--bg)]">
                  {data.history.map((item) => (
                    <tr key={`${item.kind}-${item.id}`} className="hover:bg-white/[.72]">
                      <td className="whitespace-nowrap px-5 py-3 text-xs text-[var(--text-muted)]">{formatDateTime(item.createdAt)}</td>
                      <td className="px-5 py-3 font-bold text-[var(--text)]">{item.title}</td>
                      <td className="px-5 py-3 text-xs text-[var(--text-muted)]">{item.detail}</td>
                      <td className="px-5 py-3"><StatusChip status={item.status} /></td>
                      <td
                        className={`px-5 py-3 text-right font-semibold ${
 item.points > 0 ? "text-emerald-400" : item.points < 0 ? "text-[var(--text)]" : "text-[var(--text-faint)] line-through"
 }`}
                      >
                        {formatSignedPoints(item.points)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="mt-8 text-center text-[11px] leading-5 text-[var(--text-faint)]">
          Commission is credited when an order is confirmed as paid. If the order is cancelled, its commission is reversed.
          Points are not cash and are redeemed only through the Points Store.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}

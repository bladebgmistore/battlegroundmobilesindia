"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GridBackdrop, SiteHeader } from "@/components/site-chrome";

import { ArrowRight, CircleCheck, LayoutGrid, LogOut, Mail, Package, ShieldCheck, ShoppingBag, User } from "lucide-react";

export type DashboardUser = {
  name: string;
  email: string;
  picture: string | null;
  role: string;
  isOwner: boolean;
  /** owner / admin / manager / moderator → can open /admin. */
  adminAccess?: boolean;
};

type Order = { id: string; orderCode: string; productName: string; amount: number; status: string; createdAt: string };

const QUICK_LINKS = [
  { href: "/", label: "Browse store", copy: "Accounts, UC packs, X-Suits and super cars.", icon: ShoppingBag },
  { href: "/accounts", label: "BGMI accounts", copy: "Verified accounts ready for instant delivery.", icon: LayoutGrid },
  { href: "/uc-purchase", label: "Buy UC", copy: "Top up Unknown Cash at the best price.", icon: Package },
  { href: "/account", label: "My orders", copy: "Track every order and download invoices.", icon: Package },
];

export default function UserDashboard({ user, forbidden }: { user: DashboardUser; forbidden?: boolean }) {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetch("/api/account/orders", { cache: "no-store", credentials: "same-origin" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setOrders(data?.orders?.slice(0, 5) ?? []))
      .catch(() => undefined);
  }, []);

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-5 py-12 lg:px-8 lg:py-16">
        {forbidden && (
          <p className="mb-6 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-4 py-3 text-xs font-bold text-[var(--accent)]">
            That area is restricted to the store owner.
          </p>
        )}

        {/* ── Profile card ─────────────────────────────────────────── */}
        <section className="premium-card flex flex-wrap items-center gap-6 rounded-2xl bg-black/[.04] backdrop-blur-xl p-7">
          {user.picture ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.picture}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="h-20 w-20 rounded-2xl object-cover ring-1 ring-black/[.08]"
            />
          ) : (
            <span className="grid h-20 w-20 place-items-center rounded-2xl bg-[var(--accent)]/[.08] text-2xl font-semibold text-[var(--accent)]">
              {user.name?.[0]?.toUpperCase() ?? "U"}
            </span>
          )}

          <div className="min-w-[200px] flex-1">
            <p className="text-[11px] font-bold text-[var(--accent)]">MY DASHBOARD</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-.04em] text-[var(--text)]">{user.name}</h1>
            <p className="mt-1 flex items-center gap-2 text-sm text-[var(--text-muted)]">
              <Mail className="text-[var(--accent)]" /> {user.email || "—"}
            </p>
            <p className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)]/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-400">
              <CircleCheck /> SIGNED IN WITH GOOGLE · {user.role.toUpperCase()}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {(user.adminAccess ?? user.isOwner) && (
              <Link
                href="/admin"
                className="btn-primary flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold"
              >
                <ShieldCheck /> OPEN ADMIN PANEL
              </Link>
            )}
            <a
              href="/auth/logout"
              className="btn-outline flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold"
            >
              <LogOut /> SIGN OUT
            </a>
          </div>
        </section>

        {/* ── Staff banner (owner / admin / manager / moderator) ──── */}
        {(user.adminAccess ?? user.isOwner) && (
          <section className="mt-6 rounded-2xl border border-[var(--accent)] bg-[var(--accent)] p-6 text-[var(--sheet)]">
            <p className="text-[11px] font-semibold text-[var(--text-soft)]">
              {user.role === "owner" ? "OWNER ACCESS" : `STAFF ACCESS · ${user.role.toUpperCase()}`}
            </p>
            <h2 className="mt-2 text-xl font-semibold">
              {user.role === "owner" ? "You are signed in as the store owner" : `You are on the store team as ${user.role}`}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--text)]">
              The admin panel gives you catalog management, order processing, site controls and the live visitor
              tracking log — every page view with user email, IP address and timestamp.
            </p>
            <Link
              href="/admin"
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-black/[.045] px-5 py-3 text-xs font-semibold text-[var(--accent)]"
            >
              GO TO ADMIN <ArrowRight />
            </Link>
          </section>
        )}

        {/* ── Quick links ──────────────────────────────────────────── */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_LINKS.map(({ href, label, copy, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group rounded-2xl border border-black/[.08] bg-black/[.04] backdrop-blur-xl p-5 transition hover:border-[var(--accent)]/40 hover:shadow-lg"
            >
              <Icon className="text-xl text-[var(--accent)]" />
              <p className="mt-3 text-sm font-semibold text-[var(--text)]">{label}</p>
              <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">{copy}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)]">
                OPEN <ArrowRight className="transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </section>

        {/* ── Recent orders ────────────────────────────────────────── */}
        <section className="mt-8 overflow-hidden rounded-2xl bg-black/[.04] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-[var(--bg)] p-5">
            <h2 className="flex items-center gap-2 font-semibold text-[var(--text)]">
              <User className="text-[var(--accent)]" /> Recent orders
            </h2>
            <Link href="/account" className="text-[11px] font-semibold text-[var(--accent)]">
              VIEW ALL
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="p-8 text-center text-sm text-[var(--text-muted)]">
              No orders yet — browse the store to place your first order.
            </p>
          ) : (
            <div className="divide-y divide-[var(--bg)]">
              {orders.map((order) => (
                <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="text-sm font-bold text-[var(--text)]">{order.productName}</p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      #{order.orderCode} · {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[var(--text)]">₹{order.amount}</p>
                    <p className="text-[11px] font-semibold text-[var(--accent)]">
                      {order.status.replace(/_/g, " ").toUpperCase()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

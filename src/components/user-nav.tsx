"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Award, ChevronDown, Gift, LayoutGrid, LogOut, Package, RefreshCw, ShieldCheck, LogIn } from "lucide-react";

type User = {
  id: string;
  name: string;
  email: string | null;
  picture: string | null;
  isOwner: boolean;
  role?: string;
  /** owner / admin / manager / moderator → can open /admin. */
  adminAccess?: boolean;
};

/**
 * Header account control.
 *
 * The homepage is public, so signed-out visitors see a "Login with Google"
 * button here; every other page redirects to /login first.
 */
export function UserNav() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/session", { credentials: "same-origin", cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (alive && data?.authenticated && data.user) setUser(data.user as User);
      } catch {
        // treat as logged out
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [pathname]);

  const close = () => setOpen(false);

  if (loading) {
    return (
      <span className="grid h-9 w-9 place-items-center rounded-2xl border border-black/[.08] text-[var(--text-faint)]">
        <RefreshCw className="animate-spin text-sm" />
      </span>
    );
  }

  if (!user) {
    // Signed-out visitor on public pages. Show the single Google sign-in action.
    return (
      <div className="hidden items-center gap-2 sm:flex">
        <Link
          href="/login?next=/dashboard"
          className="flex items-center gap-1.5 rounded-2xl border border-black/[.08] bg-black/[.04] backdrop-blur-xl px-3.5 py-2 text-xs font-semibold text-[var(--text)] shadow-sm transition hover:border-[var(--accent)]/40 hover:shadow-md"
        >
          <LogIn className="text-base" /> LOGIN
        </Link>
      </div>
    );
  }

  const initial = user.name?.[0]?.toUpperCase() ?? "U";

  return (
    <div className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-2xl border border-black/[.08] bg-black/[.04] backdrop-blur-xl px-3 py-2 text-xs font-bold text-[var(--text-soft)] transition hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
      >
        {user.picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.picture} alt="" referrerPolicy="no-referrer" className="h-6 w-6 rounded-2xl" />
        ) : (
          <span className="grid h-6 w-6 place-items-center rounded-2xl bg-[var(--accent)] text-[11px] font-semibold text-[var(--sheet)]">{initial}</span>
        )}
        <span className="max-w-[10rem] truncate">{user.name.split(" ")[0]}</span>
        <ChevronDown />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={close} />
          <div className="absolute right-0 z-40 mt-2 w-60 overflow-hidden rounded-2xl bg-black/[.04] backdrop-blur-xl shadow-xl">
            <div className="border-b border-[var(--bg)] px-4 py-3">
              <p className="text-sm font-semibold text-[var(--text)]">{user.name}</p>
              <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">{user.email}</p>
            </div>
            <Link href="/dashboard" onClick={close} className="flex items-center gap-3 px-4 py-3 text-sm text-[var(--text-soft)] hover:bg-white/[.72]">
              <LayoutGrid className="text-[var(--accent)]" /> My Dashboard
            </Link>
            <Link href="/account" onClick={close} className="flex items-center gap-3 px-4 py-3 text-sm text-[var(--text-soft)] hover:bg-white/[.72]">
              <Package className="text-[var(--accent)]" /> My Orders
            </Link>
            <Link href="/refer-earn" onClick={close} className="flex items-center gap-3 px-4 py-3 text-sm text-[var(--text-soft)] hover:bg-white/[.72]">
              <Gift className="text-[var(--accent)]" /> Refer &amp; Earn
            </Link>
            <Link href="/rewards" onClick={close} className="flex items-center gap-3 px-4 py-3 text-sm text-[var(--text-soft)] hover:bg-white/[.72]">
              <Award className="text-[var(--accent)]" /> Points Store
            </Link>
            {(user.adminAccess ?? user.isOwner) && (
              <Link href="/admin" onClick={close} className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-[var(--accent)] hover:bg-white/[.72]">
                <ShieldCheck /> Admin Panel
              </Link>
            )}
            <a href="/auth/logout" className="flex w-full items-center gap-3 border-t border-[var(--bg)] px-4 py-3 text-start text-sm text-[var(--danger)] hover:bg-red-500/10">
              <LogOut /> Sign Out
            </a>
          </div>
        </>
      )}
    </div>
  );
}

/** Compact account actions used inside the mobile menu. */
export function UserMobileAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    fetch("/api/auth/session", { credentials: "same-origin", cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (alive && data?.authenticated && data.user) setUser(data.user as User);
      })
      .catch(() => undefined)
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (loading) return null;

  if (!user) {
    return (
      <div className="mt-3 grid gap-2 border-t border-black/[.1] pt-4 lg:hidden">
        <Link href="/login?next=/dashboard" className="btn-primary flex items-center justify-center gap-2 py-3 text-xs font-semibold">
          <LogIn className="text-base" /> SIGN IN TO ACCOUNT
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-3 grid gap-2 border-t border-black/[.1] pt-4 lg:hidden">
      <Link href="/dashboard" className="btn-primary flex items-center justify-center gap-2 py-3 text-xs font-semibold">MY DASHBOARD</Link>
      <Link href="/account" className="btn-outline flex items-center justify-center gap-2 py-3 text-xs font-semibold">MY ORDERS</Link>
      <Link href="/refer-earn" className="btn-outline flex items-center justify-center gap-2 py-3 text-xs font-semibold">REFER &amp; EARN</Link>
      <Link href="/rewards" className="btn-outline flex items-center justify-center gap-2 py-3 text-xs font-semibold">POINTS STORE</Link>
      {(user.adminAccess ?? user.isOwner) && (
        <Link href="/admin" className="btn-outline flex items-center justify-center gap-2 py-3 text-xs font-semibold">ADMIN PANEL</Link>
      )}
      <a href="/auth/logout" className="btn-outline flex items-center justify-center gap-2 py-3 text-xs font-semibold !text-[var(--danger)]">SIGN OUT</a>
    </div>
  );
}

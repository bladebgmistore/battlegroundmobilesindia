"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FcGoogle } from "react-icons/fc";

import { Award, ChevronDown, Gift, LayoutGrid, LogOut, Package, RefreshCw, ShieldCheck } from "lucide-react";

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
      <span className="grid h-9 w-9 place-items-center rounded-[2px] border border-white/[.1] text-slate-500">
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
          className="flex items-center gap-1.5 rounded-[2px] border border-white/[.1] bg-[#161719] px-3.5 py-2 text-xs font-semibold tracking-[.08em] text-[#f2f2ef] shadow-sm transition hover:border-[#a3ff12]/40 hover:shadow-md"
        >
          <FcGoogle className="text-base" /> LOGIN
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
        className="flex items-center gap-2 rounded-[2px] border border-white/[.1] bg-[#161719] px-3 py-2 text-xs font-bold text-[#cbd5e1] transition hover:border-[#a3ff12]/40 hover:text-[#a3ff12]"
      >
        {user.picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.picture} alt="" referrerPolicy="no-referrer" className="h-6 w-6 rounded-[2px]" />
        ) : (
          <span className="grid h-6 w-6 place-items-center rounded-[2px] bg-[#a3ff12] text-[10px] font-semibold text-white">{initial}</span>
        )}
        <span className="max-w-[10rem] truncate">{user.name.split(" ")[0]}</span>
        <ChevronDown />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={close} />
          <div className="absolute right-0 z-40 mt-2 w-60 overflow-hidden rounded-[2px] border border-white/[.1] bg-[#161719] shadow-xl">
            <div className="border-b border-[#161719] px-4 py-3">
              <p className="text-sm font-semibold text-[#f2f2ef]">{user.name}</p>
              <p className="mt-0.5 truncate text-xs text-slate-400">{user.email}</p>
            </div>
            <Link href="/dashboard" onClick={close} className="flex items-center gap-3 px-4 py-3 text-sm text-[#cbd5e1] hover:bg-[#1c1c1e]">
              <LayoutGrid className="text-[#a3ff12]" /> My Dashboard
            </Link>
            <Link href="/account" onClick={close} className="flex items-center gap-3 px-4 py-3 text-sm text-[#cbd5e1] hover:bg-[#1c1c1e]">
              <Package className="text-[#a3ff12]" /> My Orders
            </Link>
            <Link href="/refer-earn" onClick={close} className="flex items-center gap-3 px-4 py-3 text-sm text-[#cbd5e1] hover:bg-[#1c1c1e]">
              <Gift className="text-[#a3ff12]" /> Refer &amp; Earn
            </Link>
            <Link href="/rewards" onClick={close} className="flex items-center gap-3 px-4 py-3 text-sm text-[#cbd5e1] hover:bg-[#1c1c1e]">
              <Award className="text-[#a3ff12]" /> Points Store
            </Link>
            {(user.adminAccess ?? user.isOwner) && (
              <Link href="/admin" onClick={close} className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-[#a3ff12] hover:bg-[#1c1c1e]">
                <ShieldCheck /> Admin Panel
              </Link>
            )}
            <a href="/auth/logout" className="flex w-full items-center gap-3 border-t border-[#161719] px-4 py-3 text-start text-sm text-[#f87171] hover:bg-red-500/10">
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
      <div className="mt-3 grid gap-2 border-t border-white/[.1] pt-4 lg:hidden">
        <Link href="/login?next=/dashboard" className="btn-primary flex items-center justify-center gap-2 py-3 text-xs font-semibold tracking-[.12em]">
          <FcGoogle className="text-base" /> SIGN IN TO ACCOUNT
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-3 grid gap-2 border-t border-white/[.1] pt-4 lg:hidden">
      <Link href="/dashboard" className="btn-primary flex items-center justify-center gap-2 py-3 text-xs font-semibold tracking-[.12em]">MY DASHBOARD</Link>
      <Link href="/account" className="btn-outline flex items-center justify-center gap-2 py-3 text-xs font-semibold tracking-[.12em]">MY ORDERS</Link>
      <Link href="/refer-earn" className="btn-outline flex items-center justify-center gap-2 py-3 text-xs font-semibold tracking-[.12em]">REFER &amp; EARN</Link>
      <Link href="/rewards" className="btn-outline flex items-center justify-center gap-2 py-3 text-xs font-semibold tracking-[.12em]">POINTS STORE</Link>
      {(user.adminAccess ?? user.isOwner) && (
        <Link href="/admin" className="btn-outline flex items-center justify-center gap-2 py-3 text-xs font-semibold tracking-[.12em]">ADMIN PANEL</Link>
      )}
      <a href="/auth/logout" className="btn-outline flex items-center justify-center gap-2 py-3 text-xs font-semibold tracking-[.12em] !text-[#f87171]">SIGN OUT</a>
    </div>
  );
}

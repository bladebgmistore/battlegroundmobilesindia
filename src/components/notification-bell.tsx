"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { Bell, Check, CircleCheck, MessageSquare, Package, Radio } from "lucide-react";

export type UserNotification = {
  id: string;
  type: "order_update" | "support_reply" | "announcement" | string;
  badge: string | null;
  title: string;
  body: string | null;
  link: string | null;
  orderId: string | null;
  ticketId: string | null;
  createdAt: string;
  isRead: boolean;
};

const TYPE_META: Record<string, { label: string; className: string; icon: typeof Bell }> = {
  order_update: { label: "ORDER", className: "bg-[var(--accent)]/[.08] text-[var(--accent)]", icon: Package },
  support_reply: { label: "SUPPORT", className: "bg-[var(--bg-2)] text-[var(--accent)]", icon: MessageSquare },
  announcement: { label: "NEWS", className: "bg-[var(--bg-2)] text-[var(--accent)]", icon: Radio },
};

const BADGE_META: Record<string, string> = {
  "General": "bg-[var(--bg-2)] text-[var(--text-muted)]",
  "Offer": "bg-[var(--accent)]/12 text-[var(--accent)]",
  "Urgent Maintenance": "bg-[var(--danger)]/12 text-[var(--danger)]",
  "Update": "bg-black/[.06] text-[var(--text-soft)]",
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

/**
 * Header notification bell — the user Notification Center.
 *
 * Shows a red unread badge, and a dropdown with order status updates, unread
 * support chat alerts and admin announcements. "Mark all as read" clears the
 * badge; clicking a notification jumps to the related order / chat page.
 * Polls every 8s so new alerts appear live. Hidden for signed-out visitors.
 */
export function NotificationBell() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Lightweight badge poll.
  const pollCount = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications?count=1", { cache: "no-store", credentials: "same-origin" });
      if (res.status === 401) {
        setSignedIn(false);
        return;
      }
      const data = await res.json().catch(() => null);
      if (res.ok && data) {
        setSignedIn(true);
        setUnreadCount(Number(data.unreadCount ?? 0));
      }
    } catch {
      // offline — keep the last known state
    }
  }, []);

  // Full list when the dropdown opens.
  const loadAll = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store", credentials: "same-origin" });
      const data = await res.json().catch(() => null);
      if (res.ok && data) {
        setNotifications(data.notifications ?? []);
        setUnreadCount(Number(data.unreadCount ?? 0));
        setLoaded(true);
      }
    } catch {
      // keep stale list
    }
  }, []);

  useEffect(() => {
    const kick = setTimeout(() => void pollCount(), 0);
    const timer = setInterval(() => void pollCount(), 8000);
    return () => { clearTimeout(kick); clearInterval(timer); };
  }, [pollCount, pathname]);

  // Close the dropdown on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) void loadAll();
  };

  const markRead = async (ids: string[]) => {
    if (!ids.length) return;
    setNotifications((current) => current.map((n) => (ids.includes(n.id) ? { ...n, isRead: true } : n)));
    setUnreadCount((c) => Math.max(0, c - ids.length));
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data) setUnreadCount(Number(data.unreadCount ?? 0));
    } catch {
      // optimistic update stands
    }
  };

  const markAllRead = async () => {
    setNotifications((current) => current.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data) setUnreadCount(Number(data.unreadCount ?? 0));
    } catch {
      // optimistic update stands
    }
  };

  const openNotification = (n: UserNotification) => {
    setOpen(false);
    void markRead([n.id]);
    if (n.link) router.push(n.link);
  };

  // Signed-out visitors never see the bell (notifications are user-specific).
  if (signedIn === false) return null;
  if (signedIn === null) {
    return (
      <span className="grid h-9 w-9 place-items-center rounded-2xl border border-black/[.08] text-[var(--text-soft)]" aria-hidden>
        <Bell />
      </span>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={toggle}
        aria-label="Notifications"
        className="relative grid h-9 w-9 place-items-center rounded-2xl border border-black/[.08] bg-black/[.04] backdrop-blur-xl text-[var(--text-soft)] transition hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
      >
        <Bell />
        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid min-w-[17px] h-[17px] place-items-center rounded-2xl bg-[var(--danger)] px-1 text-[11px] font-semibold text-[#FFFFFF] shadow-sm">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2.5rem))] overflow-hidden rounded-2xl bg-black/[.04] backdrop-blur-xl shadow-xl">
          <div className="flex items-center justify-between border-b border-[var(--bg)] px-4 py-3">
            <p className="text-sm font-semibold text-[var(--text)]">Notifications</p>
            {unreadCount > 0 ? (
              <button type="button" onClick={() => void markAllRead()} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline">
                <CircleCheck /> MARK ALL AS READ
              </button>
            ) : (
              <span className="text-[11px] font-bold text-[var(--text-faint)]">ALL CAUGHT UP</span>
            )}
          </div>

          <div className="max-h-[26rem] overflow-y-auto">
            {!loaded ? (
              <p className="p-6 text-center text-xs font-bold text-[var(--text-faint)]">Loading…</p>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="mx-auto text-2xl text-[var(--text-soft)]" />
                <p className="mt-2 text-xs font-bold text-[var(--text-muted)]">No notifications yet</p>
                <p className="mt-1 text-[11px] text-[var(--text-faint)]">Order updates, support replies and announcements appear here.</p>
              </div>
            ) : (
              notifications.map((n) => {
                const meta = TYPE_META[n.type] ?? { label: "INFO", className: "bg-[var(--bg-2)] text-[var(--text-muted)]", icon: Bell };
                const Icon = meta.icon;
                const chip = n.type === "announcement" && n.badge ? BADGE_META[n.badge] ?? BADGE_META.General : meta.className;
                const label = n.type === "announcement" && n.badge ? n.badge.toUpperCase() : meta.label;
                const inner = (
                  <div className={`flex gap-3 px-4 py-3 transition hover:bg-white/[.72] ${n.isRead ? "" : "bg-black/[.045]"}`}>
                    <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-2xl ${meta.className.replace(/bg-\[[^\]]+\]\s*/, "bg-black/[.045] ")} text-[var(--accent)]`}>
                      <Icon className="text-sm" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-xl px-1.5 py-0.5 text-[11px] font-semibold ${chip}`}>{label}</span>
                        {!n.isRead && <span className="h-1.5 w-1.5 rounded-2xl bg-[var(--danger)]" aria-label="unread" />}
                        <span className="ml-auto text-[11px] font-bold text-[var(--text-faint)]">{timeAgo(n.createdAt)}</span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[var(--text)]">{n.title}</p>
                      {n.body && <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-[var(--text-muted)]">{n.body}</p>}
                    </div>
                  </div>
                );
                return n.link ? (
                  <button key={n.id} type="button" onClick={() => openNotification(n)} className="block w-full text-left">{inner}</button>
                ) : (
                  <div key={n.id} onClick={() => void markRead([n.id])} role="button" tabIndex={0} className="cursor-pointer">{inner}</div>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[var(--bg)] px-4 py-2.5">
            <span className="text-[11px] font-bold text-[var(--text-faint)]">
              {unreadCount > 0 ? `${unreadCount} unread` : "Nothing unread"}
            </span>
            <Link href="/account" onClick={() => setOpen(false)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline">
              <Check /> MY ORDERS
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Category, Product, StorePage, formatINR, images, UcPackageItem } from "@/lib/store-data";
import { canonicalCategorySlug, categoryHref, normalizeSlug, pageHref } from "@/lib/catalog";
import { invalidateStoreCatalog } from "@/lib/use-store-catalog";
import { ImageInput } from "@/components/image-input";
import { downloadInvoice } from "@/lib/invoice";
import { useStoreSettings } from "@/lib/use-store-settings";
import { playAdminAlertSound } from "@/lib/admin-alert-sound";
import VisitorLogsPanel from "@/components/admin-visitor-logs";
import AdminUsersPanel from "@/components/admin-users-panel";
import AdminTeamPanel from "@/components/admin-team-panel";
import AdminReferralsPanel from "@/components/admin-referrals-panel";
import AdminProofsPanel from "@/components/admin-proofs-panel";
import AdminTicketsPanel from "@/components/admin-tickets-panel";
import AdminUcOrdersPanel from "@/components/admin-uc-orders-panel";
import AdminAccountOrdersPanel from "@/components/admin-account-orders-panel";
import AdminAnnouncementsPanel from "@/components/admin-announcements-panel";
import { ROLE_META, roleHasScope, roleLabel, type AdminScope } from "@/lib/rbac";

import { Activity, Archive, Award, Bell, Box, ChartColumn, ChevronRight, CircleAlert, CircleCheck, Clock, Download, ExternalLink, Eye, Folder, Gift, House, Image, KeyRound, LayoutDashboard, Lock, LogOut, Mail, MapPin, Menu, MessageSquare, Package, PenLine, Plus, Radio, RefreshCw, Settings, ShieldCheck, SlidersHorizontal, Star, ThumbsDown, ThumbsUp, Trash2, User, UserPlus, Users, X, Zap, MessageCircle } from "lucide-react";

type Coupon = { id: string; code: string; discountType: string; discountValue: number; usageLimit: number | null; usageCount: number; expiresAt: string | null; isActive: boolean };
type Order = { id: string; orderCode: string; customerName: string; customerWhatsapp: string; playerUid?: string | null; playerName?: string | null; productName: string; categorySlug?: string | null; originalAmount?: number; discountAmount?: number; couponCode?: string | null; amount: number; status: string; accountLoginType?: string | null; accountEmail?: string | null; accountPassword?: string | null; otpCode?: string | null; otpRequestStatus?: string | null; otpRequestPaid?: boolean; otpRequestedAt?: string | null; otpRequestPaidAt?: string | null; otpIssuedAt?: string | null; transactionRef?: string | null; verificationPaid?: boolean; verificationPaidAt?: string | null; paymentScreenshot?: string | null; buyerIp?: string | null; buyerCity?: string | null; buyerRegion?: string | null; buyerCountry?: string | null; paidAt?: string | null; createdAt: string };
type Message = { id: string; name: string; whatsapp: string; message: string; isRead: boolean; createdAt: string };
type SettingRow = { settingKey: string; value: unknown };
type SessionInfo = { name: string; email: string; role: string; picture: string | null };
type View = "overview" | "accounts" | "uc" | "super-cars" | "x-suits" | "categories" | "pages" | "coupons" | "orders" | "uc-orders" | "account-orders" | "referrals" | "proofs" | "messages" | "tickets" | "announcements" | "feedbacks" | "visitors" | "users" | "site" | "team";

/** Shape of the admin API payloads the dashboard boot-loads. */
type CatalogPayload = { categories: Category[]; products: Product[]; ucPackages: UcPackageItem[]; pages: StorePage[]; coupons: Coupon[] };
type OrdersPayload = { orders: Order[] };
type ManagementPayload = { messages: Message[]; settings: SettingRow[] };
type FeedbackPayload = { counts: { pending: number } };
type RedemptionsPayload = { counts: { pending: { count: number } } };

/**
 * Result of a dashboard API read: either the parsed payload, or the failure
 * reason (HTTP status + server error text) so the UI can explain itself.
 */
type LoadResult<T> = { ok: true; status: number; data: T } | { ok: false; status: number; error: string };

/** Unwrap a `LoadResult`, or `null` when that dataset was skipped or failed. */
function dataOf<T>(result: "skip" | LoadResult<T>): T | null {
  return result === "skip" ? null : result.ok ? result.data : null;
}

/**
 * Human-readable reason the control centre could not load its catalog.
 *
 * Each status maps to a different root cause — a 401 means the signed session
 * expired, a 503 means the database is unreachable — and telling them apart is
 * the whole point: previously every failure printed the same "check
 * DATABASE_URL_DB*" banner.
 */
function describeLoadFailure(result: "skip" | LoadResult<unknown>): string {
  if (result === "skip" || result.ok) return "";
  if (result.status === 401) return "Your session has expired — sign in again to open the control centre.";
  if (result.status === 403) return "Your role no longer has access to this area. Ask an owner to restore it from Team & Roles.";
  if (result.status === 503) {
    return "Database connection failed. Ensure DATABASE_URL_DB1, DATABASE_URL_DB2 and DATABASE_URL_DB3 are configured (see .env.example), then redeploy — /api/auth/config-check lists exactly which variables are missing.";
  }
  if (result.status === 0) return "Could not reach the server. Check your connection and reload.";
  return result.error || `The control centre could not be loaded (HTTP ${result.status}).`;
}

type CatalogMutation = (entity: string, data: unknown) => Promise<boolean>;
type CatalogUpdate = (entity: string, id: string, data: unknown) => Promise<boolean>;
type CatalogDelete = (entity: string, id: string) => Promise<boolean>;

type MenuItem = { view: View; label: string; icon: typeof Box; scope: AdminScope };
type MenuSection = { name: string; items: MenuItem[] };

/**
 * Systematic, sectioned workspace — each item maps to an RBAC scope, so a
 * staff member only ever sees the sections their role can actually use
 * (the APIs enforce the same scopes server-side).
 */
const MENU: MenuSection[] = [
  {
    name: "Main",
    items: [{ view: "overview", label: "Overview", icon: House, scope: "overview" }],
  },
  {
    name: "Catalog",
    items: [
      { view: "accounts", label: "Accounts", icon: Box, scope: "catalog" },
      { view: "uc", label: "UC Packages", icon: Package, scope: "catalog" },
      { view: "super-cars", label: "Super Cars", icon: Box, scope: "catalog" },
      { view: "x-suits", label: "X-Suits", icon: ShieldCheck, scope: "catalog" },
      { view: "categories", label: "Categories", icon: Folder, scope: "catalog" },
      { view: "pages", label: "Pages", icon: LayoutDashboard, scope: "catalog" },
      { view: "coupons", label: "Coupons", icon: Gift, scope: "catalog" },
    ],
  },
  {
    name: "Operations",
    items: [
      { view: "orders", label: "Orders", icon: Archive, scope: "orders" },
      { view: "uc-orders", label: "UC Orders", icon: Zap, scope: "orders" },
      { view: "account-orders", label: "Account Orders", icon: KeyRound, scope: "orders" },
      { view: "tickets", label: "Support Tickets", icon: MessageSquare, scope: "tickets" },
      { view: "announcements", label: "Announcements", icon: Radio, scope: "announcements" },
      { view: "referrals", label: "Referrals & Points", icon: Award, scope: "referrals" },
      { view: "proofs", label: "Customer Proofs", icon: CircleCheck, scope: "proofs" },
      { view: "messages", label: "Messages", icon: Mail, scope: "messages" },
      { view: "feedbacks", label: "Feedbacks", icon: Star, scope: "feedbacks" },
    ],
  },
  {
    name: "Insights",
    items: [
      { view: "visitors", label: "Visitor Logs", icon: Activity, scope: "logs" },
      { view: "users", label: "Users", icon: Users, scope: "users" },
    ],
  },
  {
    name: "Settings",
    items: [
      { view: "site", label: "Site Controls", icon: SlidersHorizontal, scope: "site" },
      { view: "team", label: "Team & Roles", icon: UserPlus, scope: "team" },
    ],
  },
];

const ORDER_STATUS_STYLE: Record<string, string> = {
  awaiting_contact: "bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/30",
  payment_review: "bg-sky-500/10 text-sky-400 border-sky-500/30",
  payment_confirmed: "bg-violet-50 text-violet-700 border-violet-200",
  delivered: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  cancelled: "bg-red-500/10 text-[var(--danger)] border-red-500/30",
};

export default function AdminDashboard({ owner }: { owner: SessionInfo }) {
  const [requestedView, setView] = useState<View>("overview");
  const [drawer, setDrawer] = useState(false);
  const [session] = useState<SessionInfo | null>(owner);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [packs, setPacks] = useState<UcPackageItem[]>([]);
  const [pages, setPages] = useState<StorePage[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [settings, setSettings] = useState<SettingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [databaseError, setDatabaseError] = useState("");
  const [pendingFeedbacks, setPendingFeedbacks] = useState(0);
  const [pendingRedemptions, setPendingRedemptions] = useState(0);
  // Live unread count for the "Support Tickets" sidebar badge.
  const [unreadTickets, setUnreadTickets] = useState(0);
  const unreadTicketsRef = useRef(0);
  // Admin-configured logo, shown at the top of the dashboard.
  const { settings: publicSettings } = useStoreSettings();
  const logoSrc = publicSettings.logo_url || images.logo;

  const role = session?.role ?? "customer";
  const roleMeta = ROLE_META[role] ?? ROLE_META.customer;

  /** Sections visible to this role — scope filtered. */
  const visibleMenu = useMemo(
    () =>
      MENU.map((section) => ({
        ...section,
        items: section.items.filter((item) => roleHasScope(role, item.scope)),
      })).filter((section) => section.items.length > 0),
    [role],
  );
  const flatItems = useMemo(() => visibleMenu.flatMap((section) => section.items), [visibleMenu]);
  // If the role can't open the requested view (e.g. just demoted), the first
  // permitted view is shown instead — derived, so no sync effect is needed.
  const view: View = flatItems.some((item) => item.view === requestedView)
    ? requestedView
    : (flatItems[0]?.view ?? "overview");
  const activeItem = flatItems.find((item) => item.view === view) ?? flatItems[0];
  // Read by the support badge poller without restarting its interval.
  const viewRef = useRef<View>(view);
  useEffect(() => {
    viewRef.current = view;
  }, [view]);
  const activeSection = visibleMenu.find((section) => section.items.some((item) => item.view === activeItem?.view));

  const load = async () => {
    /**
     * Fetch JSON while keeping the failure reason.
     *
     * The old helper returned `null` for every non-OK response, so a 401
     * (expired session) and a 503 (database down) were indistinguishable and
     * both surfaced as a "check DATABASE_URL_DB*" banner — which sent
     * people hunting for a database problem that did not exist.
     */
    const safeJson = async <T,>(url: string): Promise<LoadResult<T>> => {
      try {
        const response = await fetch(url, { cache: "no-store", credentials: "same-origin" });
        const payload = (await response.json().catch(() => null)) as (T & { error?: string }) | null;
        if (!response.ok || !payload) {
          return { ok: false, status: response.status, error: payload?.error ?? "" };
        }
        return { ok: true, status: response.status, data: payload };
      } catch {
        return { ok: false, status: 0, error: "" };
      }
    };

    try {
      // Only boot-load the datasets this role can use — moderators, for
      // example, never hit the catalog or orders endpoints.
      const can = (scope: AdminScope) => roleHasScope(role, scope);
      const [cat, ord, mgmt, fb, red] = await Promise.all([
        can("catalog") ? safeJson<CatalogPayload>("/api/admin/catalog") : "skip",
        can("orders") ? safeJson<OrdersPayload>("/api/orders") : "skip",
        can("messages") ? safeJson<ManagementPayload>("/api/admin/management") : "skip",
        can("feedbacks") ? safeJson<FeedbackPayload>("/api/admin/feedbacks") : "skip",
        can("referrals") ? safeJson<RedemptionsPayload>("/api/admin/redemptions?status=pending") : "skip",
      ] as const);

      // The catalog is the load-bearing read: if it fails the whole control
      // centre is unusable, so its failure reason is what gets surfaced.
      setDatabaseError(describeLoadFailure(cat));
      const catData = dataOf(cat);
      setCategories(catData?.categories ?? []);
      setProducts(catData?.products ?? []);
      setPacks(catData?.ucPackages ?? []);
      setCoupons(catData?.coupons ?? []);
      setPages(catData?.pages ?? []);
      const ordData = dataOf(ord);
      setOrders(ordData?.orders ?? []);
      const mgmtData = dataOf(mgmt);
      setMessages(mgmtData?.messages ?? []);
      setSettings(mgmtData?.settings ?? []);
      // Pending review badge in the sidebar.
      setPendingFeedbacks(Number(dataOf(fb)?.counts?.pending ?? 0));
      // Points → UC requests waiting to be fulfilled.
      setPendingRedemptions(Number(dataOf(red)?.counts?.pending?.count ?? 0));
    } finally {
      setLoading(false);
    }
  };

  const toast = (message: string) => { setNotice(message); setTimeout(() => setNotice(""), 2600); };

  useEffect(() => {
    load().catch(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Live Support Tickets watcher — polls the unread badge count every 5s and
   * fires a toast + sound alert whenever a customer sends a new message or
   * opens a ticket (only for roles with the "tickets" scope).
   */
  useEffect(() => {
    if (!roleHasScope(role, "tickets")) return;
    let alive = true;
    const poll = async () => {
      try {
        const res = await fetch("/api/admin/tickets?summary=1", { cache: "no-store", credentials: "same-origin" });
        const data = await res.json().catch(() => null);
        if (!alive || !res.ok || !data) return;
        const count = Number(data.unreadCount ?? 0);
        // While the tickets desk is open the message is already on screen —
        // no toast/sound (the chat pane marks it read within one poll).
        if (count > unreadTicketsRef.current && viewRef.current !== "tickets") {
          const fresh = count - unreadTicketsRef.current;
          playAdminAlertSound();
          toast(fresh === 1 ? "\U0001F514 New support message from a customer." : `\U0001F514 ${fresh} new support messages from customers.`);
        }
        unreadTicketsRef.current = count;
        setUnreadTickets(count);
      } catch {
        // offline — the next poll retries
      }
    };
    void poll();
    const timer = setInterval(poll, 5000);
    return () => { alive = false; clearInterval(timer); };
  }, [role]);

  const signout = () => {
    // Clears the Google session cookie and returns to the login page.
    window.location.href = "/auth/logout";
  };

  const create: CatalogMutation = async (entity, data) => {
    try {
      const r = await fetch("/api/admin/catalog", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity, data }),
      });
      const body = await r.json().catch(() => null);
      if (!r.ok) {
        toast(body?.error ?? "Could not save this item.");
        return false;
      }
      invalidateStoreCatalog();
      toast("Saved successfully. Public store updated.");
      await load();
      return true;
    } catch {
      toast("Network error while saving.");
      return false;
    }
  };

  const update: CatalogUpdate = async (entity, id, data) => {
    try {
      const r = await fetch("/api/admin/catalog", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity, id, data }),
      });
      const body = await r.json().catch(() => null);
      if (!r.ok) {
        toast(body?.error ?? "Could not save changes.");
        return false;
      }
      invalidateStoreCatalog();
      toast("Changes saved. Public store updated.");
      await load();
      return true;
    } catch {
      toast("Network error while updating.");
      return false;
    }
  };

  const remove: CatalogDelete = async (entity, id) => {
    if (!confirm("Delete this item permanently?")) return false;
    try {
      const r = await fetch("/api/admin/catalog", {
        method: "DELETE",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity, id }),
      });
      const body = await r.json().catch(() => null);
      if (!r.ok) {
        toast(body?.error ?? "Could not delete item.");
        return false;
      }
      invalidateStoreCatalog();
      toast("Item deleted. Public store updated.");
      await load();
      return true;
    } catch {
      toast("Network error while deleting.");
      return false;
    }
  };

  const setOrderStatus = async (id: string, status: string) => {
    const r = await fetch("/api/orders", { method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    if (r.ok) { toast("Order status updated."); await load(); }
    else toast((await r.json().catch(() => null))?.error ?? "Could not update order status.");
  };

  // Attach account credentials / OTP and advance the order to the point where
  // they get revealed to the buyer (payment_confirmed by default, or delivered
  // when the flow is fully complete). For non-account orders just sets status.
  const deliverOrder = async (id: string, creds: { accountLoginType?: string; accountEmail?: string; accountPassword?: string; otpCode?: string }, status = "payment_confirmed") => {
    const payload: Record<string, unknown> = { id, status };
    if (creds.accountLoginType) payload.accountLoginType = creds.accountLoginType;
    if (creds.accountEmail) payload.accountEmail = creds.accountEmail;
    if (creds.accountPassword) payload.accountPassword = creds.accountPassword;
    if (creds.otpCode) payload.otpCode = creds.otpCode;
    const r = await fetch("/api/orders", { method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (r.ok) { toast("Order confirmed & saved."); await load(); }
    else toast((await r.json().catch(() => null))?.error ?? "Could not update order.");
  };

  // Update credentials or OTP without changing status (e.g. fix a typo).
  const updateCredentials = async (id: string, creds: { accountLoginType?: string; accountEmail?: string; accountPassword?: string; otpCode?: string }) => {
    const r = await fetch("/api/orders", { method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ...creds }) });
    if (r.ok) { toast("Credentials saved."); await load(); }
    else toast((await r.json().catch(() => null))?.error ?? "Could not save credentials.");
  };

  const saveSetting = async (key: string, value: unknown) => {
    const r = await fetch("/api/admin/management", { method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, value }) });
    if (r.ok) { invalidateStoreCatalog(); toast("Site setting updated."); await load(); }
    else toast((await r.json().catch(() => null))?.error ?? "Could not save site setting.");
  };

  const unread = messages.filter((m) => !m.isRead).length;

  /** Account orders waiting for an admin to approve a "Get New OTP" request. */
  const pendingOtpRequests = useMemo(
    () => orders.filter((o) => o.categorySlug === "accounts" && o.otpRequestStatus === "pending").length,
    [orders],
  );

  /** UC orders still waiting on payment confirmation. */
  const pendingUcOrders = useMemo(
    () => orders.filter((o) => o.categorySlug === "uc" && (o.status === "awaiting_contact" || o.status === "payment_review")).length,
    [orders],
  );
  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === "awaiting_contact" || o.status === "payment_review").length,
    [orders],
  );

  /** Live badge count shown beside a menu item. */
  const badgeFor = (itemView: View): number => {
    if (itemView === "messages") return unread;
    if (itemView === "tickets") return unreadTickets;
    if (itemView === "feedbacks") return pendingFeedbacks;
    if (itemView === "orders") return pendingOrders;
    if (itemView === "uc-orders") return pendingUcOrders;
    if (itemView === "account-orders") return pendingOtpRequests;
    if (itemView === "referrals") return pendingRedemptions;
    return 0;
  };

  const deliveredOrders = useMemo(() => orders.filter((o) => o.status === "delivered"), [orders]);
  const totalRevenue = useMemo(() => deliveredOrders.reduce((a, o) => a + o.amount, 0), [deliveredOrders]);
  const [nowTimestamp] = useState(() => Date.now());
  const charts = useMemo(() => {
    const days: { day: string; requests: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(nowTimestamp - i * 86400000);
      days.push({
        day: d.toLocaleDateString("en-IN", { weekday: "short" }),
        requests: orders.filter((o) => new Date(o.createdAt).toDateString() === d.toDateString()).length,
      });
    }
    return days;
  }, [nowTimestamp, orders]);

  if (loading)
    return (
      <main className="grid min-h-screen place-items-center bg-black/[.035]">
        <div className="flex items-center gap-3 bg-black/[.04] backdrop-blur-xl px-5 py-4">
          <span className="h-1.5 w-1.5 animate-pulse bg-[var(--accent)]" />
          <span className="text-[12px] font-medium text-[var(--text-muted)]">
            Loading control centre
          </span>
        </div>
      </main>
    );

  const side = <>
    <div className="flex h-[76px] shrink-0 items-center gap-3 border-b border-black/[.09] px-4">
      {/* Website logo — managed from Site Controls */}
      <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden bg-black/[.045]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} alt="Store logo" className="h-full w-full object-contain p-1" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11px] text-[var(--text-faint)]">Battlegrounds Mobile</p>
        <p className="truncate text-[12px] font-medium text-[var(--text)]">India Store</p>
        <p className="mt-0.5 truncate text-[11px] text-[var(--accent)]">Admin Control Centre</p>
      </div>
      <button onClick={() => setDrawer(false)} className="ml-auto text-[var(--text-muted)] lg:hidden" aria-label="Close menu">
        <X />
      </button>
    </div>

    <nav className="flex-1 space-y-4 overflow-y-auto px-2 py-4">
      {visibleMenu.map((section) => (
        <div key={section.name}>
          <p className="px-2.5 pb-1.5 font-mono text-[11px] font-medium text-[var(--text-faint)]">
            {section.name}
          </p>
          <div className="space-y-px">
            {section.items.map(({ view: itemView, label, icon: Icon }) => {
              const active = view === itemView;
              const badge = badgeFor(itemView);
              return (
                <button
                  key={itemView}
                  onClick={() => { setView(itemView); setDrawer(false); }}
                  className={`group flex w-full items-center gap-2.5 px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors ${ active ? "border-l-2 bg-[var(--accent)]/[.07] text-[var(--accent)]" : "border-l-2 border-transparent text-[var(--text-muted)] hover:bg-white/[.72] hover:text-[var(--text)]" }`}
                >
                  <Icon className={`shrink-0 text-[13px] ${active ? "text-[var(--accent)]" : "text-[var(--text-faint)] group-hover:text-[var(--text-muted)]"}`} />
                  <span className="truncate">{label}</span>
                  {badge > 0 && (
                    <span className={`ml-auto shrink-0 px-1.5 py-0.5 text-[11px] font-medium ${
 itemView === "feedbacks" ? "bg-[var(--accent)] text-[var(--text-soft)]" :
 itemView === "orders" ? "bg-[var(--accent)] text-[var(--text-soft)]" : "bg-[var(--accent)] text-[var(--sheet)]"
 }`}>
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>

    {/* Signed-in identity + sign out */}
    <div className="shrink-0 border-t border-black/[.09] p-2.5">
      <div className="mb-1.5 flex items-center gap-2.5 bg-black/[.045] p-2.5">
        {session?.picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={session.picture} alt="" referrerPolicy="no-referrer" className="h-8 w-8 shrink-0 border border-black/20 object-cover" />
        ) : (
          <span className="grid h-8 w-8 shrink-0 place-items-center bg-[var(--accent)] text-[12px] font-medium text-[var(--sheet)]">
            {(session?.name ?? "U")[0]}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate text-[11.5px] font-semibold text-[var(--text)]">{session?.name ?? "User"}</p>
          <span className="mt-0.5 inline-block text-[11px] font-medium text-[var(--accent)]">
            {roleLabel(role)}
          </span>
        </div>
      </div>
      <button onClick={signout} className="flex w-full items-center gap-2.5 border-l-2 border-transparent px-2.5 py-2 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--danger)] hover:text-[var(--danger)]">
        <LogOut className="text-[12px]" /> Sign out
      </button>
    </div>
  </>;

  return <main className="min-h-screen bg-black/[.035] text-[var(--text)]">
    <div className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-black/[.09] bg-black/[.03] lg:flex lg:flex-col">{side}</div>
    <div className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-black/[.09] bg-black/[.03] transition-transform duration-300 lg:hidden ${drawer ? "translate-x-0" : "-translate-x-full"}`}>{side}</div>
    {drawer && <div className="fixed inset-0 z-40 bg-black/[.06] backdrop-blur-sm lg:hidden" onClick={() => setDrawer(false)} />}
    <div className="lg:pl-64">
      <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-black/[.09] bg-black/[.075] px-4 backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button onClick={() => setDrawer(true)} className="grid h-9 w-9 place-items-center border border-black/15 text-[var(--text-soft)] lg:hidden" aria-label="Open menu"><Menu /></button>
          {/* Website logo at the top of the dashboard (mobile) */}
          <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden bg-black/[.045] lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} alt="Store logo" className="h-full w-full object-contain p-1" />
          </span>
          <div>
            {/* Breadcrumb: section / current workspace */}
            <p className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-[var(--text-faint)]">
              {activeSection?.name ?? "Main"}
              <ChevronRight className="text-[11px]" />
              <span className="text-[var(--accent)]">{activeItem?.label ?? "Overview"}</span>
            </p>
            <h1 className="mt-0.5 flex items-center gap-2 font-sans text-[15px] font-bold tracking-[-.024em] text-[var(--text)]">
              {activeItem?.label ?? "Overview"}
              <span className="hidden border border-[var(--accent)]/35 px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent)] sm:inline-block">
                {roleLabel(role)}
              </span>
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <a href="/" target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1.5 border border-black/15 px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-soft)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] md:inline-flex">
            <Eye className="text-[11px]" /> View site
          </a>
          <button onClick={signout} title="Sign out" className="grid h-8 w-8 place-items-center border border-black/12 text-[var(--text-muted)] transition-colors hover:border-[var(--danger)]/50 hover:text-[var(--danger)]">
            <LogOut className="text-[13px]" />
          </button>
        </div>
      </header>
      <div className="p-4 sm:p-6 lg:p-8">
        {notice && <div className="fixed right-4 top-20 z-[60] border-l-2 border-[var(--accent)] bg-black/[.045] px-3.5 py-2.5 text-[12px] font-medium text-[var(--accent)]">{notice}</div>}
        {databaseError && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border border-[var(--danger)]/30 bg-[var(--danger)]/[.05] p-3.5">
            <span className="text-[12.5px] text-[var(--danger)]">{databaseError}</span>
            <button
              onClick={() => { void load(); }}
              className="inline-flex items-center gap-1.5 border border-[var(--danger)]/40 px-2.5 py-1.5 text-[11px] font-medium text-[var(--danger)]"
            >
              <RefreshCw className="text-[11px]" /> Retry
            </button>
          </div>
        )}
        {role !== "owner" && (
          <div className="mb-4 flex items-center gap-2.5 border-l-2 border-[var(--accent)] bg-[var(--accent)]/[.05] px-3.5 py-2.5">
            <ShieldCheck className="shrink-0 text-[13px] text-[var(--accent)]" />
            <p className="text-[11.5px] text-[var(--text-soft)]">
              Signed in as <strong className="text-[var(--accent)]">{roleLabel(role)}</strong> — your workspace shows only the sections your role can manage.
            </p>
          </div>
        )}
        {view === "overview" && (
          <Overview
            role={role}
            go={setView}
            productsCount={products.length}
            packsCount={packs.length}
            orders={orders}
            unreadMessages={unread}
            unreadTickets={unreadTickets}
            pendingFeedbacks={pendingFeedbacks}
            pendingOrders={pendingOrders}
            pendingRedemptions={pendingRedemptions}
            totalRevenue={totalRevenue}
            deliveredCount={deliveredOrders.length}
            charts={charts}
          />
        )}
        {view === "accounts" && <ProductsManager heading="Accounts" fixedCategorySlug="accounts" products={products.filter(p => canonicalCategorySlug(p.categorySlug) === "accounts")} categories={categories} create={create} update={update} remove={remove} />}
        {view === "uc" && <UcManager packs={packs} create={create} update={update} remove={remove} />}
        {view === "super-cars" && <ProductsManager heading="Super Cars" fixedCategorySlug="super-cars" products={products.filter(p => canonicalCategorySlug(p.categorySlug) === "super-cars")} categories={categories} create={create} update={update} remove={remove} />}
        {view === "x-suits" && <ProductsManager heading="X-Suits" fixedCategorySlug="x-suits" products={products.filter(p => canonicalCategorySlug(p.categorySlug) === "x-suits")} categories={categories} create={create} update={update} remove={remove} />}
        {view === "categories" && <CategoryWorkspace categories={categories} products={products} create={create} update={update} remove={remove} />}
        {view === "pages" && <PagesManager pages={pages} create={create} update={update} remove={remove} />}
        {view === "feedbacks" && <FeedbacksManager create={create} update={update} remove={remove} onCountsChange={setPendingFeedbacks} />}
        {view === "coupons" && <CouponManager coupons={coupons} create={create} update={update} remove={remove} />}
        {view === "orders" && <OrdersPanel orders={orders} setStatus={setOrderStatus} deliver={deliverOrder} updateCreds={updateCredentials} canDelete={role === "owner"} />}
        {view === "uc-orders" && <AdminUcOrdersPanel onToast={toast} onChanged={() => { void load(); }} />}
        {view === "account-orders" && <AdminAccountOrdersPanel onToast={toast} onChanged={() => { void load(); }} />}
        {view === "referrals" && <AdminReferralsPanel />}
        {view === "proofs" && <AdminProofsPanel />}
        {view === "messages" && <MessagePanel messages={messages} refresh={load} />}
        {view === "tickets" && <AdminTicketsPanel onToast={toast} />}
        {view === "announcements" && <AdminAnnouncementsPanel onToast={toast} />}
        {view === "site" && <SitePanel settings={settings} save={saveSetting} />}
        {view === "visitors" && <VisitorLogsPanel />}
        {view === "users" && <AdminUsersPanel ownerEmail={session?.email ?? ""} />}
        {view === "team" && <AdminTeamPanel ownerEmail={session?.email ?? ""} />}
      </div>
    </div>
  </main>;
}

/**
 * Overview — the landing workspace. KPI cards first, then anything that
 * needs action, then the weekly chart and the newest orders. Every shortcut
 * is scope-checked so staff only jump to places they're allowed into.
 */
function Overview({ role, go, productsCount, packsCount, orders, unreadMessages, unreadTickets, pendingFeedbacks, pendingOrders, pendingRedemptions, totalRevenue, deliveredCount, charts }: {
  role: string;
  go: (view: View) => void;
  productsCount: number;
  packsCount: number;
  orders: Order[];
  unreadMessages: number;
  unreadTickets: number;
  pendingFeedbacks: number;
  pendingOrders: number;
  pendingRedemptions: number;
  totalRevenue: number;
  deliveredCount: number;
  charts: { day: string; requests: number }[];
}) {
  const can = (scope: AdminScope) => roleHasScope(role, scope);
  const todayCount = orders.filter((o) => new Date(o.createdAt).toDateString() === new Date().toDateString()).length;

  /* Rhythm over four equal boxes (unslop pass 6): revenue and attention carry
     the weight, the two counters sit narrower. Tints are gone — the accent on
     the number is the only colour a KPI needs. */
  const stats: { label: string; value: string | number; sub: string; icon: typeof Box; span: string; lead?: boolean }[] = [
    { label: "Delivered revenue", value: formatINR(totalRevenue), sub: `${deliveredCount} orders delivered`, icon: ChartColumn, span: "xl:col-span-2", lead: true },
    { label: "Needs attention", value: pendingOrders + unreadMessages + pendingFeedbacks, sub: "orders · messages · reviews", icon: CircleAlert, span: "xl:col-span-2" },
    { label: "Total orders", value: orders.length, sub: `${todayCount} today`, icon: Archive, span: "xl:col-span-1" },
    { label: "Live products", value: productsCount + packsCount, sub: `${productsCount} products · ${packsCount} UC packs`, icon: Box, span: "xl:col-span-1" },
  ];

  const attention: { label: string; count: number; copy: string; view: View; scope: AdminScope }[] = [
    { label: "Pending orders", count: pendingOrders, copy: "Awaiting contact / payment review", view: "orders", scope: "orders" },
    { label: "Unread messages", count: unreadMessages, copy: "Customer inbox replies", view: "messages", scope: "messages" },
    { label: "Reviews to approve", count: pendingFeedbacks, copy: "Player feedbacks waiting", view: "feedbacks", scope: "feedbacks" },
    { label: "UC redemptions", count: pendingRedemptions, copy: "Points → UC requests to deliver", view: "referrals", scope: "referrals" },
  ];
  const visibleAttention = attention.filter((item) => can(item.scope) && item.count > 0);

  const quickActions: { label: string; copy: string; view: View; scope: AdminScope; icon: typeof Plus }[] = [
    { label: "Add account", copy: "List a new BGMI account deal", view: "accounts", scope: "catalog", icon: Box },
    { label: "Add UC package", copy: "New UC top-up pack", view: "uc", scope: "catalog", icon: Package },
    { label: "Create coupon", copy: "Discount code for checkout", view: "coupons", scope: "catalog", icon: Gift },
    { label: "Site controls", copy: "UPI, logo, headline & more", view: "site", scope: "site", icon: SlidersHorizontal },
    { label: "Team & roles", copy: "Add admins & moderators", view: "team", scope: "team", icon: UserPlus },
  ];
  const visibleQuickActions = quickActions.filter((item) => can(item.scope));

  const recent = useMemo(() => orders.slice(0, 6), [orders]);

  return (
    <div className="space-y-5">
      {/* KPI bento — 2 wide, 2 narrow; the number is the only coloured element */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(({ label, value, sub, icon: IconComp, span, lead }) => (
          <article className={`group relative border border-black/[.08] bg-black/[.04] backdrop-blur-xl p-4 transition-colors hover:border-[var(--accent)]/35 ${span}`} key={label}>
            <span className="absolute -left-px -top-px h-2 w-2 border-l border-t border-black/30 transition-colors group-hover:border-[var(--accent)]" />
            <div className="flex items-start justify-between">
              <p className="text-[11px] font-medium text-[var(--text-muted)]">{label}</p>
              <IconComp className="text-[13px] text-[var(--text-faint)]" />
            </div>
            <p className={`mt-4 font-sans font-semibold leading-none tracking-[-.035em] ${lead ? "text-[clamp(1.7rem,3vw,2.4rem)] text-[var(--accent)]" : "text-[clamp(1.4rem,2.4vw,1.85rem)] text-[var(--text)]"}`}>{value}</p>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[var(--text-faint)]">
              <span className="h-1 w-1 bg-[var(--accent)]" /> {sub}
            </p>
          </article>
        ))}
      </div>

      {/* Action queue */}
      {visibleAttention.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {visibleAttention.map(({ label, count, copy, view }) => (
            <button key={label} onClick={() => go(view)} className="glass relative group flex items-center gap-3 border-l-2 border-l-[var(--accent)] p-3.5 text-left transition-colors hover:">
              <span className="grid h-9 w-9 shrink-0 place-items-center bg-[var(--accent)]/[.12] text-[13px] font-bold text-[var(--accent)]">{count}</span>
              <span className="min-w-0">
                <span className="block text-[12px] font-semibold text-[var(--text)]">{label}</span>
                <span className="mt-0.5 block truncate text-[11px] text-[var(--text-faint)]">{copy}</span>
              </span>
              <ChevronRight className="ml-auto shrink-0 text-[var(--text-faint)] transition-transform group-hover:translate-x-0.5" />
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.3fr_.7fr]">
        <section className="bg-black/[.04] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-black/[.09] px-4 py-3">
            <div>
              <h2 className="font-sans text-[13px] font-bold tracking-[-.022em] text-[var(--text)]">Checkout requests</h2>
              <p className="mt-0.5 text-[11px] text-[var(--text-faint)]">Last seven days</p>
            </div>
            <ChartColumn className="text-[13px] text-[var(--accent)]" />
          </div>
          <div className="h-60 px-2 py-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts}>
                <XAxis dataKey="day" stroke="var(--text-faint)" tickLine={false} axisLine={false} fontSize={10} />
                <YAxis allowDecimals={false} stroke="var(--text-faint)" tickLine={false} axisLine={false} fontSize={10} />
                <Tooltip
                  contentStyle={{ background: "var(--bg-2)", border: "1px solid rgba(242,245,250,.14)", borderRadius: 2, fontFamily: "monospace", fontSize: 11, color: "var(--text)" }}
                  cursor={{ fill: "var(--glow)" }}
                />
                <Bar dataKey="requests" fill="var(--accent)" radius={[0, 0, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="overflow-hidden bg-black/[.04] backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-black/[.09] px-4 py-3">
            <div>
              <h2 className="font-sans text-[13px] font-bold tracking-[-.022em] text-[var(--text)]">Latest orders</h2>
              <p className="mt-0.5 text-[11px] text-[var(--text-faint)]">Newest checkout requests</p>
            </div>
            {can("orders") && (
              <button onClick={() => go("orders")} className="group inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)]">
                View all <ChevronRight className="text-[11px] transition-transform group-hover:translate-x-0.5" />
              </button>
            )}
          </div>
          {can("orders") ? (
            <div className="divide-y divide-black/[.07]">
              {recent.length ? recent.map((o) => (
                <div key={o.id} className="flex items-center gap-2.5 px-4 py-2.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center border border-black/[.09] text-[var(--text-faint)]"><Clock className="text-[11px]" /></span>
                  <div className="min-w-0 grow">
                    <p className="truncate text-[11.5px] font-semibold text-[var(--text)]">
                      {o.customerName} <span className="text-[11px] font-normal text-[var(--accent)]">· {o.orderCode}</span>
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[var(--text-faint)]">{o.productName}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[12px] font-medium text-[var(--text)]">{formatINR(o.amount)}</p>
                    <span className={`mt-0.5 inline-block px-1.5 py-px text-[11px] font-medium ${ORDER_STATUS_STYLE[o.status] ?? "border-black/12 bg-black/[.05] text-[var(--text-muted)]"}`}>{o.status.replaceAll("_", " ")}</span>
                  </div>
                </div>
              )) : <p className="p-8 text-center text-[11px] text-[var(--text-faint)]">No orders yet</p>}
            </div>
          ) : (
            <div className="p-6">
              <p className="text-[11px] font-semibold text-[var(--accent)]">OPERATIONS</p>
              <h3 className="mt-3 text-lg font-semibold">Storefront status</h3>
              <div className="mt-5 space-y-4">{[["Catalog API", "Operational"], ["Admin session", "Protected"], ["Support channel", "Online"]].map(([a, b]) => <div className="flex items-center justify-between border-b border-[var(--bg-2)] pb-3 text-xs" key={a}><span className="text-[var(--text-muted)]">{a}</span><span className="font-bold text-[var(--accent)]">{b}</span></div>)}</div>
            </div>
          )}
        </section>
      </div>

      {/* Quick actions */}
      {visibleQuickActions.length > 0 && (
        <section>
          <div className="section-mark mb-3">
            <span className="text-[var(--text-faint)]">Q</span>
            Quick actions
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-5">
            {visibleQuickActions.map(({ label, copy, view, icon: Icon }) => (
              <button key={label} onClick={() => go(view)} className="group border border-black/[.08] bg-black/[.04] backdrop-blur-xl p-3.5 text-left transition-colors hover:border-[var(--accent)]/40 hover:bg-white/[.72]">
                <span className="grid h-8 w-8 place-items-center border border-black/[.08] text-[var(--text-muted)] transition-colors group-hover:border-[var(--accent)]/50 group-hover:text-[var(--accent)]"><Icon className="text-[13px]" /></span>
                <span className="mt-2.5 block text-[12px] font-semibold text-[var(--text)]">{label}</span>
                <span className="mt-0.5 block text-[11px] leading-4 text-[var(--text-faint)]">{copy}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function CategoryWorkspace({ categories, products, create, update, remove }: { categories: Category[]; products: Product[]; create: CatalogMutation; update: CatalogUpdate; remove: CatalogDelete }) {
  const empty = { name: "", slug: "", description: "", image: "", sortOrder: "100", isPublished: true };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedSlugState, setSelectedSlugState] = useState("");
  const productsPanelRef = useRef<HTMLDivElement | null>(null);

  const canonicalSelectedSlug = canonicalCategorySlug(selectedSlugState);
  const selectedCategory =
    (canonicalSelectedSlug
      ? categories.find((category) => canonicalCategorySlug(category.slug) === canonicalSelectedSlug)
      : undefined) ?? categories[0];
  const selectedSlug = selectedCategory?.slug ?? "";

  /**
   * "Manage Products" used to only mutate selection state at the bottom of a
   * long page, so it looked completely unresponsive. It now selects the
   * category AND scrolls the product workspace into view.
   */
  const manageProducts = (slug: string) => {
    setSelectedSlugState(slug);
    window.requestAnimationFrame(() => {
      productsPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const submit = async () => {
    const slug = normalizeSlug(form.slug || form.name);
    if (!form.name.trim() || !slug) return;
    const data = {
      name: form.name.trim(),
      slug,
      description: form.description,
      image: form.image,
      sortOrder: Number(form.sortOrder),
      isPublished: form.isPublished,
    };
    const ok = editingId
      ? await update("category", editingId, data)
      : await create("category", data);
    if (ok) {
      setForm(empty);
      setEditingId(null);
      setSelectedSlugState(slug);
    }
  };

  const startEdit = (item: Category) => {
    setEditingId(item.id);
    setSelectedSlugState(item.slug);
    setForm({
      name: item.name,
      slug: item.slug,
      description: item.description ?? "",
      image: item.image ?? "",
      sortOrder: String(item.sortOrder ?? 100),
      isPublished: item.isPublished ?? item.isActive !== false,
    });
  };

  const togglePublish = async (item: Category) => {
    const published = item.isPublished ?? item.isActive !== false;
    await update("category", item.id, { isPublished: !published });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-5 xl:grid-cols-[.75fr_1.25fr]">
        <section className="h-fit rounded-2xl border border-[var(--bg-2)] bg-black/[.03] p-5">
          <PanelTitle icon={editingId ? PenLine : Plus} title={editingId ? "Edit Category" : "Add New Category"} copy="Categories become public pages at /category/<slug> and appear in the store navigation automatically." />
          <div className="mt-5 grid gap-3">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value, slug: editingId ? form.slug : normalizeSlug(e.target.value) })} placeholder="Category Name" className="admin-input" />
            <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="URL Slug (example: super-cars)" className="admin-input" />
            <ImageInput value={form.image} onChange={(image) => setForm({ ...form, image })} label="CATEGORY IMAGE / BANNER" />
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Public section description" rows={3} className="admin-input resize-none py-3" style={{ height: "auto" }} />
            <input value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} type="number" placeholder="Catalog order (10, 20, 30...)" className="admin-input" />
            <label className="flex items-center gap-2 rounded-2xl border border-[var(--bg-2)] bg-black/[.045] px-3 py-2 text-xs font-bold text-[var(--text-soft)]">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="accent-[var(--accent)]" />
              Publish this category on the storefront
            </label>
            <button onClick={submit} disabled={!form.name.trim()} className="admin-primary disabled:opacity-50">{editingId ? <PenLine /> : <Plus />} {editingId ? "SAVE CATEGORY" : "CREATE CATEGORY"}</button>
            {editingId && <button onClick={() => { setEditingId(null); setForm(empty); }} className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text)]">CANCEL EDITING</button>}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[var(--bg-2)] bg-black/[.03]">
          <ListHeader title="Public Categories" count={categories.length} />
          <div className="divide-y divide-[var(--bg-2)]">
            {categories.length ? categories.map((c) => {
              const published = c.isPublished ?? c.isActive !== false;
              return (
                <div className={`flex gap-3 p-4 ${canonicalCategorySlug(selectedSlug) === canonicalCategorySlug(c.slug) ? "bg-black/[.045]" : ""}`} key={c.id}>
                  <img src={c.image || images.logo} alt={c.name} className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
                  <div className="min-w-0 grow">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[var(--text)]">{c.name}</p>
                      <span className="rounded-xl bg-black/[.045] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">ORDER {c.sortOrder ?? 100}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${published ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "border-[var(--bg-2)] bg-black/[.045] text-[var(--text-muted)]"}`}>{published ? "LIVE" : "HIDDEN"}</span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--accent)]">{categoryHref(c.slug)}</p>
                    <p className="mt-1 truncate text-xs text-[var(--text-muted)]">{c.description}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Action onClick={() => { setSelectedSlugState(c.slug); startEdit(c); }} label="Edit" icon={PenLine} />
                      <Action onClick={() => manageProducts(c.slug)} label="Manage Products" icon={Box} />
                      <Action onClick={() => void togglePublish(c)} label={published ? "Unpublish" : "Publish"} icon={Settings} />
                      <Action onClick={() => remove("category", c.id)} label="Delete" icon={Trash2} danger />
                      <a href={categoryHref(c.slug)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-xl border border-[var(--bg-2)] px-2 py-1 text-[11px] font-semibold text-[var(--accent)]">
                        <ExternalLink /> VIEW
                      </a>
                    </div>
                  </div>
                </div>
              );
            }) : <Empty text="No categories yet. Create one above to add a storefront collection." />}
          </div>
        </section>
      </div>

      <div ref={productsPanelRef} className="scroll-mt-28">
        {selectedCategory ? (
          selectedCategory.slug === "uc" ? (
            <div className="rounded-2xl border border-[var(--bg-2)] bg-black/[.045] p-5 text-sm text-[var(--text-muted)]">
              UC products are managed in the dedicated <strong className="text-[var(--accent)]">UC Packages</strong> tab. Category name, image, URL and description are edited above.
            </div>
          ) : (
            <ProductsManager
              key={selectedCategory.slug}
              heading={selectedCategory.name}
              fixedCategorySlug={selectedCategory.slug}
              products={products.filter(
                (p) => canonicalCategorySlug(p.categorySlug) === canonicalCategorySlug(selectedCategory.slug),
              )}
              categories={categories}
              create={create}
              update={update}
              remove={remove}
            />
          )
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--bg-2)] bg-black/[.06] p-10 text-center text-sm text-[var(--text-muted)]">
            Create a category first, then use <strong className="text-[var(--text)]">Manage Products</strong> to publish listings into it.
          </div>
        )}
      </div>
    </div>
  );
}

function ProductsManager({ heading, fixedCategorySlug, products, categories, create, update, remove }: { heading: string; fixedCategorySlug?: string; products: Product[]; categories: Category[]; create: CatalogMutation; update: CatalogUpdate; remove: CatalogDelete }) {
  const makeEmpty = () => ({
    categorySlug: fixedCategorySlug ?? "",
    title: "",
    price: "",
    image: "",
    badge: "",
    features: "",
    sortOrder: "0",
    isPublished: true,
  });
  const [form, setForm] = useState(makeEmpty);
  const [editingId, setEditingId] = useState<string | null>(null);

  const submit = async () => {
    const categorySlug = fixedCategorySlug ?? form.categorySlug;
    if (!categorySlug || !form.title.trim()) return;
    const data = {
      categorySlug,
      title: form.title.trim(),
      price: Number(form.price),
      image: form.image,
      badge: form.badge,
      features: form.features.split("\n").map((x) => x.trim()).filter(Boolean),
      sortOrder: Number(form.sortOrder),
      // Publish state is explicit. The old code always sent `isActive: true`,
      // which silently republished hidden products on every edit.
      isPublished: form.isPublished,
    };
    const ok = editingId
      ? await update("product", editingId, data)
      : await create("product", data);
    if (ok) {
      setForm(makeEmpty());
      setEditingId(null);
    }
  };

  const startEdit = (item: Product) => {
    setEditingId(item.id);
    setForm({
      categorySlug: item.categorySlug,
      title: item.title,
      price: String(item.price),
      image: item.image,
      badge: item.badge ?? "",
      features: item.features.join("\n"),
      sortOrder: String(item.sortOrder ?? 0),
      isPublished: item.isPublished ?? item.isActive !== false,
    });
  };

  const togglePublish = async (item: Product) => {
    const published = item.isPublished ?? item.isActive !== false;
    await update("product", item.id, { isPublished: !published });
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[.75fr_1.25fr]">
      <section className="h-fit rounded-2xl border border-[var(--bg-2)] bg-black/[.03] p-5">
        <PanelTitle icon={editingId ? PenLine : Plus} title={editingId ? `Edit ${heading} Product` : `Add ${heading} Product`} copy="Published products are returned by /api/store immediately and render on the category page and homepage shelf." />
        <div className="mt-5 grid gap-3">
          {!fixedCategorySlug && (
            <select value={form.categorySlug} onChange={(e) => setForm({ ...form, categorySlug: e.target.value })} className="admin-input">
              <option value="">-- Choose Category --</option>
              {categories.filter((c) => c.slug !== "uc").map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          )}
          {fixedCategorySlug && <div className="rounded-2xl border border-[var(--bg-2)] bg-black/[.045] px-3 py-2 text-xs font-bold text-[var(--accent)]">Category: {heading} · {categoryHref(fixedCategorySlug)}</div>}
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Product / Deal Title" className="admin-input" />
          <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} type="number" placeholder="Price in INR" className="admin-input" />
          <ImageInput value={form.image} onChange={(image) => setForm({ ...form, image })} label="PRODUCT IMAGE" />
          <input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} placeholder="Badge Label (example: HOT DEAL)" className="admin-input" />
          <input value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} type="number" placeholder="Product order" className="admin-input" />
          <textarea value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} placeholder="Features — one per line" rows={5} className="admin-input resize-none py-3" style={{ height: "auto" }} />
          <label className="flex items-center gap-2 rounded-2xl border border-[var(--bg-2)] bg-black/[.045] px-3 py-2 text-xs font-bold text-[var(--text-soft)]">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="accent-[var(--accent)]" />
            Publish on the live storefront
          </label>
          <button onClick={submit} disabled={!form.title.trim()} className="admin-primary disabled:opacity-50">
            {editingId ? <PenLine /> : <Plus />}
            {editingId ? (form.isPublished ? "SAVE PRODUCT" : "SAVE AS DRAFT") : (form.isPublished ? "PUBLISH PRODUCT" : "SAVE DRAFT")}
          </button>
          {editingId && <button onClick={() => { setEditingId(null); setForm(makeEmpty()); }} className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text)]">CANCEL EDITING</button>}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[var(--bg-2)] bg-black/[.03]">
        <ListHeader title={`${heading} Deals`} count={products.length} />
        <div className="divide-y divide-[var(--bg-2)]">
          {products.length ? products.map((p) => {
            const published = p.isPublished ?? p.isActive !== false;
            return (
              <div className={`flex gap-3 p-4 ${published ? "" : "bg-black/[.045]"}`} key={p.id}>
                <img src={p.image || images.logo} alt={p.title} className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
                <div className="min-w-0 grow">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[var(--text)]">{p.title}</p>
                    {p.badge && <span className="rounded-xl bg-black/[.06] backdrop-blur-xl px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)]">{p.badge}</span>}
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${published ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "border-[var(--accent)]/30 bg-[var(--accent)]/10 text-[var(--accent)]"}`}>{published ? "LIVE" : "DRAFT"}</span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[var(--accent)]">{formatINR(p.price)}</p>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">{p.features.length} features · Category {p.categorySlug} · Order {p.sortOrder ?? 0}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Action onClick={() => startEdit(p)} label="Edit" icon={PenLine} />
                    <Action onClick={() => void togglePublish(p)} label={published ? "Unpublish" : "Publish"} icon={Settings} />
                    <Action onClick={() => remove("product", p.id)} label="Delete" icon={Trash2} danger />
                    <a href={categoryHref(p.categorySlug)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-xl border border-[var(--bg-2)] px-2 py-1 text-[11px] font-semibold text-[var(--accent)]">
                      <ExternalLink /> VIEW
                    </a>
                  </div>
                </div>
              </div>
            );
          }) : <Empty text={`No ${heading} products yet. Add your first deal from the form.`} />}
        </div>
      </section>
    </div>
  );
}

/**
 * Pages workspace.
 *
 * Pages are editorial content, NOT categories. They are stored in the
 * `pages` table and served from `/pages/[slug]`; this form never asks for a
 * category, which is what stops a new page from appearing "under categories".
 */
function PagesManager({ pages, create, update, remove }: { pages: StorePage[]; create: CatalogMutation; update: CatalogUpdate; remove: CatalogDelete }) {
  const empty = { title: "", slug: "", content: "", image: "", showInNav: true, sortOrder: "100", isPublished: true };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);

  const submit = async () => {
    const slug = normalizeSlug(form.slug || form.title);
    if (!form.title.trim() || !slug) return;
    const data = {
      title: form.title.trim(),
      slug,
      content: form.content,
      image: form.image,
      showInNav: form.showInNav,
      sortOrder: Number(form.sortOrder),
      isPublished: form.isPublished,
    };
    const ok = editingId ? await update("page", editingId, data) : await create("page", data);
    if (ok) {
      setForm(empty);
      setEditingId(null);
    }
  };

  const startEdit = (page: StorePage) => {
    setEditingId(page.id);
    setForm({
      title: page.title,
      slug: page.slug,
      content: page.content ?? "",
      image: page.image ?? "",
      showInNav: page.showInNav !== false,
      sortOrder: String(page.sortOrder ?? 100),
      isPublished: page.isPublished ?? page.isActive !== false,
    });
  };

  const togglePublish = async (page: StorePage) => {
    const published = page.isPublished ?? page.isActive !== false;
    await update("page", page.id, { isPublished: !published });
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[.75fr_1.25fr]">
      <section className="h-fit rounded-2xl border border-[var(--bg-2)] bg-black/[.03] p-5">
        <PanelTitle icon={editingId ? PenLine : Plus} title={editingId ? "Edit Page" : "Create Page"} copy="Pages get their own clean route at /pages/<slug>. They never appear as a product category." />
        <div className="mt-5 grid gap-3">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: editingId ? form.slug : normalizeSlug(e.target.value) })} placeholder="Page title (example: Delivery Policy)" className="admin-input" />
          <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="URL slug (example: delivery-policy)" className="admin-input" />
          <div className="rounded-2xl border border-[var(--bg-2)] bg-black/[.045] px-3 py-2 text-[12px] font-medium text-[var(--accent)]">/pages/{normalizeSlug(form.slug || form.title) || "page-slug"}</div>
          <ImageInput value={form.image} onChange={(image) => setForm({ ...form, image })} label="PAGE HEADER IMAGE (OPTIONAL)" />
          <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Page content — separate paragraphs with a blank line" rows={8} className="admin-input resize-none py-3" style={{ height: "auto" }} />
          <input value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} type="number" placeholder="Navigation order" className="admin-input" />
          <label className="flex items-center gap-2 rounded-2xl border border-[var(--bg-2)] bg-black/[.045] px-3 py-2 text-xs font-bold text-[var(--text-soft)]">
            <input type="checkbox" checked={form.showInNav} onChange={(e) => setForm({ ...form, showInNav: e.target.checked })} className="accent-[var(--accent)]" />
            Show this page in the store header and footer
          </label>
          <label className="flex items-center gap-2 rounded-2xl border border-[var(--bg-2)] bg-black/[.045] px-3 py-2 text-xs font-bold text-[var(--text-soft)]">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="accent-[var(--accent)]" />
            Publish this page
          </label>
          <button onClick={submit} disabled={!form.title.trim()} className="admin-primary disabled:opacity-50">{editingId ? <PenLine /> : <Plus />} {editingId ? "SAVE PAGE" : "CREATE PAGE"}</button>
          {editingId && <button onClick={() => { setEditingId(null); setForm(empty); }} className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text)]">CANCEL EDITING</button>}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[var(--bg-2)] bg-black/[.03]">
        <ListHeader title="Website Pages" count={pages.length} />
        <div className="divide-y divide-[var(--bg-2)]">
          {pages.length ? pages.map((page) => {
            const published = page.isPublished ?? page.isActive !== false;
            return (
              <div className={`flex gap-3 p-4 ${published ? "" : "bg-black/[.045]"}`} key={page.id}>
                <div className="min-w-0 grow">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-semibold text-[var(--text)]">{page.title}</p>
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${published ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "border-[var(--accent)]/30 bg-[var(--accent)]/10 text-[var(--accent)]"}`}>{published ? "LIVE" : "DRAFT"}</span>
                    {page.showInNav && <span className="rounded-full border border-[var(--bg-2)] bg-black/[.045] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)]">IN NAV</span>}
                  </div>
                  <p className="mt-1 text-xs text-[var(--accent)]">{pageHref(page.slug)}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">{page.content || "No content yet."}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Action onClick={() => startEdit(page)} label="Edit" icon={PenLine} />
                    <Action onClick={() => void togglePublish(page)} label={published ? "Unpublish" : "Publish"} icon={Settings} />
                    <Action onClick={() => remove("page", page.id)} label="Delete" icon={Trash2} danger />
                    <a href={pageHref(page.slug)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-xl border border-[var(--bg-2)] px-2 py-1 text-[11px] font-semibold text-[var(--accent)]">
                      <ExternalLink /> VIEW
                    </a>
                  </div>
                </div>
              </div>
            );
          }) : <Empty text="No custom pages yet. Create a page to give it its own /pages/<slug> route." />}
        </div>
      </section>
    </div>
  );
}

function UcManager({ packs, create, update, remove }: { packs: UcPackageItem[]; create: CatalogMutation; update: CatalogUpdate; remove: CatalogDelete }) {
  const empty = { price: "", ucAmount: "", bonusLabel: "", isPublished: true };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);

  const submit = async () => {
    const data = { ...form, price: Number(form.price), ucAmount: Number(form.ucAmount), isPublished: form.isPublished };
    const ok = editingId ? await update("uc", editingId, data) : await create("uc", data);
    if (ok) { setForm(empty); setEditingId(null); }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[.75fr_1.25fr]">
      <section className="h-fit rounded-2xl border border-[var(--bg-2)] bg-black/[.03] p-5">
        <PanelTitle icon={editingId ? PenLine : Plus} title={editingId ? "Edit UC package" : "Add UC package"} copy="A published package becomes visible in the UC store immediately." />
        <div className="mt-5 grid gap-3">
          <input value={form.ucAmount} onChange={(e) => setForm({ ...form, ucAmount: e.target.value })} type="number" placeholder="UC quantity" className="admin-input" />
          <input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} type="number" placeholder="Price in INR" className="admin-input" />
          <input value={form.bonusLabel} onChange={(e) => setForm({ ...form, bonusLabel: e.target.value })} placeholder="Badge label (e.g. BEST VALUE)" className="admin-input" />
          <label className="flex items-center gap-2 rounded-2xl border border-[var(--bg-2)] bg-black/[.045] px-3 py-2 text-xs font-bold text-[var(--text-soft)]">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="accent-[var(--accent)]" />
            Publish on the live storefront
          </label>
          <button onClick={submit} className="admin-primary">{editingId ? <PenLine /> : <Plus />} {editingId ? "SAVE CHANGES" : "ADD UC PACKAGE"}</button>
          {editingId && <button onClick={() => { setEditingId(null); setForm(empty); }} className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text)]">CANCEL EDITING</button>}
        </div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-[var(--bg-2)] bg-black/[.03]">
        <ListHeader title="UC packages" count={packs.length} />
        <div className="divide-y divide-[var(--bg-2)]">
          {packs.length ? packs.map((p) => {
            const published = p.isPublished ?? p.isActive !== false;
            return (
              <div className={`flex flex-wrap items-center justify-between gap-3 p-4 ${published ? "" : "bg-black/[.045]"}`} key={p.id}>
                <div>
                  <p className="text-sm font-semibold text-[var(--text)]">{p.ucAmount.toLocaleString("en-IN")} UC</p>
                  <p className="mt-1 text-xs font-bold text-[var(--accent)]">{formatINR(p.price)} · {p.bonusLabel ?? "STANDARD"} · {published ? "LIVE" : "DRAFT"}</p>
                </div>
                <div className="flex gap-2">
                  <Action onClick={() => {
                    setEditingId(p.id);
                    setForm({ price: String(p.price), ucAmount: String(p.ucAmount), bonusLabel: p.bonusLabel ?? "", isPublished: published });
                  }} label="Edit" icon={PenLine} />
                  <Action onClick={() => void update("uc", p.id, { isPublished: !published })} label={published ? "Unpublish" : "Publish"} icon={Settings} />
                  <Action onClick={() => remove("uc", p.id)} label="Delete" icon={Trash2} danger />
                </div>
              </div>
            );
          }) : <Empty text="No UC packages have been added yet." />}
        </div>
      </section>
    </div>
  );
}

function CouponManager({ coupons, create, update, remove }: { coupons: Coupon[]; create: CatalogMutation; update: CatalogUpdate; remove: CatalogDelete }) {
  const empty = { code: "", discountValue: "", discountType: "percent", usageLimit: "", expiresAt: "" };
  const [form, setForm] = useState(empty);
  const add = async () => {
    const ok = await create("coupon", { ...form, discountValue: Number(form.discountValue), usageLimit: form.usageLimit ? Number(form.usageLimit) : null });
    if (ok) setForm(empty);
  };
  return <div className="grid gap-5 xl:grid-cols-[.75fr_1.25fr]"><section className="h-fit rounded-2xl border border-[var(--bg-2)] bg-black/[.03] p-5"><PanelTitle icon={Gift} title="Create coupon" copy="Users can apply coupon codes on the checkout page." /><div className="mt-5 grid gap-3"><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="Coupon code" className="admin-input" /><div className="grid grid-cols-2 gap-3"><input value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} type="number" placeholder="Discount" className="admin-input" /><select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="admin-input"><option value="percent">Percent %</option><option value="flat">Flat INR</option></select></div><input value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} type="number" placeholder="Usage limit (optional)" className="admin-input" /><input value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} type="date" className="admin-input" /><button onClick={add} className="admin-primary"><Plus /> CREATE COUPON</button></div></section><section className="overflow-hidden rounded-2xl border border-[var(--bg-2)] bg-black/[.03]"><ListHeader title="Active coupons" count={coupons.length} /><div className="divide-y divide-[var(--bg-2)]">{coupons.length ? coupons.map((c) => <div className="flex flex-wrap items-center justify-between gap-3 p-4" key={c.id}><div><p className="text-sm font-semibold text-[var(--accent)]">{c.code}</p><p className="mt-1 text-xs text-[var(--text-muted)]">{c.discountValue}{c.discountType === "percent" ? "%" : " INR"} off · {c.usageCount}/{c.usageLimit ?? "∞"} used · {c.expiresAt ? `expires ${new Date(c.expiresAt).toLocaleDateString("en-IN")}` : "no expiry"} · {c.isActive ? "Enabled" : "Disabled"}</p></div><div className="flex gap-2"><Action onClick={() => update("coupon", c.id, { discountType: c.discountType, discountValue: c.discountValue, usageLimit: c.usageLimit, expiresAt: c.expiresAt, isActive: !c.isActive })} label={c.isActive ? "Disable" : "Enable"} icon={Settings} /><Action onClick={() => remove("coupon", c.id)} label="Delete" icon={Trash2} danger /></div></div>) : <Empty text="No promotion coupons created." />}</div></section></div>;
}

const ORDER_STATUSES = ["awaiting_contact", "payment_review", "payment_confirmed", "delivered", "cancelled"];
function OrdersPanel({ orders, setStatus, deliver, updateCreds, canDelete }: {
  orders: Order[];
  setStatus: (id: string, status: string) => void;
  deliver: (id: string, creds: { accountLoginType?: string; accountEmail?: string; accountPassword?: string; otpCode?: string }, status?: string) => void;
  updateCreds: (id: string, creds: { accountLoginType?: string; accountEmail?: string; accountPassword?: string; otpCode?: string }) => void;
  /** Owner only — order history can only be erased by the owner. */
  canDelete: boolean;
}) {
  const { upiId, whatsappNumber, whatsappEnabled } = useStoreSettings();
  const [selected, setSelected] = useState<string[]>([]);
  const [preview, setPreview] = useState<Order | null>(null);
  const [credModal, setCredModal] = useState<Order | null>(null);
  // The OTP is generated by the server — staff never type it here.
  const [credForm, setCredForm] = useState({ accountLoginType: "", accountEmail: "", accountPassword: "" });
  const allSelected = orders.length > 0 && selected.length === orders.length;
  const toggle = (id: string) => setSelected((current) => current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
  const toggleAll = () => setSelected(allSelected ? [] : orders.map((o) => o.id));
  const deleteSelected = async () => {
    if (!selected.length) return;
    if (!confirm(`Delete ${selected.length} selected order(s) permanently?`)) return;
    const r = await fetch('/api/orders', { method: 'DELETE', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: selected }) });
    if (r.ok) window.location.reload();
  };
  const location = (o: Order) => [o.buyerCity, o.buyerRegion, o.buyerCountry].filter(Boolean).join(", ");
  const dateTime = (iso: string) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

  const openCredModal = (o: Order) => {
    setCredModal(o);
    setCredForm({
      accountLoginType: o.accountLoginType ?? "FACEBOOK",
      accountEmail: o.accountEmail ?? "",
      accountPassword: o.accountPassword ?? "",
    });
  };

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-[var(--bg-2)] bg-black/[.03]">
        <div className="flex items-center justify-between border-b border-[var(--bg-2)] p-5">
          <div>
            <h2 className="font-semibold text-[var(--text)]">Order requests</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">Full order details with player identity, buyer IP trace & payment proof.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-black/[.045] px-2 py-1 text-[11px] font-bold text-[var(--text-muted)]">{orders.length} ITEMS</span>
            {canDelete ? (
              <button disabled={!selected.length} onClick={deleteSelected} className="rounded-xl border border-red-500/30 px-3 py-2 text-[11px] font-semibold text-[var(--danger)] transition-colors hover:bg-red-500/10 disabled:opacity-40">DELETE SELECTED ({selected.length})</button>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-xl border border-[var(--bg-2)] px-3 py-2 text-[11px] font-semibold text-[var(--text-faint)]" title="Only the owner can delete orders">
                <Lock /> DELETE: OWNER ONLY
              </span>
            )}
          </div>
        </div>
        {orders.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1360px] text-left">
              <thead className="bg-black/[.045] text-[11px] font-semibold text-[var(--text-muted)]">
                <tr>
                  {canDelete && <th className="p-4"><input type="checkbox" checked={allSelected} onChange={toggleAll} /></th>}
                  <th className="p-4">REFERENCE</th>
                  <th className="p-4">DATE / TIME</th>
                  <th className="p-4">CUSTOMER</th>
                  <th className="p-4">PRODUCT</th>
                  <th className="p-4">BGMI PLAYER</th>
                  <th className="p-4">IP & LOCATION</th>
                  <th className="p-4">PRICING</th>
                  <th className="p-4">PROOF</th>
                  <th className="p-4">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bg-2)]">
                {orders.map((o) => (
                  <tr key={o.id} className={`text-xs transition-colors ${selected.includes(o.id) ? 'bg-black/[.06] backdrop-blur-xl' : 'hover:bg-white/[.72]'}`}>
                    {canDelete && <td className="p-4"><input type="checkbox" checked={selected.includes(o.id)} onChange={() => toggle(o.id)} /></td>}
                    <td className="p-4 font-bold text-[var(--accent)]">{o.orderCode}</td>
                    <td className="p-4 text-[var(--text-muted)]">
                      <p className="font-bold text-[var(--text)]">{dateTime(o.createdAt)}</p>
                      {o.paidAt && <p className="mt-1 text-[11px] text-[var(--accent)]">Paid: {dateTime(o.paidAt)}</p>}
                    </td>
                    <td className="p-4"><p className="font-bold text-[var(--text)]">{o.customerName}</p><p className="mt-1 text-[var(--text-muted)]">{o.customerWhatsapp}</p></td>
                    <td className="max-w-[220px] p-4 text-[var(--text-muted)]">{o.productName}{o.couponCode && <p className="mt-1 text-[var(--accent)]">Coupon: {o.couponCode}</p>}</td>
                    <td className="p-4">
                      {o.playerUid ? (
                        <div>
                          <span className="rounded-xl bg-black/[.06] backdrop-blur-xl px-2 py-1 font-semibold text-[var(--accent)]">{o.playerUid}</span>
                          {o.playerName && <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)]"><User /> {o.playerName}</p>}
                        </div>
                      ) : <span className="text-[var(--text-faint)]">—</span>}
                    </td>
                    <td className="max-w-[190px] p-4">
                      {o.buyerIp ? (
                        <div>
                          <p className="font-bold text-[var(--text)]">{o.buyerIp}</p>
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]"><MapPin className="shrink-0 text-[var(--accent)]" /> {location(o) || "Location unavailable"}</p>
                        </div>
                      ) : <span className="text-[var(--text-faint)]">—</span>}
                    </td>
                    <td className="p-4 text-[var(--text)]"><p>Original: {formatINR(o.originalAmount ?? o.amount)}</p><p className="text-[var(--accent)]">Discount: {formatINR(o.discountAmount ?? 0)}</p><p className="font-semibold">Final: {formatINR(o.amount)}</p></td>
                    <td className="p-4">
                      {o.paymentScreenshot ? (
                        <button onClick={() => setPreview(o)} className="group relative block overflow-hidden rounded-2xl border border-[var(--bg-2)] transition-transform hover:scale-105" title="Click to preview full screenshot">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={o.paymentScreenshot} alt={`Payment proof ${o.orderCode}`} className="h-14 w-14 object-cover" />
                          <span className="absolute inset-0 grid place-items-center bg-black/[.07] text-[var(--text-soft)] opacity-0 transition-[color,background-color,border-color,opacity,transform] group-hover:bg-white/[.72] group-hover:opacity-100"><Eye /></span>
                        </button>
                      ) : <span className="rounded-xl bg-black/[.045] px-2 py-1 text-[11px] font-semibold text-[var(--text-faint)]">NO PROOF</span>}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-2">
                        <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} className="admin-input !h-9 w-44 text-[11px]">{ORDER_STATUSES.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ").toUpperCase()}</option>)}</select>
                        {o.categorySlug === "accounts" && (
                          <button onClick={() => openCredModal(o)} className="inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--accent)]/30 px-2 py-1 text-[11px] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--text)]">
                            <KeyRound /> {o.status === "delivered" || o.status === "payment_confirmed" ? "EDIT ID/PASSWORD / OTP" : "SET CREDENTIALS + CONFIRM"}
                          </button>
                        )}
                        {o.status === "delivered" && (
                          <button onClick={() => downloadInvoice(o, { upiId, whatsappNumber, whatsappEnabled })} className="inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--accent)]/30 px-2 py-1 text-[11px] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--text)]" title="Generate & download invoice for this delivered order">
                            <Download /> INVOICE
                          </button>
                        )}
                        {o.categorySlug !== "accounts" && (
                          <button onClick={() => setStatus(o.id, "payment_confirmed")} className="rounded-xl border border-[var(--accent)]/30 px-2 py-1 text-[11px] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--text)]">MARK CONFIRMED</button>
                        )}
                        {canDelete && (
                          <button onClick={async () => { if (!confirm('Delete this order permanently?')) return; const r = await fetch('/api/orders', { method: 'DELETE', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: o.id }) }); if (r.ok) window.location.reload(); }} className="rounded-xl border border-red-500/30 px-2 py-1 text-[11px] font-semibold text-[var(--danger)] transition-colors hover:bg-red-500/10">DELETE ORDER</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty text="No checkout requests have been created." />}
      </section>

      {preview?.paymentScreenshot && (
        <div className="modal-overlay fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={() => setPreview(null)}>
          <div onClick={(e) => e.stopPropagation()} className="modal-card w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--bg-2)] bg-black/[.03] shadow-[0_30px_80px_rgba(16, 16, 16, .35)]">
            <div className="flex items-center justify-between border-b border-[var(--bg-2)] px-5 py-4">
              <div>
                <p className="text-[11px] font-semibold text-[var(--accent)]">PAYMENT SCREENSHOT</p>
                <p className="mt-0.5 text-sm font-semibold text-[var(--text)]">{preview.orderCode} · {formatINR(preview.amount)}</p>
              </div>
              <div className="flex items-center gap-2">
                <a href={preview.paymentScreenshot} download={`payment-${preview.orderCode}.jpg`} className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--bg-2)] px-3 py-2 text-[11px] font-semibold text-[var(--accent)] transition-colors hover:bg-white/[.72]"><Download /> DOWNLOAD</a>
                <button onClick={() => setPreview(null)} aria-label="Close preview" className="grid h-9 w-9 place-items-center rounded-2xl border border-[var(--bg-2)] text-[var(--text-muted)] transition-colors hover:bg-white/[.72] hover:text-[var(--text)]"><X /></button>
              </div>
            </div>
            <div className="max-h-[70vh] overflow-auto bg-black/[.045] p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview.paymentScreenshot} alt={`Full payment proof for ${preview.orderCode}`} className="mx-auto max-h-[64vh] rounded-2xl border border-[var(--bg-2)] object-contain" />
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-[var(--bg-2)] px-5 py-3 text-[11px] text-[var(--text-muted)]">
              <span><b className="text-[var(--text)]">{preview.customerName}</b> · {preview.customerWhatsapp}</span>
              {preview.playerUid && <span>UID: <b className="text-[var(--accent)]">{preview.playerUid}</b>{preview.playerName ? ` (${preview.playerName})` : ""}</span>}
              {preview.buyerIp && <span className="inline-flex items-center gap-1"><MapPin className="text-[var(--accent)]" /> {preview.buyerIp}{location(preview) ? ` · ${location(preview)}` : ""}</span>}
            </div>
          </div>
        </div>
      )}

      {/* Deliver + set account credentials */}
      {credModal && (
        <div className="modal-overlay fixed inset-0 z-[90] grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setCredModal(null)}>
          <div onClick={(e) => e.stopPropagation()} className="modal-card w-full max-w-lg rounded-2xl border border-[var(--bg-2)] bg-black/[.03] p-6 shadow-[0_30px_80px_rgba(16, 16, 16, .3)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-semibold text-[var(--accent)]">ACCOUNT CREDENTIALS & OTP</p>
                <p className="mt-1 text-sm font-semibold text-[var(--text)]">{credModal.orderCode}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{credModal.productName}</p>
              </div>
              <button onClick={() => setCredModal(null)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-2xl border border-[var(--bg-2)] text-[var(--text-muted)] transition-colors hover:bg-white/[.72] hover:text-[var(--text)]"><X /></button>
            </div>
            <p className="mt-4 rounded-2xl border border-[var(--bg-2)] bg-black/[.045] px-3 py-2 text-[11px] leading-5 text-[var(--text-muted)]">
              These credentials are revealed to the buyer together with their <b className="text-[var(--accent)]">automatically generated 6-digit OTP</b> once the order is marked <b className="text-[var(--accent)]">Payment Confirmed</b> or <b className="text-[var(--accent)]">Delivered</b>. You never need to type an OTP — confirming issues one, and approving a &quot;Get New OTP&quot; request in <b className="text-[var(--accent)]">Account Orders</b> issues a fresh one.
            </p>
            <div className="mt-5 grid gap-3">
              <label className="grid gap-2 text-[11px] font-semibold text-[var(--text-muted)]">ACCOUNT LOGIN TYPE
                <input value={credForm.accountLoginType} onChange={(e) => setCredForm({ ...credForm, accountLoginType: e.target.value })} placeholder="FACEBOOK / GOOGLE / PLAYER ID" className="admin-input" />
              </label>
              <label className="grid gap-2 text-[11px] font-semibold text-[var(--text-muted)]">MAIL
                <input value={credForm.accountEmail} onChange={(e) => setCredForm({ ...credForm, accountEmail: e.target.value })} placeholder="Account ID or email" className="admin-input" />
              </label>
              <label className="grid gap-2 text-[11px] font-semibold text-[var(--text-muted)]">PASSWORD
                <input value={credForm.accountPassword} onChange={(e) => setCredForm({ ...credForm, accountPassword: e.target.value })} placeholder="account password" className="admin-input" />
              </label>
              <div className="rounded-2xl border border-[var(--bg-2)] bg-black/[.045] p-3">
                <p className="text-[11px] font-semibold text-[var(--accent)]">CURRENT ACTIVE OTP (AUTO-GENERATED)</p>
                <p className="mt-1 text-xl font-semibold text-[var(--text)]">
                  {credModal.otpCode ?? "—"}
                </p>
                <p className="mt-1 text-[11px] leading-4 text-[var(--text-muted)]">
                  {credModal.otpCode
                    ? "Issued by the server. Use Account Orders to approve a new-OTP request."
                    : "Saving as Payment Confirmed / Delivered issues a fresh 6-digit code automatically."}
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <button onClick={() => { deliver(credModal.id, credForm); setCredModal(null); }} className="admin-primary flex-[1.2]"><KeyRound /> CONFIRM & SAVE</button>
              <button onClick={() => { deliver(credModal.id, credForm, "delivered"); setCredModal(null); }} className="rounded-2xl border border-[var(--accent)]/40 px-4 py-3 text-[11px] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--text)]">MARK DELIVERED</button>
              <button onClick={() => { updateCreds(credModal.id, credForm); setCredModal(null); }} className="rounded-2xl border border-[var(--bg-2)] px-4 py-3 text-[11px] font-semibold text-[var(--text-muted)] transition-colors hover:bg-white/[.72] hover:text-[var(--text)]">SAVE ONLY (no status)</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function MessagePanel({ messages, refresh }: { messages: Message[]; refresh: () => void }) {
  const { whatsappEnabled } = useStoreSettings();
  const read = async (id: string) => { await fetch("/api/admin/management", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messageId: id, markRead: true }) }); refresh(); };
  return <section className="overflow-hidden rounded-2xl border border-[var(--bg-2)] bg-black/[.03]"><ListHeader title="Customer inbox" count={messages.length} /><div className="divide-y divide-[var(--bg-2)]">{messages.length ? messages.map((m) => <article key={m.id} className={`p-5 ${!m.isRead ? "bg-black/[.045]" : ""}`}><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-[var(--text)]">{m.name} <span className="ml-2 text-xs font-medium text-[var(--text-muted)]">{m.whatsapp}</span></p><p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">{m.message}</p></div><div className="flex items-center gap-3">{whatsappEnabled && <a href={`https://wa.me/91${m.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-[var(--accent)]" title="Reply on WhatsApp"><MessageCircle /></a>}{!m.isRead && <button onClick={() => read(m.id)} className="rounded-xl border border-[var(--bg-2)] px-2 py-1 text-[11px] font-semibold text-[var(--text-muted)]">MARK READ</button>}</div></div></article>) : <Empty text="The customer inbox is clear." />}</div></section>;
}

function SitePanel({ settings, save }: { settings: SettingRow[]; save: (k: string, v: unknown) => void }) {
  const existing = (key: string, fallback: string) => String(settings.find((s) => s.settingKey === key)?.value ?? fallback);
  const [whatsapp, setWhatsapp] = useState(existing("whatsapp_number", "7737073654"));
  // WhatsApp contact channel — while OFF, every WhatsApp button / icon / link
  // stays hidden across the whole website (header, footer, support, checkout).
  const [whatsappEnabled, setWhatsappEnabled] = useState(existing("whatsapp_enabled", "false") === "true");
  const [hero, setHero] = useState(existing("homepage_headline", "PLAY WITHOUT THE GRIND."));
  const [logo, setLogo] = useState(existing("logo_url", ""));
  // Favicon is a SEPARATE image from the logo (browser tab icon).
  const [favicon, setFavicon] = useState(existing("favicon_url", ""));
  const [instagram, setInstagram] = useState(existing("instagram_url", ""));
  const [youtube, setYoutube] = useState(existing("youtube_url", ""));
  const [featuredLabel, setFeaturedLabel] = useState(existing("featured_drop_label", "FEATURED DROP"));
  const [featuredTitle, setFeaturedTitle] = useState(existing("featured_drop_title", "ELITE INVENTORY"));
  const [featuredImage, setFeaturedImage] = useState(existing("featured_drop_image", ""));
  const [upiId, setUpiId] = useState(existing("upi_id", "battlegroundstore@upi"));
  const [checkoutMode, setCheckoutMode] = useState(existing("checkout_mode", "qr"));
  const [maintenance, setMaintenance] = useState(existing("maintenance_mode", "false") === "true");
  const upiPreview = `upi://pay?pa=${encodeURIComponent(upiId || "battlegroundstore@upi")}&pn=${encodeURIComponent("Battleground Official India Store")}&am=100&cu=INR`;
  const qrPreview = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(upiPreview)}`;
  return <div className="grid gap-5 xl:grid-cols-2">
    <section className="rounded-2xl border border-[var(--bg-2)] bg-black/[.03] p-6"><PanelTitle icon={LayoutDashboard} title="Homepage & contact" copy="Public headline, WhatsApp channel & socials. Change reflects instantly on site." />
<div className="mt-5 grid gap-3"><input value={hero} onChange={(e) => setHero(e.target.value)} className="admin-input" placeholder="Homepage headline" />
<label className="flex items-center justify-between rounded-2xl border border-[var(--bg-2)] bg-black/[.045] p-4 cursor-pointer"><span><span className="block text-sm font-semibold text-[var(--text)]">WhatsApp contact channel</span><span className="mt-1 block text-xs text-[var(--text-muted)]">While OFF, every WhatsApp button, icon & link stays hidden site-wide (session / QR connection toggle).</span></span><input checked={whatsappEnabled} onChange={(e) => { setWhatsappEnabled(e.target.checked); save("whatsapp_enabled", e.target.checked); }} type="checkbox" className="h-5 w-5 accent-[var(--accent)] cursor-pointer" /></label>
<input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="admin-input" placeholder="WhatsApp number (10-digit)" disabled={!whatsappEnabled} /><ImageInput value={logo} onChange={setLogo} label="SITE LOGO (header + footer) — PNG transparency supported" placeholder="Logo URL or upload a PNG/JPG logo" transparent square maxDimension={512} /><input value={instagram} onChange={(e) => setInstagram(e.target.value)} className="admin-input" placeholder="Instagram URL" /><input value={youtube} onChange={(e) => setYoutube(e.target.value)} className="admin-input" placeholder="YouTube URL" /><button onClick={() => { save("homepage_headline", hero); save("whatsapp_number", whatsapp); save("logo_url", logo); save("instagram_url", instagram); save("youtube_url", youtube); }} className="admin-primary"><Settings /> SAVE PUBLIC SETTINGS</button></div></section>
    <section className="rounded-2xl border border-[var(--bg-2)] bg-black/[.03] p-6">
      <PanelTitle icon={Star} title="Browser favicon (separate from logo)" copy="Tab icon alag image se set hota hai — logo se independent. Square PNG (512x512 ya 256x256) best rehta hai, transparency bhi support hai." />
      <div className="mt-5 grid gap-3">
        <ImageInput value={favicon} onChange={setFavicon} label="FAVICON IMAGE (PNG / JPG / SVG)" placeholder="Favicon URL or upload a PNG" transparent square maxDimension={256} />
        <div className="flex items-center gap-3 rounded-2xl border border-[var(--bg-2)] bg-black/[.045] p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={favicon || "/api/favicon"} alt="Favicon preview" className="h-8 w-8 rounded-xl border border-[var(--bg-2)] bg-black/[.03] object-contain p-0.5" />
          <p className="text-[11px] leading-4 text-[var(--text-muted)]">
            {favicon ? "Yeh image browser tab me dikhegi." : "Abhi koi alag favicon set nahi hai — fallback me site logo use ho raha hai."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => save("favicon_url", favicon)} className="admin-primary"><Settings /> SAVE FAVICON</button>
          {favicon && <button onClick={() => { setFavicon(""); save("favicon_url", ""); }} className="rounded-2xl border border-[var(--bg-2)] px-4 py-3 text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text)]">RESET TO LOGO</button>}
        </div>
        <p className="text-[11px] leading-4 text-[var(--text-faint)]">Tip: favicon update karne ke baad browser tab ko hard-refresh karein (Ctrl+Shift+R) — browsers icon 5 min cache karte hain.</p>
      </div>
    </section>
    <section className="rounded-2xl border border-[var(--bg-2)] bg-black/[.03] p-6"><PanelTitle icon={Image} title="Featured Drop (hero card)" copy="Homepage hero image ke upar wala badge — label, title aur image yahi se change hote hain." /><div className="mt-5 grid gap-3"><label className="grid gap-2 text-[11px] font-semibold tracking-[0.005em] text-[var(--text-muted)]">SMALL LABEL <span className="font-normal normal-case tracking-normal text-[var(--text-faint)]">(default: FEATURED DROP)</span><input value={featuredLabel} onChange={(e) => setFeaturedLabel(e.target.value)} className="admin-input" placeholder="FEATURED DROP" /></label><label className="grid gap-2 text-[11px] font-semibold tracking-[0.005em] text-[var(--text-muted)]">BIG TITLE <span className="font-normal normal-case tracking-normal text-[var(--text-faint)]">(default: ELITE INVENTORY)</span><input value={featuredTitle} onChange={(e) => setFeaturedTitle(e.target.value)} className="admin-input" placeholder="ELITE INVENTORY" /></label><ImageInput value={featuredImage} onChange={setFeaturedImage} label="HERO IMAGE (khaali chhoda to pehli category ki image dikhegi)" placeholder="Image URL or upload image" /><button onClick={() => { save("featured_drop_label", featuredLabel); save("featured_drop_title", featuredTitle); save("featured_drop_image", featuredImage); }} className="admin-primary"><Settings /> SAVE FEATURED DROP</button></div></section>
    <section className="rounded-2xl border border-[var(--bg-2)] bg-gradient-to-br from-[var(--bg)] to-[var(--bg)] p-6">
      <PanelTitle icon={Gift} title="Payment & Checkout Control" copy="Control Checkout button behaviour & UPI QR. Premium glassmorphism panel." />
      <div className="mt-5 grid gap-4">
        <label className="grid gap-2 text-[11px] font-semibold tracking-[0.005em] text-[var(--text-muted)]">UPI ID <span className="font-normal normal-case tracking-normal text-[var(--text-faint)]">QR isi se generate hoga</span>
          <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="yourname@upi" className="admin-input text-sm" />
        </label>
        <label className="grid gap-2 text-[11px] font-semibold tracking-[0.005em] text-[var(--text-muted)]">CHECKOUT BUTTON ACTION
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setCheckoutMode("qr")} className={`rounded-2xl border px-3 py-3 text-[12px] font-medium transition ${checkoutMode === "qr" ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--sheet)]" : "border-[var(--bg-2)] bg-black/[.03] text-[var(--text-muted)] hover:text-[var(--text)]"}`}>QR payment</button>
            <button type="button" onClick={() => setCheckoutMode("whatsapp")} className={`rounded-2xl border px-3 py-3 text-[12px] font-medium transition ${checkoutMode === "whatsapp" ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--sheet)]" : "border-[var(--bg-2)] bg-black/[.03] text-[var(--text-muted)] hover:text-[var(--text)]"}`}>WhatsApp</button>
          </div>
          <p className="text-[11px] leading-4 text-[var(--text-muted)]">{checkoutMode === "qr" ? "User details ke baad instant UPI QR generate hoga — exact payable amount ke saath. Order auto-save." : "User details ke baad direct WhatsApp redirect (old flow). QR nahi dikhega."}{!whatsappEnabled && checkoutMode === "whatsapp" ? " WhatsApp channel is currently OFF — checkout automatically uses the QR flow until it is enabled above." : ""}</p>
        </label>
        <div className="flex gap-3 rounded-2xl border border-[var(--bg-2)] bg-black/[.045] p-4 items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrPreview} alt="UPI QR preview" width={80} height={80} className="h-20 w-20 rounded-2xl bg-black/[.03] p-1 shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[var(--accent)]">QR PREVIEW</p>
            <p className="mt-1 truncate text-xs font-semibold text-[var(--text)]">{upiId || "—"}</p>
            <p className="mt-1 text-[11px] leading-4 text-[var(--text-muted)]">Har order ka QR alag amount pe auto-banta hai. Coupon discount ke baad ka final amount.</p>
          </div>
        </div>
        <button onClick={() => { save("upi_id", upiId); save("checkout_mode", checkoutMode); }} className="admin-primary w-full justify-center"><Settings /> SAVE PAYMENT SETTINGS</button>
      </div>
    </section>
    <section className="rounded-2xl border border-[var(--bg-2)] bg-black/[.03] p-6 xl:col-span-2"><PanelTitle icon={Image} title="Operations" copy="Maintenance & content areas." /><div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><label className="flex flex-1 items-center justify-between rounded-2xl border border-[var(--bg-2)] bg-black/[.045] p-4 cursor-pointer"><span><span className="block text-sm font-semibold text-[var(--text)]">Maintenance mode</span><span className="mt-1 block text-xs text-[var(--text-muted)]">Live notice banner across storefront.</span></span><input checked={maintenance} onChange={(e) => { setMaintenance(e.target.checked); save("maintenance_mode", e.target.checked); }} type="checkbox" className="h-5 w-5 accent-[var(--accent)] cursor-pointer" /></label><p className="text-xs text-[var(--text-faint)] hidden sm:block">Payment settings upar alag se save hote hain</p></div></section></div>;
}

function PanelTitle({ icon: Icon, title, copy }: { icon: typeof Plus; title: string; copy: string }) { return <div><div className="flex items-center gap-2 text-[var(--accent)]"><Icon /><p className="text-[11px] font-semibold">MANAGEMENT</p></div><h2 className="mt-3 text-xl font-semibold text-[var(--text)]">{title}</h2><p className="mt-2 text-xs leading-5 text-[var(--text-muted)]">{copy}</p></div>; }
function ListHeader({ title, count }: { title: string; count: number }) { return <div className="flex items-center justify-between border-b border-[var(--bg-2)] p-5"><h2 className="font-semibold text-[var(--text)]">{title}</h2><span className="rounded-xl bg-black/[.045] px-2 py-1 text-[11px] font-bold text-[var(--text-muted)]">{count} ITEMS</span></div>; }
function Empty({ text }: { text: string }) { return <p className="p-9 text-center text-sm text-[var(--text-muted)]">{text}</p>; }
function Action({ onClick, label, icon: Icon, danger }: { onClick: () => void; label: string; icon: typeof Trash2; danger?: boolean }) { return <button onClick={onClick} className={`inline-flex items-center gap-1 rounded-xl border px-2 py-1 text-[11px] font-semibold ${danger ? "border-red-500/30 text-[var(--danger)]" : "border-[var(--bg-2)] text-[var(--text-muted)]"}`}><Icon />{label}</button>; }

function FeedbacksManager({ create, update, remove, onCountsChange }: { create: CatalogMutation; update: CatalogUpdate; remove: CatalogDelete; onCountsChange?: (pending: number) => void }) {
  type FeedbackItem = {
    id: string;
    name: string;
    review: string;
    rating: number;
    avatar?: string | null;
    isActive?: boolean;
    status?: string;
    submittedByEmail?: string | null;
    createdAt?: string;
  };
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [tab, setTab] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const empty = { name: "", review: "", rating: "5", avatar: "" };
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadFeedbacks = async () => {
    try {
      const res = await fetch("/api/admin/feedbacks", { cache: "no-store", credentials: "same-origin" });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.feedbacks) {
        setFeedbacks(data.feedbacks);
        onCountsChange?.(
          (data.feedbacks as FeedbackItem[]).filter((item) => (item.status ?? "approved") === "pending").length,
        );
      }
    } catch {}
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/feedbacks", { cache: "no-store", credentials: "same-origin" });
        const data = await res.json().catch(() => null);
        if (alive && res.ok && data?.feedbacks) {
          setFeedbacks(data.feedbacks);
          onCountsChange?.(
            (data.feedbacks as FeedbackItem[]).filter((item) => (item.status ?? "approved") === "pending").length,
          );
        }
      } catch {}
    })();
    return () => { alive = false; };
  }, [onCountsChange]);

  const submit = async () => {
    const data = { ...form, rating: Number(form.rating), isActive: true };
    const res = await fetch("/api/admin/feedbacks", {
      method: editingId ? "PATCH" : "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingId ? { id: editingId, ...data } : data),
    });
    if (res.ok) { setForm(empty); setEditingId(null); await loadFeedbacks(); }
  };

  /** Accept (show on site) / Deny (keep hidden) a player-submitted review. */
  const moderate = async (id: string, status: "approved" | "rejected" | "pending") => {
    setBusyId(id);
    try {
      await fetch("/api/admin/feedbacks", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      await loadFeedbacks();
    } finally {
      setBusyId(null);
    }
  };

  const startEdit = (f: FeedbackItem) => {
    setEditingId(f.id);
    setForm({ name: f.name, review: f.review, rating: String(f.rating ?? 5), avatar: f.avatar ?? "" });
  };

  const statusOf = (f: FeedbackItem) => (f.status ?? "approved") as "pending" | "approved" | "rejected";
  const counts = {
    pending: feedbacks.filter((f) => statusOf(f) === "pending").length,
    approved: feedbacks.filter((f) => statusOf(f) === "approved").length,
    rejected: feedbacks.filter((f) => statusOf(f) === "rejected").length,
    all: feedbacks.length,
  };
  const visible = tab === "all" ? feedbacks : feedbacks.filter((f) => statusOf(f) === tab);

  const STATUS_STYLE: Record<string, string> = {
    pending: "border-[var(--accent)]/30 bg-[var(--accent)]/10 text-[var(--accent)]",
    approved: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    rejected: "border-red-500/30 bg-red-500/10 text-[var(--danger)]",
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[.75fr_1.25fr]">
      <section className="h-fit rounded-2xl border border-[var(--bg-2)] bg-black/[.03] p-5">
        <PanelTitle icon={editingId ? PenLine : Plus} title={editingId ? "Edit Feedback" : "Add Player Feedback"} copy="Yahan se khud review add karein (turant live). Players ke submit kiye reviews right side me approval ke liye aate hain." />
        <div className="mt-5 grid gap-3">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Player name" className="admin-input" />
          <textarea value={form.review} onChange={(e) => setForm({ ...form, review: e.target.value })} placeholder="Review / comment" rows={4} className="admin-input resize-none py-3" style={{ height: "auto" }} />
          <div className="grid gap-3 sm:grid-cols-[.35fr_.65fr]">
            <input value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} type="number" min="1" max="5" placeholder="Rating 1-5" className="admin-input" />
            <ImageInput value={form.avatar} onChange={(avatar) => setForm({ ...form, avatar })} label="AVATAR IMAGE" />
          </div>
          <button onClick={submit} className="admin-primary">{editingId ? <PenLine /> : <Plus />} {editingId ? "UPDATE FEEDBACK" : "ADD FEEDBACK"}</button>
          {editingId && <button onClick={() => { setEditingId(null); setForm(empty); }} className="text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text)]">CANCEL</button>}
        </div>

        {counts.pending > 0 && (
          <div className="mt-5 flex items-start gap-2 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/10 p-3 text-[11px] font-bold leading-4 text-[var(--accent)]">
            <CircleAlert className="mt-0.5 shrink-0 text-sm" />
            {counts.pending} naya review approval ka wait kar raha hai. Accept karte hi website par live ho jayega.
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-[var(--bg-2)] bg-black/[.03]">
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--bg-2)] p-4">
          <h2 className="mr-auto font-semibold text-[var(--text)]">Player Feedbacks</h2>
          {([["pending", "Pending"], ["approved", "Live"], ["rejected", "Denied"], ["all", "All"]] as const).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
 tab === key ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--sheet)]" : "border-[var(--bg-2)] bg-black/[.03] text-[var(--text-muted)] hover:text-[var(--text)]"
 }`}
            >
              {label} ({counts[key]})
            </button>
          ))}
        </div>
        <div className="divide-y divide-[var(--bg-2)]">
          {visible.length ? visible.map((f) => {
            const status = statusOf(f);
            return (
              <div className="flex gap-3 p-4" key={f.id}>
                {f.avatar
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={f.avatar} alt={f.name} className="h-12 w-12 shrink-0 rounded-full object-cover" />
                  : <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-black/[.06] backdrop-blur-xl text-sm font-semibold text-[var(--accent)]">{f.name?.[0]?.toUpperCase() ?? "?"}</span>}
                <div className="min-w-0 grow">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[var(--text)]">{f.name}</p>
                    <span className="text-[var(--accent)]">{"★".repeat(Math.max(1, Math.min(5, f.rating || 5)))}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[status]}`}>{status}</span>
                    {f.isActive === false && <span className="rounded-full border border-[var(--bg-2)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]">HIDDEN</span>}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-muted)]">{f.review}</p>
                  {(f.submittedByEmail || f.createdAt) && (
                    <p className="mt-1 text-[11px] font-semibold text-[var(--text-faint)]">
                      {f.submittedByEmail ? `Submitted by ${f.submittedByEmail}` : "Added by admin"}
                      {f.createdAt ? ` · ${new Date(f.createdAt).toLocaleString("en-IN")}` : ""}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {status !== "approved" && (
                      <button
                        disabled={busyId === f.id}
                        onClick={() => moderate(f.id, "approved")}
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-400 disabled:opacity-50"
                      >
                        <ThumbsUp /> ACCEPT &amp; SHOW
                      </button>
                    )}
                    {status !== "rejected" && (
                      <button
                        disabled={busyId === f.id}
                        onClick={() => moderate(f.id, "rejected")}
                        className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--danger)] disabled:opacity-50"
                      >
                        <ThumbsDown /> DENY
                      </button>
                    )}
                    <Action onClick={() => startEdit(f)} label="Edit" icon={PenLine} />
                    <Action onClick={async () => { await fetch("/api/admin/feedbacks", { method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: f.id, isActive: f.isActive === false }) }); await loadFeedbacks(); }} label={f.isActive === false ? "Enable" : "Disable"} icon={Settings} />
                    <Action onClick={async () => { if (!confirm("Delete feedback permanently?")) return; await fetch("/api/admin/feedbacks", { method: "DELETE", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: f.id }) }); await loadFeedbacks(); }} label="Delete" icon={Trash2} danger />
                  </div>
                </div>
              </div>
            );
          }) : <Empty text={tab === "pending" ? "No reviews waiting for approval." : "Nothing here yet."} />}
        </div>
      </section>
    </div>
  );
}

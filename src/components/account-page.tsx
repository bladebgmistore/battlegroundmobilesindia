"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GridBackdrop, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { WhatsappInput, isCompleteWhatsapp } from "@/components/whatsapp-input";
import { formatINR } from "@/lib/store-data";
import { downloadInvoice } from "@/lib/invoice";
import { useStoreSettings } from "@/lib/use-store-settings";
import { formatWhatsapp } from "@/lib/phone";

import { ChevronRight, CircleAlert, CircleCheck, Clock, Download, KeyRound, LogOut, Mail, MessageSquare, Package, Phone, Plus, RefreshCw, Save, ShieldCheck, Trash2, User, Zap } from "lucide-react";

type User = {
  id: string;
  email: string | null;
  whatsapp: string | null;
  name: string;
  role: string;
};
type Order = {
  id: string;
  orderCode: string;
  productName: string;
  categorySlug?: string | null;
  customerName?: string | null;
  customerWhatsapp?: string | null;
  amount: number;
  originalAmount: number;
  discountAmount: number;
  status: string;
  createdAt: string;
  couponCode?: string | null;
  playerUid?: string | null;
  accountLoginType?: string | null;
  accountEmail?: string | null;
  accountPassword?: string | null;
  otpCode?: string | null;
  otpRequestStatus?: string | null;
  otpRequestPaid?: boolean;
  otpRequestedAt?: string | null;
  otpIssuedAt?: string | null;
  verificationPaid?: boolean;
  verificationPaidAt?: string | null;
  transactionRef?: string | null;
};

// The refundable verification fee a buyer pays to generate an OTP for a
// delivered account (₹1,499) or the website charge for UC / X-Suit / Super-Car
// (₹499). It is refunded to the buyer's UPI within 15-20 minutes. The amount is
// only shown on the payment page, not on the order card.

const STATUS_LABEL: Record<string, { label: string; className: string }> = {
  awaiting_contact: { label: "Awaiting contact", className: "bg-[var(--bg-2)] text-[var(--accent)]" },
  payment_review: { label: "Payment review", className: "bg-[var(--accent)]/[.08] text-[var(--accent)]" },
  payment_confirmed: { label: "Payment confirmed", className: "bg-[var(--bg-2)] text-[var(--accent)]" },
  delivered: { label: "Delivered", className: "bg-[var(--bg-2)] text-[var(--accent)]" },
  cancelled: { label: "Cancelled", className: "bg-[var(--danger)]/12 text-[var(--danger)]" },
};

export function statusInfo(status: string) {
  return STATUS_LABEL[status] ?? { label: status.replace(/_/g, " "), className: "bg-[var(--bg-2)] text-[var(--text-muted)]" };
}

/**
 * Account OTP panel.
 *
 * The 6-digit code is ALWAYS generated server-side — first automatically when
 * the admin confirms the purchase, and again each time an admin approves a
 * "Get New OTP" request. The customer never types it and the admin never has to.
 */
function OtpAction({ order }: { order: Order }) {
  const router = useRouter();
  const requestStatus = order.otpRequestStatus ?? "none";
  const otpReady = Boolean(order.otpCode);
  const pending = requestStatus === "pending";
  const rejected = requestStatus === "rejected";

  const requestNew = () => {
    router.push(
      `/verify?orderCode=${encodeURIComponent(order.orderCode)}&type=otp&amount=1499&product=${encodeURIComponent(order.productName)}`,
    );
  };

  return (
    <div className="mt-4 rounded-2xl border border-[var(--bg-2)] bg-black/[.045] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]"><KeyRound /> ACCOUNT OTP</p>
        {otpReady && (
          <span className="rounded-2xl bg-[var(--bg-2)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)]">
            ACTIVE · AUTO-GENERATED
          </span>
        )}
      </div>

      {otpReady ? (
        <div className="mt-3 rounded-2xl bg-black/[.04] backdrop-blur-xl p-3">
          <p className="text-[11px] font-semibold text-[var(--accent)]">YOUR 6-DIGIT OTP</p>
          <p className="mt-1 text-2xl font-semibold text-[var(--text)]">{order.otpCode}</p>
          <p className="mt-2 text-[11px] leading-4 text-[var(--text-muted)]">
            Use this OTP to complete your account sign-in. It is generated automatically by the store — never share it with anyone.
          </p>
        </div>
      ) : pending ? (
        <div className="mt-3 rounded-2xl border border-[#EDE7D8] bg-black/[.06] backdrop-blur-xl p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent)]"><Clock /> OTP REQUEST PENDING APPROVAL</p>
          <p className="mt-1.5 text-[11px] leading-4 text-[var(--accent)]">
            Your verification payment is confirmed. As soon as the admin approves this request a brand-new 6-digit OTP is generated here automatically.
          </p>
        </div>
      ) : (
        <p className="mt-2 text-[11px] leading-5 text-[var(--text-muted)]">
          {rejected
            ? "Your last OTP request was not approved. You can submit a fresh request below."
            : "Your OTP is generated automatically once the store team confirms your purchase. If it expires or stops working, request a new one."}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={requestNew}
          disabled={pending}
          className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw /> GET NEW OTP
        </button>
        {order.otpIssuedAt && (
          <span className="inline-flex items-center gap-1.5 self-center text-[11px] font-bold text-[var(--text-faint)]">
            <Zap /> Issued {new Date(order.otpIssuedAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
          </span>
        )}
      </div>

      {pending && (
        <p className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent)]">
          <CircleCheck /> Verification payment received — the refund returns to your UPI within 15–20 minutes.
        </p>
      )}
    </div>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const { upiId, whatsappNumber, whatsappEnabled } = useStoreSettings();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoaded, setOrdersLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<"orders" | "profile">("orders");

  // Profile form
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Logout
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (!data?.authenticated || !data.user) {
          router.replace("/login");
          return;
        }
        const u = data.user as User;
        setUser(u);
        setName(u.name);
        setEmail(u.email ?? "");
        setWhatsapp(u.whatsapp ?? "");

        const orderRes = await fetch("/api/account/orders", { credentials: "same-origin", cache: "no-store" });
        const orderData = await orderRes.json().catch(() => null);
        if (orderData?.ok) setOrders(orderData.orders ?? []);
        setOrdersLoaded(true);
      } catch {
        router.replace("/login");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  /**
   * Keep the order list fresh while it is on screen: when an admin approves a
   * "Get New OTP" request the new 6-digit code appears here automatically,
   * without the buyer having to reload the page.
   */
  useEffect(() => {
    if (activeTab !== "orders") return;
    let alive = true;
    const refresh = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/account/orders", { credentials: "same-origin", cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (alive && data?.ok) setOrders(data.orders ?? []);
      } catch {
        // next tick retries
      }
    };
    const timer = setInterval(() => void refresh(), 15000);
    return () => { alive = false; clearInterval(timer); };
  }, [activeTab]);

  const applyUser = (u: User) => {
    setUser(u);
    setName(u.name);
    setEmail(u.email ?? "");
    setWhatsapp(u.whatsapp ?? "");
  };

  // The global post-signup prompt writes the number too — stay in sync.
  useEffect(() => {
    const onProfileUpdate = (event: Event) => {
      const detail = (event as CustomEvent<User>).detail;
      if (detail?.id) applyUser(detail);
    };
    window.addEventListener("bgmi:profile-updated", onProfileUpdate);
    return () => window.removeEventListener("bgmi:profile-updated", onProfileUpdate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveProfile = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setProfileMsg(null);
    // Empty is allowed (the field is simply "not added"); a partial number is not.
    if (whatsapp && !isCompleteWhatsapp(whatsapp)) {
      setProfileMsg({ type: "err", text: "Enter a complete WhatsApp number with its country code." });
      return;
    }
    setProfileBusy(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, whatsapp }),
        credentials: "same-origin",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setProfileMsg({ type: "err", text: data?.error ?? "Could not save changes." });
        return;
      }
      applyUser(data.user as User);
      setProfileMsg({ type: "ok", text: "Profile updated." });
    } catch {
      setProfileMsg({ type: "err", text: "Could not save changes." });
    } finally {
      setProfileBusy(false);
    }
  };

  /** Remove the saved number (the field clears — no dummy value is shown). */
  const removeWhatsapp = async () => {
    if (!user?.whatsapp) return;
    if (!confirm("Remove your saved WhatsApp number?")) return;
    setProfileBusy(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsapp: "" }),
        credentials: "same-origin",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.user) {
        setProfileMsg({ type: "err", text: data?.error ?? "Could not remove the number." });
        return;
      }
      applyUser(data.user as User);
      setProfileMsg({ type: "ok", text: "WhatsApp number removed." });
    } catch {
      setProfileMsg({ type: "err", text: "Could not remove the number." });
    } finally {
      setProfileBusy(false);
    }
  };

  const logout = () => {
    setLoggingOut(true);
    // Clears the signed Google session cookie server-side, then back to login.
    window.location.href = "/auth/logout";
  };

  if (loading) {
    return (
      <>
        <GridBackdrop />
        <SiteHeader />
        <main className="mx-auto grid min-h-[60vh] max-w-[1100px] place-items-center px-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text-muted)]"><RefreshCw className="animate-spin" /> Loading your account…</div>
        </main>
      </>
    );
  }

  if (!user) return null;

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-5 py-12 lg:px-8 lg:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold text-[var(--accent)]">MY ACCOUNT</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-.04em] text-[var(--text)]">Hi, {user.name}</h1>
            <p className="mt-2 text-sm text-[var(--text-muted)]">View your orders and manage your profile.</p>
          </div>
          <button onClick={logout} disabled={loggingOut} className="btn-outline flex items-center gap-2 text-xs font-semibold">
            <LogOut />{loggingOut ? "SIGNING OUT..." : "SIGN OUT"}
          </button>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[220px_1fr]">
          {/* Tabs */}
          <aside className="premium-card h-fit p-2">
            <button
              onClick={() => setActiveTab("orders")}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold transition ${activeTab === "orders" ? "bg-[var(--accent)] text-[var(--sheet)]" : "text-[var(--text-soft)] hover:bg-white/[.72]"}`}
            >
              <Package /> My Orders <ChevronRight className="ml-auto" />
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`mt-1 flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold transition ${activeTab === "profile" ? "bg-[var(--accent)] text-[var(--sheet)]" : "text-[var(--text-soft)] hover:bg-white/[.72]"}`}
            >
              <User /> Profile & Security <ChevronRight className="ml-auto" />
            </button>
            <div className="mt-3 border-t border-black/[.1] px-4 py-3 text-[11px] font-bold text-[var(--text-faint)]">
              <ShieldCheck className="mr-1 inline" /> Session protected
            </div>
          </aside>

          {/* Content */}
          <section className="grid gap-6">
            {activeTab === "orders" && (
              <div className="premium-card overflow-hidden p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold tracking-[-.03em] text-[var(--text)]">Your Orders</h2>
                  <span className="text-xs font-bold text-[var(--text-muted)]">{orders.length} {orders.length === 1 ? "order" : "orders"}</span>
                </div>

                {!ordersLoaded ? (
                  <div className="mt-8 flex items-center gap-2 text-sm font-bold text-[var(--text-muted)]"><RefreshCw className="animate-spin" /> Loading orders…</div>
                ) : orders.length === 0 ? (
                  <div className="mt-8 rounded-2xl border border-dashed border-black/[.1] p-10 text-center">
                    <Package className="mx-auto text-3xl text-[var(--text-faint)]" />
                    <p className="mt-3 text-sm font-bold text-[var(--text-soft)]">No orders yet</p>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">Orders you place while signed in will appear here.</p>
                    <a href="/accounts" className="btn-primary mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold">BROWSE ACCOUNTS</a>
                  </div>
                ) : (
                  <div className="mt-6 grid gap-3">
                    {orders.map((order) => {
                      const st = statusInfo(order.status);
                      const isAccount = order.categorySlug === "accounts";
                      // The next step (reveal credentials / GET OTP / confirm order) is
                      // triggered once the order is payment-confirmed or delivered.
                      const delivered = order.status === "payment_confirmed" || order.status === "delivered";
                      const hasCreds = isAccount && delivered && Boolean(order.accountLoginType && order.accountEmail && order.accountPassword);
                      const websiteChargeUrl = `/verify?orderCode=${encodeURIComponent(order.orderCode)}&type=charge&amount=499&product=${encodeURIComponent(order.productName)}`;
                      return (
                        <div key={order.id} className="rounded-2xl border border-black/[.08] p-4 sm:p-5">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="text-[11px] font-semibold text-[var(--accent)]">{order.orderCode}</p>
                              <h3 className="mt-1 text-sm font-semibold text-[var(--text)]">{order.productName}</h3>
                              <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--text-muted)]">
                                <span className="inline-flex items-center gap-1"><Clock /> {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                                {order.playerUid && <span className="inline-flex items-center gap-1">UID: {order.playerUid}</span>}
                              </div>
                            </div>
                            <div className="text-right">
                              <span className={`inline-block rounded-2xl px-2.5 py-1 text-[11px] font-bold ${st.className}`}>{st.label}</span>
                              <p className="mt-2 text-sm font-semibold text-[var(--text)]">{formatINR(order.amount)}</p>
                              <button
                                type="button"
                                onClick={() => router.push(`/support?orderId=${order.id}`)}
                                className="mt-2 inline-flex items-center gap-1.5 rounded-2xl border border-[var(--accent)] px-3 py-1.5 text-[11px] font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--sheet)]"
                              >
                                <MessageSquare /> CHAT WITH ADMIN
                              </button>
                            </div>
                          </div>
                          {/* Delivered → invoice (generate, print & download) */}
                          {order.status === "delivered" && (
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--bg-2)] bg-black/[.045] p-3.5">
                              <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent)]">
                                <CircleCheck /> Product delivered — your invoice is ready
                              </p>
                              <button
                                onClick={() =>
                                  downloadInvoice(
                                    { ...order, customerName: order.customerName ?? user.name, customerWhatsapp: order.customerWhatsapp ?? user.whatsapp },
                                    { upiId, whatsappNumber, whatsappEnabled },
                                  )
                                }
                                className="btn-outline inline-flex items-center gap-2 !py-2.5 !px-4 text-[11px] font-semibold"
                              >
                                <Download /> INVOICE — GENERATE & DOWNLOAD
                              </button>
                            </div>
                          )}

                          {/* Payment confirmed / delivered → reveal account credentials + GET OTP */}
                          {delivered && isAccount && (
                            <div className="mt-4 rounded-2xl bg-black/[.04] backdrop-blur-xl p-4">
                              <p className="flex items-center gap-2 text-[11px] font-semibold text-[var(--accent)]"><KeyRound /> ACCOUNT ID & PASSWORD</p>
                              {hasCreds ? (
                                <div className="mt-3 grid gap-2 rounded-2xl bg-black/[.04] backdrop-blur-xl p-4 text-xs">
                                  <div className="flex justify-between"><span className="text-[var(--text-muted)]">Order ID</span><span className="font-semibold text-[var(--accent)]">{order.orderCode}</span></div>
                                  <div className="flex justify-between"><span className="text-[var(--text-muted)]">Account Login Type</span><span className="font-semibold text-[var(--text)]">{order.accountLoginType}</span></div>
                                  <div className="flex justify-between"><span className="text-[var(--text-muted)]">Mail</span><span className="font-semibold text-[var(--text)]">{order.accountEmail}</span></div>
                                  <div className="flex justify-between"><span className="text-[var(--text-muted)]">Password</span><span className="font-semibold text-[var(--text)]">{order.accountPassword}</span></div>
                                </div>
                              ) : (
                                <p className="mt-2 text-[11px] text-[var(--text-muted)]">Credentials will be shown here once your order is confirmed and delivered.</p>
                              )}

                              {/* Auto-generated OTP + Get New OTP request */}
                              <OtpAction order={order} />
                            </div>
                          )}

                          {/* Confirmed/delivered non-account order → one website-charge action */}
                          {delivered && !isAccount && (
                            <button
                              type="button"
                              onClick={() => router.push(websiteChargeUrl)}
                              className="btn-primary mt-4 inline-flex items-center gap-2 px-5 py-3 text-[11px] font-semibold"
                            >
                              <CircleCheck /> CONFIRM ORDER
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === "profile" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <form onSubmit={saveProfile} className="premium-card p-6 sm:p-8">
                  <h2 className="text-xl font-semibold tracking-[-.03em] text-[var(--text)]">Profile</h2>
                  <div className="mt-6 grid gap-4">
                    <label className="grid gap-2 text-[11px] font-semibold text-[var(--text-soft)]">
                      YOUR NAME
                      <input value={name} onChange={(e) => setName(e.target.value)} required className="form-input" />
                    </label>
                    <label className="grid gap-2 text-[11px] font-semibold text-[var(--text-soft)]">
                      EMAIL ADDRESS (GOOGLE)
                      <div className="relative">
                        <input value={email} readOnly disabled type="email" className="form-input pl-10 opacity-70" />
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-faint)]" />
                      </div>
                    </label>
                    <div className="grid gap-2">
                      <label htmlFor="profile-whatsapp" className="flex items-center justify-between text-[11px] font-semibold text-[var(--text-soft)]">
                        <span>WHATSAPP NUMBER</span>
                      </label>
                      <WhatsappInput
                        id="profile-whatsapp"
                        value={whatsapp}
                        onChange={(next) => { setWhatsapp(next); setProfileMsg(null); }}
                        placeholder="Add your WhatsApp number"
                        invalid={profileMsg?.type === "err" && Boolean(whatsapp) && !isCompleteWhatsapp(whatsapp)}
                      />
                    </div>
                    {profileMsg && (
                      <p className={`flex items-center gap-2 rounded-2xl p-3 text-xs font-bold ${profileMsg.type === "ok" ? "bg-[var(--bg-2)] text-[var(--accent)]" : "bg-red-500/100/10 text-[var(--danger)]"}`}>
                        {profileMsg.type === "ok" ? <CircleCheck /> : <CircleAlert />}{profileMsg.text}
                      </p>
                    )}
                    <button disabled={profileBusy} className="btn-primary flex items-center justify-center gap-2 py-3.5 text-xs font-semibold disabled:opacity-50">
                      <Save />{profileBusy ? "SAVING..." : "SAVE CHANGES"}
                    </button>
                  </div>
                </form>

                <div className="premium-card p-6 sm:p-8">
                  <h2 className="text-xl font-semibold tracking-[-.03em] text-[var(--text)]">Sign-in &amp; Security</h2>
                  <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">
                    This store uses <strong>Google Sign-In</strong>. There is no store password to manage — your
                    password, 2-step verification and device security are handled by Google.
                  </p>
                  <div className="mt-5 divide-y divide-[var(--bg)] rounded-2xl border border-black/[.08]">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                      <span className="flex items-center gap-2 text-[11px] font-semibold text-[var(--text-muted)]"><Mail /> EMAIL ADDRESS</span>
                      <span className="text-xs font-bold text-[var(--text)]">{user.email || "—"}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                      <span className="flex items-center gap-2 text-[11px] font-semibold text-[var(--text-muted)]"><Phone /> WHATSAPP NUMBER</span>
                      {user.whatsapp ? (
                        <span className="flex items-center gap-3">
                          <span className="text-xs font-bold text-[var(--text)]">{formatWhatsapp(user.whatsapp)}</span>
                          <button
                            type="button"
                            onClick={() => setActiveTab("profile")}
                            className="text-[11px] font-semibold text-[var(--accent)] hover:underline"
                          >
                            CHANGE
                          </button>
                          <button
                            type="button"
                            onClick={() => void removeWhatsapp()}
                            disabled={profileBusy}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--danger)] hover:underline disabled:opacity-50"
                          >
                            <Trash2 /> REMOVE
                          </button>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveTab("profile")}
                          className="inline-flex items-center gap-1 rounded-2xl border border-[var(--accent)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--sheet)]"
                        >
                          <Plus /> ADD PHONE NUMBER
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[var(--accent)]/25 bg-[var(--accent)]/10 px-4 py-3 text-xs font-bold text-[var(--accent)]">
                    <CircleCheck className="shrink-0 text-base" /> Signed in with Google
                  </div>
                  <a href="https://myaccount.google.com/security" target="_blank" rel="noreferrer" className="btn-outline mt-5 flex items-center justify-center gap-2 py-3.5 text-xs font-semibold">
                    <ShieldCheck /> MANAGE GOOGLE SECURITY
                  </a>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

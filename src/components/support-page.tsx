"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FiArrowLeft, FiClock, FiPackage, FiRefreshCw } from "react-icons/fi";
import { GridBackdrop, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { SupportChat } from "@/components/support-chat";
import { statusInfo } from "@/components/account-page";
import { formatINR } from "@/lib/store-data";

type Ticket = {
  id: string;
  orderId: string;
  orderCode: string;
  productName: string;
  status: string;
  createdAt: string;
};

type OrderSnapshot = {
  id: string;
  orderCode: string;
  productName: string;
  status: string;
  amount: number;
  createdAt: string;
} | null;

/**
 * Buyer-side "Chat with Admin" page — one support ticket per order.
 * Opened from My Orders (/account) via the "Chat with Admin" button, or from
 * the notification bell ("Admin replied to Order #…").
 *
 * /support?orderId=<order id>  → opens (or creates) the ticket for that order
 * /support?orderId=…&ticket=<ticket id> → deep link straight into the chat
 */
export default function SupportPage() {
  const params = useSearchParams();
  const orderId = params.get("orderId") ?? "";
  const ticketParam = params.get("ticket") ?? "";

  const [loading, setLoading] = useState(true);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [order, setOrder] = useState<OrderSnapshot>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!orderId && !ticketParam) {
        setError("Missing order reference. Open this page from one of your orders.");
        setLoading(false);
        return;
      }
      try {
        let ticketRow: Ticket | null = null;
        let orderRow: OrderSnapshot = null;

        if (ticketParam) {
          // Deep link straight into an existing conversation.
          const res = await fetch(`/api/support/tickets/${ticketParam}/messages`, { cache: "no-store", credentials: "same-origin" });
          const data = await res.json().catch(() => null);
          if (res.ok && data?.ticket) {
            ticketRow = data.ticket;
            const orderRes = await fetch(`/api/support/tickets?orderId=${encodeURIComponent(data.ticket.orderId)}`, { cache: "no-store", credentials: "same-origin" });
            const orderData = await orderRes.json().catch(() => null);
            orderRow = orderData?.order ?? null;
          }
        } else {
          // Open-or-create the ticket for this order.
          const existing = await fetch(`/api/support/tickets?orderId=${encodeURIComponent(orderId)}`, { cache: "no-store", credentials: "same-origin" });
          if (existing.ok) {
            const data = await existing.json().catch(() => null);
            ticketRow = data?.ticket ?? null;
            orderRow = data?.order ?? null;
          } else {
            const created = await fetch("/api/support/tickets", {
              method: "POST",
              credentials: "same-origin",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderId }),
            });
            const data = await created.json().catch(() => null);
            if (created.ok && data?.ticket) {
              ticketRow = data.ticket;
              orderRow = data.order ?? null;
            } else {
              throw new Error(data?.error ?? "Could not open a support ticket for this order.");
            }
          }
        }

        if (!alive) return;
        if (!ticketRow) throw new Error("Could not open a support ticket for this order.");
        setTicket(ticketRow);
        setOrder(orderRow);

        // Opening the chat clears its "Admin replied" bell alerts.
        fetch("/api/notifications", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ticketId: ticketRow.id }),
        }).catch(() => undefined);
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "Could not open the support chat.");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [orderId, ticketParam]);

  const st = statusInfo(order?.status ?? ticket?.status ?? "open");

  return (
    <>
      <GridBackdrop />
      <SiteHeader />
      <main className="mx-auto flex min-h-[70vh] w-full max-w-[1400px] flex-col px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <Link
          href="/account"
          className="inline-flex w-fit items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[.14em] text-[#5c5e58] transition-colors hover:text-[#f4f4f2]"
        >
          <FiArrowLeft /> Back to my orders
        </Link>

        {loading ? (
          <div className="grid flex-1 place-items-center py-24">
            <div className="flex items-center gap-2.5 border border-white/[.1] bg-[#0d0e13] px-4 py-3">
              <FiRefreshCw className="animate-spin text-[#c8ff3d]" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-[.14em] text-[#8a8c85]">
                Opening your support ticket…
              </span>
            </div>
          </div>
        ) : error ? (
          <div className="mt-8 border border-dashed border-white/15 px-6 py-14 text-center">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[.16em] text-[#ff5b5b]">Ticket unavailable</p>
            <p className="mx-auto mt-3 max-w-md text-[13px] leading-6 text-[#8a8c85]">{error}</p>
            <Link href="/account" className="btn-primary mt-6">
              Go to my orders
            </Link>
          </div>
        ) : ticket ? (
          <section className="mt-6 flex min-h-[60vh] flex-col overflow-hidden border border-white/[.1] bg-[#0d0e13]">
            {/* ticket header */}
            <header className="border-b border-white/[.09]">
              <div className="flex flex-wrap items-start justify-between gap-3 px-4 py-3.5 sm:px-5">
                <div className="min-w-0">
                  <p className="font-mono text-[9px] font-bold uppercase tracking-[.18em] text-[#c8ff3d]">
                    Support Ticket · {ticket.orderCode}
                  </p>
                  <h1 className="mt-1.5 flex items-center gap-2 font-display text-[17px] font-black uppercase leading-tight tracking-[-.02em] text-[#f4f4f2]">
                    <FiPackage className="shrink-0 text-[14px] text-[#8a8c85]" />
                    <span className="line-clamp-1">{order?.productName ?? ticket.productName}</span>
                  </h1>
                </div>
                <span className={`inline-block h-fit border px-2.5 py-1 font-mono text-[8.5px] font-bold uppercase tracking-[.14em] ${st.className}`}>
                  {st.label}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/[.09] px-4 py-2 sm:px-5">
                <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[.1em] text-[#5c5e58]">
                  <FiClock className="text-[10px]" />
                  {new Date(ticket.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>
                {order && (
                  <span className="font-mono text-[9px] uppercase tracking-[.1em] text-[#5c5e58]">
                    Amount <b className="text-[#f4f4f2]">{formatINR(order.amount)}</b>
                  </span>
                )}
              </div>

              <p className="border-t border-white/[.09] px-4 py-2.5 text-[11px] leading-5 text-[#8a8c85] sm:px-5">
                Chat directly with the store team about this order. Attach payment proofs or error
                screenshots if needed.
              </p>
            </header>

            <SupportChat
              ticketId={ticket.id}
              apiBase="/api/support/tickets"
              viewer="user"
              emptyHint="No messages yet — tell us what you need help with."
            />
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}

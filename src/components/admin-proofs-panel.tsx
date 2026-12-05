"use client";

import { useCallback, useEffect, useState } from "react";
import { ImageInput } from "@/components/image-input";
import { formatINR } from "@/lib/store-data";
import { generateOrderCode, PLACEHOLDER_PROOF_IMAGE, type Proof } from "@/lib/proof-shared";

import { CircleCheck, Eye, EyeOff, PenLine, Plus, RefreshCw, Shuffle, Trash2 } from "lucide-react";

type ProofForm = {
  customerName: string;
  orderCode: string;
  productTitle: string;
  amount: string;
  deliveredAt: string;
  proofImage: string;
  isActive: boolean;
};

const EMPTY_FORM: ProofForm = {
  customerName: "",
  orderCode: "",
  productTitle: "",
  amount: "",
  deliveredAt: "",
  proofImage: "",
  isActive: true,
};



const toDateInput = (iso: string | null) => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

const deliveredLabel = (iso: string | null) => {
  if (!iso) return "Date not set";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Date not set";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

function PanelHeader({ icon: Icon, title, copy }: { icon: typeof Plus; title: string; copy: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 text-[#a3ff12]">
        <Icon />
        <p className="text-[10px] font-semibold tracking-[.14em]">MANAGEMENT</p>
      </div>
      <h2 className="mt-3 text-xl font-semibold text-[#f1f5f9]">{title}</h2>
      <p className="mt-2 text-xs leading-5 text-slate-400">{copy}</p>
    </div>
  );
}

function Action({ onClick, label, icon: Icon, danger = false }: { onClick: () => void; label: string; icon: typeof Plus; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`grid h-8 w-8 place-items-center rounded-[2px] border text-sm transition ${
        danger
          ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
          : "border-white/[.1] text-slate-400 hover:border-[#a3ff12]/40 hover:text-[#a3ff12]"
      }`}
    >
      <Icon />
    </button>
  );
}

/**
 * Admin → Customer Proofs.
 *
 * Publishes verified order deliveries to the public /proofs page: customer
 * name, order id (auto #ORD-xxxx when left blank), product title, amount (₹),
 * delivery date and the proof image / invoice (uploaded screenshots are
 * compressed in the browser before they are stored). New proofs appear on
 * the live site immediately. Visible to owner, admin and manager.
 */
export default function AdminProofsPanel() {
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProofForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const flash = (kind: "ok" | "err", text: string) => {
    setNotice({ kind, text });
    setTimeout(() => setNotice(null), 3500);
  };

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/proofs", { cache: "no-store", credentials: "same-origin" });
      const body = await res.json().catch(() => null);
      // On failure the previous (last good) list stays on screen.
      if (res.ok) setProofs(Array.isArray(body?.proofs) ? body.proofs : []);
      else flash("err", body?.error ?? "Could not load proofs.");
    } catch {
      flash("err", "Network error while loading proofs.");
    }
  }, []);

  useEffect(() => {
    let alive = true;
    void (async () => {
      await load();
      if (alive) setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const submit = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        customerName: form.customerName,
        productTitle: form.productTitle,
        amount: Number(form.amount),
        proofImage: form.proofImage,
        isActive: form.isActive,
        deliveredAt: form.deliveredAt || undefined,
      };
      if (form.orderCode.trim()) payload.orderCode = form.orderCode;

      const res = await fetch("/api/admin/proofs", {
        method: editingId ? "PATCH" : "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { id: editingId, ...payload } : payload),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        flash("err", body?.error ?? "Could not save this proof.");
        return;
      }
      flash("ok", editingId ? "Proof updated — live on the website." : "Proof published — live on the website.");
      resetForm();
      await load();
    } catch {
      flash("err", "Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this proof permanently?")) return;
    try {
      const res = await fetch("/api/admin/proofs", {
        method: "DELETE",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        flash("err", body?.error ?? "Could not delete this proof.");
        return;
      }
      flash("ok", "Proof deleted.");
      if (editingId === id) resetForm();
      await load();
    } catch {
      flash("err", "Network error while deleting.");
    }
  };

  const toggleActive = async (proof: Proof) => {
    try {
      const res = await fetch("/api/admin/proofs", {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: proof.id, isActive: !proof.isActive }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        flash("err", body?.error ?? "Could not update visibility.");
        return;
      }
      await load();
    } catch {
      flash("err", "Network error while updating.");
    }
  };

  const startEdit = (proof: Proof) => {
    setEditingId(proof.id);
    setForm({
      customerName: proof.customerName,
      orderCode: proof.orderCode,
      productTitle: proof.productTitle,
      amount: String(proof.amount),
      deliveredAt: toDateInput(proof.deliveredAt),
      proofImage: proof.proofImage ?? "",
      isActive: proof.isActive,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
      {/* Add / edit form */}
      <section className="h-fit rounded-[2px] border border-white/[.1] bg-[#161719] p-5">
        <PanelHeader
          icon={editingId ? PenLine : Plus}
          title={editingId ? "Edit Customer Proof" : "Add Customer Proof"}
          copy="Publishes a verified delivery to /proofs immediately. Leave the Order ID blank to auto-generate a random #ORD-xxxx."
        />
        <div className="mt-5 grid gap-3">
          <label className="grid gap-2 text-[10px] font-semibold tracking-wide text-slate-400">
            CUSTOMER NAME
            <input
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              placeholder="e.g. Rahul Sharma"
              className="admin-input"
            />
          </label>
          <label className="grid gap-2 text-[10px] font-semibold tracking-wide text-slate-400">
            ORDER ID <span className="font-normal normal-case tracking-normal text-slate-500">(blank = auto #ORD-xxxx)</span>
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <input
                value={form.orderCode}
                onChange={(e) => setForm({ ...form, orderCode: e.target.value })}
                placeholder="#ORD-4127"
                className="admin-input font-mono"
              />
              <button
                type="button"
                onClick={() => setForm({ ...form, orderCode: generateOrderCode() })}
                className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-white/[.1] bg-[#161719] px-3 text-[10px] font-semibold text-[#a3ff12] hover:bg-[#1c1c1e]"
              >
                <Shuffle /> RANDOM
              </button>
            </div>
          </label>
          <label className="grid gap-2 text-[10px] font-semibold tracking-wide text-slate-400">
            PRODUCT TITLE
            <input
              value={form.productTitle}
              onChange={(e) => setForm({ ...form, productTitle: e.target.value })}
              placeholder="Exact product title the customer bought"
              className="admin-input"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-2 text-[10px] font-semibold tracking-wide text-slate-400">
              AMOUNT (₹)
              <input
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                type="number"
                min={1}
                placeholder="e.g. 1299"
                className="admin-input"
              />
            </label>
            <label className="grid gap-2 text-[10px] font-semibold tracking-wide text-slate-400">
              DELIVERED ON
              <input
                value={form.deliveredAt}
                onChange={(e) => setForm({ ...form, deliveredAt: e.target.value })}
                type="date"
                className="admin-input"
              />
            </label>
          </div>
          <ImageInput
            value={form.proofImage}
            onChange={(proofImage) => setForm({ ...form, proofImage })}
            label="PROOF IMAGE / INVOICE"
            placeholder="Paste image URL or upload the invoice / payment screenshot"
            maxDimension={1280}
          />
          <label className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-wide text-slate-400">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 accent-[#65a30d]"
            />
            VISIBLE ON /proofs (uncheck to hide without deleting)
          </label>
          <div className="flex items-center gap-3">
            <button onClick={submit} disabled={saving} className="admin-primary disabled:opacity-60">
              {saving ? <RefreshCw className="animate-spin" /> : editingId ? <PenLine /> : <Plus />}
              {saving ? "SAVING…" : editingId ? "SAVE CHANGES" : "PUBLISH PROOF"}
            </button>
            {editingId && (
              <button onClick={resetForm} className="text-[10px] font-semibold tracking-[.12em] text-slate-400 hover:text-[#f1f5f9]">
                CANCEL EDITING
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Proofs list */}
      <section className="overflow-hidden rounded-[2px] border border-white/[.1] bg-[#161719]">
        <div className="flex items-center justify-between border-b border-white/[.1] px-5 py-4">
          <div>
            <h2 className="font-semibold text-[#f1f5f9]">Published proofs</h2>
            <p className="mt-1 text-xs text-slate-400">{proofs.length} total · {proofs.filter((p) => p.isActive).length} visible on the website</p>
          </div>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-2 rounded-[2px] border border-white/[.1] px-3 py-2 text-[10px] font-semibold text-[#a3ff12] transition hover:bg-[#1c1c1e]"
          >
            <RefreshCw className={loading ? "animate-spin" : ""} /> REFRESH
          </button>
        </div>

        {notice && (
          <div className={`border-b px-5 py-3 text-xs font-bold ${notice.kind === "ok" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" : "border-red-500/30 bg-red-500/10 text-red-400"}`}>
            {notice.text}
          </div>
        )}

        <div className="divide-y divide-[#2a2a2d]">
          {loading && proofs.length === 0 ? (
            <div className="p-8 text-center text-xs font-bold text-slate-400">Loading proofs…</div>
          ) : proofs.length === 0 ? (
            <div className="p-8 text-center text-xs font-bold text-slate-400">No proofs yet — publish the first verified delivery on the left.</div>
          ) : (
            proofs.map((proof) => (
              <div key={proof.id} className={`flex flex-wrap items-center gap-4 p-4 ${proof.isActive ? "" : "bg-[#1c1c1e] opacity-75"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={proof.proofImage || PLACEHOLDER_PROOF_IMAGE}
                  alt={`Proof ${proof.orderCode}`}
                  className="h-16 w-20 shrink-0 rounded-[2px] border border-white/[.1] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-[#f1f5f9]">{proof.customerName}</p>
                    <span className="rounded bg-[#a3ff12]/[.08] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#a3ff12]">{proof.orderCode}</span>
                    {proof.isActive ? (
                      <span className="inline-flex items-center gap-1 rounded-[2px] border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-semibold uppercase text-emerald-400">
                        <CircleCheck /> Visible
                      </span>
                    ) : (
                      <span className="rounded-[2px] border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[9px] font-semibold uppercase text-amber-400">Hidden</span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-xs font-medium text-slate-400">{proof.productTitle}</p>
                  <p className="mt-1 text-[11px] font-bold text-[#a3ff12]">
                    {formatINR(proof.amount)} · {deliveredLabel(proof.deliveredAt)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Action onClick={() => startEdit(proof)} label="Edit" icon={PenLine} />
                  <Action onClick={() => toggleActive(proof)} label={proof.isActive ? "Hide from website" : "Show on website"} icon={proof.isActive ? EyeOff : Eye} />
                  <Action onClick={() => remove(proof.id)} label="Delete" icon={Trash2} danger />
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

import { CircleCheck, CircleX, Clock } from "lucide-react";

/** Points with thousands separators and an explicit sign, e.g. "+1,250" / "−2,000". */
export function formatSignedPoints(points: number): string {
  if (points === 0) return "0";
  const absolute = Math.abs(points).toLocaleString("en-IN");
  return points > 0 ? `+${absolute}` : `−${absolute}`;
}

export function formatPoints(points: number): string {
  return points.toLocaleString("en-IN");
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

const STATUS_STYLE: Record<string, { label: string; className: string; icon: typeof Clock }> = {
  credited: { label: "CREDITED", className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30", icon: CircleCheck },
  reversed: { label: "REVERSED", className: "bg-red-500/10 text-[var(--danger)] border-red-500/30", icon: CircleX },
  pending: { label: "PENDING", className: "bg-[var(--accent)]/10 text-[var(--accent)] border-[var(--accent)]/30", icon: Clock },
  completed: { label: "COMPLETED", className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30", icon: CircleCheck },
  rejected: { label: "REFUNDED", className: "bg-red-500/10 text-[var(--danger)] border-red-500/30", icon: CircleX },
};

/** Coloured status pill used by the dashboard, the points store and the admin panel. */
export function StatusChip({ status }: { status: string }) {
  const style = STATUS_STYLE[status] ?? { label: status.toUpperCase(), className: "bg-[var(--bg-2)] text-[var(--text-muted)] border-black/[.1]", icon: Clock };
  const Icon = style.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-2xl border px-2 py-1 text-[11px] font-semibold ${style.className}`}>
      <Icon className="text-xs" /> {style.label}
    </span>
  );
}

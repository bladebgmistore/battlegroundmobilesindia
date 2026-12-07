"use client";

import { useEffect, useState } from "react";

type AppUser = {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  role: string;
  isActive: boolean;
  createdAt: string | null;
  lastLoginAt: string | null;
};

const when = (value: string | null) => {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  } catch {
    return value;
  }
};

import { ROLE_META } from "@/lib/rbac";

import { RefreshCw, ShieldCheck, Users } from "lucide-react";

/**
 * Users panel: every Google account that has signed in, with its current
 * role (customer / moderator / manager / admin / owner).
 * Staff roles are granted from the owner-only "Team & Roles" section.
 */
export default function AdminUsersPanel({ ownerEmail }: { ownerEmail: string }) {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const response = await fetch("/api/admin/users", { cache: "no-store", credentials: "same-origin" });
      const data = await response.json().catch(() => null);
      setUsers(data?.users ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-black/[.04] backdrop-blur-xl p-6">
        <div className="flex items-center gap-2 text-[var(--accent)]">
          <ShieldCheck />
          <p className="text-[11px] font-semibold">ACCESS CONTROL</p>
        </div>
        <h2 className="mt-3 text-xl font-semibold text-[var(--text)]">Google Sign-In only</h2>
        <p className="mt-2 max-w-2xl text-xs leading-5 text-[var(--text-muted)]">
          Password logins have been removed — every visitor signs in with Google. The owner below can add{" "}
          <b>admins, managers and moderators</b> anytime from the <b>Team &amp; Roles</b> section (no redeploy needed).
          The owner role itself comes from the <code className="rounded-xl bg-black/[.045] px-1">OWNER_EMAIL</code>{" "}
          environment variable and can never be edited from the UI.
        </p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)]/[.08] px-3 py-2 text-xs font-semibold text-[var(--accent)]">
          OWNER: {ownerEmail}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl bg-black/[.04] backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-black/[.1] p-5">
          <h2 className="flex items-center gap-2 font-semibold text-[var(--text)]">
            <Users className="text-[var(--accent)]" /> Signed-in users
          </h2>
          <button onClick={load} className="inline-flex items-center gap-1 rounded-xl border border-black/[.08] px-3 py-2 text-[11px] font-semibold text-[var(--text-muted)]">
            <RefreshCw className={loading ? "animate-spin" : ""} /> REFRESH
          </button>
        </div>

        {users.length === 0 ? (
          <p className="p-9 text-center text-sm text-[var(--text-muted)]">{loading ? "Loading users…" : "No users yet."}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-black/[.045] text-[11px] font-semibold text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">First seen</th>
                  <th className="px-4 py-3">Last login</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bg)]">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-white/[.72]">
                    <td className="flex items-center gap-3 px-4 py-3">
                      {user.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={user.avatarUrl} alt="" className="h-8 w-8 rounded-2xl" referrerPolicy="no-referrer" />
                      ) : (
                        <span className="grid h-8 w-8 place-items-center rounded-2xl bg-black/[.045] text-xs font-semibold text-[var(--accent)]">
                          {user.name?.[0]?.toUpperCase() ?? "U"}
                        </span>
                      )}
                      <span className="font-bold text-[var(--text)]">{user.name}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-soft)]">{user.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-xl px-2 py-1 text-[11px] font-semibold ${
 ROLE_META[user.role]?.badge ?? "bg-black/[.045] text-[var(--text-muted)]"
 }`}
                      >
                        {(ROLE_META[user.role]?.label ?? user.role).toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{when(user.createdAt)}</td>
                    <td className="px-4 py-3 text-xs text-[var(--text-muted)]">{when(user.lastLoginAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

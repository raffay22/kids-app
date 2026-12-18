"use client";

import { useEffect, useMemo, useState } from "react";
import { Crown, Flame, RefreshCw, Search, Star, Users } from "lucide-react";
import type { AdminUserRecord, AnalyticsSummary } from "@/types/database";

type DateFilter = "all" | "today" | "7days";

const AVATAR_EMOJI: Record<string, string> = {
  lion: "🦁",
  bunny: "🐰",
  rabbit: "🐰",
  panda: "🐼",
  fox: "🦊",
  owl: "🦉",
  dino: "🦖",
  cat: "🐱",
  dog: "🐶",
  bear: "🐻",
  bird: "🐦",
  fish: "🐟",
  turtle: "🐢",
  squirrel: "🐿️",
  flower: "🌸",
  badge: "⭐",
  initial: "✨",
  unicorn: "🦄",
  astronaut: "🧑‍🚀",
  elephant: "🐘",
};

function avatarBadge(avatarId: string | null): string {
  if (!avatarId) return "🧒";
  const key = avatarId.toLowerCase().trim().split("-")[0];
  return AVATAR_EMOJI[key] ?? "🧒";
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type RegisteredUsersDirectoryProps = {
  /** Optional preloaded users list so parent components can avoid duplicate fetches. */
  initialUsers?: AdminUserRecord[];
};

export default function RegisteredUsersDirectory({
  initialUsers,
}: RegisteredUsersDirectoryProps) {
  const [users, setUsers] = useState<AdminUserRecord[]>(initialUsers ?? []);
  const [loading, setLoading] = useState(!initialUsers);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");

  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/analytics", { cache: "no-store" });
      const json = (await res.json()) as AnalyticsSummary & { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to load registered users");
        setLoading(false);
        return;
      }
      setUsers(Array.isArray(json.users) ? json.users : []);
    } catch {
      setError("Network error while loading users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialUsers) {
      setUsers(initialUsers);
      setLoading(false);
      return;
    }
    void loadUsers();
  }, [initialUsers]);

  const filteredUsers = useMemo(() => {
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const sevenDaysAgo = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const q = search.trim().toLowerCase();

    return users.filter((user) => {
      if (dateFilter !== "all") {
        const regKey = new Date(user.createdAt).toISOString().slice(0, 10);
        if (dateFilter === "today" && regKey !== todayKey) return false;
        if (dateFilter === "7days" && regKey < sevenDaysAgo) return false;
      }

      if (!q) return true;
      if (user.email.toLowerCase().includes(q)) return true;
      return user.children.some((c) => c.nickname.toLowerCase().includes(q));
    });
  }, [users, search, dateFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
            <Users className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Registered Users Directory</h3>
            <p className="text-xs text-slate-500">
              Showing {filteredUsers.length} of {users.length} accounts from Supabase
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadUsers()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} aria-hidden />
          Refresh
        </button>
      </div>

      {/* Search & Date Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by parent email or child nickname…"
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "today", label: "Today" },
              { id: "7days", label: "Last 7 Days" },
              { id: "all", label: "All Time" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDateFilter(opt.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                dateFilter === opt.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
      )}

      {loading && users.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">Loading registered users…</p>
      ) : filteredUsers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center text-sm text-slate-500">
          No registered users match your current filter.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">User Email</th>
                <th className="px-4 py-3">Registered</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Child Profile(s)</th>
                <th className="px-4 py-3">Stars &amp; Streak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800">{user.email}</span>
                      {user.isAdmin && (
                        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                          Admin
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                    {formatDateTime(user.createdAt)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    {user.subscriptionStatus === "pro" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                        <Crown className="h-3.5 w-3.5 text-amber-600" aria-hidden />
                        Pro
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                        Free
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    {user.children.length === 0 ? (
                      <span className="text-xs italic text-slate-400">Not set up yet</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {user.children.map((child) => (
                          <span
                            key={child.id}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                          >
                            <span aria-hidden>{avatarBadge(child.avatarId)}</span>
                            <span className="font-semibold text-slate-800">
                              {child.nickname}
                            </span>
                            {child.ageGroup && (
                              <span className="text-[11px] text-slate-500">
                                ({child.ageGroup} yrs)
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex items-center gap-3 text-xs font-semibold">
                      <span
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 text-amber-800"
                        title="Total Learning Stars"
                      >
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden />
                        {user.totalStars}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2 py-1 text-orange-700"
                        title="Active Learning Streak"
                      >
                        <Flame className="h-3.5 w-3.5 text-orange-500" aria-hidden />
                        {user.activeStreak}d
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Calendar,
  Clock,
  Crown,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import type { AnalyticsSummary } from "@/types/database";
import type { PageEngagementRow } from "@/app/api/admin/page-engagement/route";

type RangePreset = "today" | "yesterday" | "7days" | "30days" | "custom";

function formatDateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function shiftDays(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return formatDateKey(d);
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m ${secs}s`;
  }
  return `${mins}m ${secs}s`;
}

export default function UserAnalytics() {
  const [preset, setPreset] = useState<RangePreset>("7days");
  const [startDate, setStartDate] = useState<string>(() => shiftDays(-6));
  const [endDate, setEndDate] = useState<string>(() => shiftDays(0));

  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [engagement, setEngagement] = useState<PageEngagementRow[]>([]);
  const [engagementMissingTable, setEngagementMissingTable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const applyPreset = (next: RangePreset) => {
    setPreset(next);
    const today = shiftDays(0);
    if (next === "today") {
      setStartDate(today);
      setEndDate(today);
    } else if (next === "yesterday") {
      const y = shiftDays(-1);
      setStartDate(y);
      setEndDate(y);
    } else if (next === "7days") {
      setStartDate(shiftDays(-6));
      setEndDate(today);
    } else if (next === "30days") {
      setStartDate(shiftDays(-29));
      setEndDate(today);
    }
  };

  const loadAnalytics = useCallback(async (from: string, to: string) => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ startDate: from, endDate: to }).toString();
      const [analyticsRes, engagementRes] = await Promise.all([
        fetch(`/api/admin/analytics?${qs}`, { cache: "no-store" }),
        fetch(`/api/admin/page-engagement?${qs}`, { cache: "no-store" }),
      ]);

      const analyticsJson = await analyticsRes.json();
      if (!analyticsRes.ok) {
        setError(analyticsJson.error ?? "Failed to load analytics");
        setLoading(false);
        return;
      }
      setData(analyticsJson as AnalyticsSummary);

      if (engagementRes.ok) {
        const engJson = (await engagementRes.json()) as {
          missingTable?: boolean;
          pages?: PageEngagementRow[];
        };
        setEngagementMissingTable(Boolean(engJson.missingTable));
        setEngagement(Array.isArray(engJson.pages) ? engJson.pages : []);
      }
    } catch {
      setError("Network error while loading analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!startDate || !endDate) return;
    void loadAnalytics(startDate, endDate);
  }, [startDate, endDate, loadAnalytics]);

  if (error) return <p className="text-sm text-rose-600">{error}</p>;
  if (!data) return <p className="text-sm text-slate-600">Loading analytics…</p>;

  const maxGrowth = Math.max(...data.signUpGrowth.map((d) => d.count), 1);

  return (
    <div className="space-y-6">
      {/* Interactive Date Range Filter */}
      <div className="glass-card flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-slate-800">
          <Calendar className="h-4 w-4 text-indigo-600" aria-hidden />
          <span className="text-sm font-bold">Date Range Filter</span>
          {loading && <span className="text-xs text-slate-400">Updating…</span>}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "today", label: "Today" },
              { id: "yesterday", label: "Yesterday" },
              { id: "7days", label: "Last 7 Days" },
              { id: "30days", label: "Last 30 Days" },
              { id: "custom", label: "Custom Range" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => applyPreset(item.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                preset === item.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {preset === "custom" && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="flex items-center gap-1.5 font-medium text-slate-600">
              From
              <input
                type="date"
                value={startDate}
                max={endDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
              />
            </label>
            <label className="flex items-center gap-1.5 font-medium text-slate-600">
              To
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800"
              />
            </label>
          </div>
        )}
      </div>

      {/* Daily Signups Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 text-emerald-600">
            <UserPlus className="h-5 w-5" aria-hidden />
            <span className="text-xs font-bold uppercase">Today&apos;s New Signups</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-800">{data.todaySignups}</p>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center gap-2 text-sky-600">
            <TrendingUp className="h-5 w-5" aria-hidden />
            <span className="text-xs font-bold uppercase">Yesterday&apos;s Signups</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-800">{data.yesterdaySignups}</p>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center gap-2 text-indigo-600">
            <Calendar className="h-5 w-5" aria-hidden />
            <span className="text-xs font-bold uppercase">This Week (7d)</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-800">{data.thisWeekSignups}</p>
        </div>

        <div className="glass-card p-4">
          <div className="flex items-center gap-2 text-purple-600">
            <BarChart3 className="h-5 w-5" aria-hidden />
            <span className="text-xs font-bold uppercase">This Month (30d)</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-800">{data.thisMonthSignups}</p>
        </div>
      </div>

      {/* Audience Totals */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 text-indigo-600">
            <Users className="h-5 w-5" aria-hidden />
            <span className="text-xs font-bold uppercase">Total Users</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-800">{data.totalUsers}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 text-slate-600">
            <BarChart3 className="h-5 w-5" aria-hidden />
            <span className="text-xs font-bold uppercase">Free Plan</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-800">{data.freeUsers}</p>
        </div>
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 text-amber-600">
            <Crown className="h-5 w-5" aria-hidden />
            <span className="text-xs font-bold uppercase">Pro Plan</span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-800">{data.proUsers}</p>
        </div>
      </div>

      {/* Daily Sign-Up Growth Chart */}
      <div className="glass-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-slate-800">
            Daily Sign-Ups ({startDate} to {endDate})
          </h3>
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
            {data.filteredSignups} in range
          </span>
        </div>
        <div className="flex h-40 items-end gap-1 overflow-x-auto pb-1">
          {data.signUpGrowth.length === 0 ? (
            <p className="text-sm text-slate-500">No sign-ups recorded in this range.</p>
          ) : (
            data.signUpGrowth.map((point) => (
              <div
                key={point.date}
                className="flex min-w-[20px] flex-1 flex-col items-center gap-1"
              >
                <span className="text-[10px] font-semibold text-slate-600">
                  {point.count > 0 ? point.count : ""}
                </span>
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-indigo-500 to-purple-400 transition-all"
                  style={{
                    height: `${Math.max((point.count / maxGrowth) * 100, point.count > 0 ? 8 : 3)}%`,
                    minHeight: 4,
                  }}
                  title={`${point.date}: ${point.count} sign-up(s)`}
                />
                <span className="text-[9px] text-slate-500">{point.date.slice(5)}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Child Age Distribution */}
      <div className="glass-card p-4">
        <h3 className="mb-3 font-bold text-slate-800">Child Age Distribution</h3>
        <div className="space-y-2">
          {data.ageDistribution.map((item) => (
            <div key={item.ageGroup} className="flex items-center gap-3">
              <span className="w-16 text-xs font-medium text-slate-600">
                {item.ageGroup === "unknown" ? "Unset" : item.ageGroup}
              </span>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600"
                  style={{
                    width: `${data.totalUsers ? (item.count / data.totalUsers) * 100 : 0}%`,
                  }}
                />
              </div>
              <span className="w-8 text-right text-xs font-bold text-slate-700">{item.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Page Engagement & Time Spent Table */}
      <div className="glass-card p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Clock className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Page Engagement &amp; Time Spent</h3>
              <p className="text-xs text-slate-500">
                Visits and average duration per route ({startDate} to {endDate})
              </p>
            </div>
          </div>
        </div>

        {engagementMissingTable ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <p className="font-bold">Page duration table not created yet</p>
            <p className="mt-1">
              Run <code className="rounded bg-amber-100 px-1 py-0.5">supabase/migrations/028_page_views_duration.sql</code>{" "}
              in your Supabase SQL Editor to start recording per-page visit durations.
            </p>
          </div>
        ) : engagement.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-sm text-slate-500">
            No page duration visits recorded in this date range yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Page Name / Route</th>
                  <th className="px-4 py-3 text-right">Total Visits</th>
                  <th className="px-4 py-3 text-right">Avg Time Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {engagement.map((row) => (
                  <tr key={row.route} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">{row.pageName}</div>
                      <div className="font-mono text-xs text-slate-500">{row.route}</div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-bold text-slate-800">
                      {row.totalVisits.toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                        <Clock className="h-3.5 w-3.5" aria-hidden />
                        {formatDuration(row.avgDurationSeconds)}
                      </span>
                    </td>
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

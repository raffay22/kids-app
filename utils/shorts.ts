export type ShortAgeGroup = "1-3" | "3-6" | "all";
export type ShortSortMode = "mix" | "new" | "old" | "popular";

export type ShortRecord = {
  id: string;
  youtube_id: string;
  title: string;
  category: string;
  age_group: ShortAgeGroup;
  thumbnail_url: string | null;
  published_at: string;
  view_count: number;
  is_active: boolean;
  created_at: string;
};

export const SHORTS_PAGE_SIZE = 24;
export const FREE_SHORTS_DAILY_LIMIT = 6;

export const SUGGESTED_SHORT_CATEGORIES = [
  "opposites",
  "objects",
  "colors",
  "shapes",
  "animals",
  "numbers",
  "phonics",
  "actions",
] as const;

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

export function isValidYouTubeId(id: string | null | undefined): id is string {
  return typeof id === "string" && YOUTUBE_ID_RE.test(id.trim());
}

/**
 * Extracts a valid 11-character YouTube video ID from any supported YouTube URL
 * (shorts, youtu.be, watch?v=, embed, youtube-nocookie.com/embed, mobile links)
 * or a raw 11-character ID.
 */
export function extractYouTubeId(raw: string): string | null {
  const input = (raw ?? "").trim();
  if (!input) return null;

  if (YOUTUBE_ID_RE.test(input)) {
    return input;
  }

  // Normalize missing protocol (e.g. "youtu.be/abc12345678")
  const normalized = /^https?:\/\//i.test(input) ? input : `https://${input}`;

  try {
    const url = new URL(normalized);
    const host = url.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");

    if (host === "youtu.be") {
      const seg = url.pathname.split("/").filter(Boolean)[0] ?? "";
      return isValidYouTubeId(seg) ? seg : null;
    }

    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const vParam = url.searchParams.get("v");
      if (isValidYouTubeId(vParam)) return vParam;

      const parts = url.pathname.split("/").filter(Boolean);
      if (parts.length >= 2 && ["shorts", "embed", "v", "live"].includes(parts[0])) {
        const candidate = parts[1];
        return isValidYouTubeId(candidate) ? candidate : null;
      }
    }
  } catch {
    // Fall back to regex extraction below
  }

  const fallback = input.match(
    /(?:youtube(?:-nocookie)?\.com\/(?:shorts\/|embed\/|v\/|live\/|watch\?[^#\s]*v=)|youtu\.be\/)([A-Za-z0-9_-]{11})/i,
  );
  if (fallback && isValidYouTubeId(fallback[1])) {
    return fallback[1];
  }

  return null;
}

export function getShortThumbnailUrl(short: Pick<ShortRecord, "youtube_id" | "thumbnail_url">): string {
  if (short.thumbnail_url && /^https?:\/\//i.test(short.thumbnail_url)) {
    return short.thumbnail_url;
  }
  return `https://i.ytimg.com/vi/${short.youtube_id}/hqdefault.jpg`;
}

export function formatCategoryLabel(category: string): string {
  const clean = category.trim();
  if (!clean) return "General";
  return clean
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

// ---------------------------------------------------------------------------
// Deterministic Seeded Shuffle & 40/30/30 Smart Mix Pooling
// ---------------------------------------------------------------------------

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  const rand = mulberry32(hashString(seedStr));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Builds a deterministic, fresh mixed sequence from 3 recency pools:
 * ~40% last 7 days, ~30% last 8–30 days, ~30% older.
 * - Unseen videos come before watched videos (never repeats until unseen run out).
 * - If any pool is short, gaps are filled seamlessly from the remaining pools.
 */
export function buildSmartMixOrder<T extends { id: string }>(
  recent7d: T[],
  mid8to30d: T[],
  older: T[],
  watchedIds: Set<string>,
  seed: string,
): T[] {
  const interleavePools = (p1: T[], p2: T[], p3: T[], salt: string): T[] => {
    const a = seededShuffle(p1, `${seed}:${salt}:7d`);
    const b = seededShuffle(p2, `${seed}:${salt}:30d`);
    const c = seededShuffle(p3, `${seed}:${salt}:old`);

    // 10-slot repeating pattern: 4 from recent (40%), 3 from mid (30%), 3 from older (30%)
    const pattern: Array<0 | 1 | 2> = [0, 1, 2, 0, 1, 0, 2, 0, 1, 2];
    const queues = [a, b, c];
    const out: T[] = [];
    let step = 0;

    while (queues[0].length > 0 || queues[1].length > 0 || queues[2].length > 0) {
      const preferred = pattern[step % pattern.length];
      step += 1;

      if (queues[preferred].length > 0) {
        out.push(queues[preferred].shift()!);
      } else {
        // Fill gap from whichever pool still has items
        const fallback = queues.find((q) => q.length > 0);
        if (fallback) {
          out.push(fallback.shift()!);
        }
      }
    }
    return out;
  };

  const splitWatched = (arr: T[]) => {
    const unseen: T[] = [];
    const seen: T[] = [];
    for (const item of arr) {
      if (watchedIds.has(item.id)) seen.push(item);
      else unseen.push(item);
    }
    return { unseen, seen };
  };

  const r = splitWatched(recent7d);
  const m = splitWatched(mid8to30d);
  const o = splitWatched(older);

  const unseenMixed = interleavePools(r.unseen, m.unseen, o.unseen, "unseen");
  const seenMixed = interleavePools(r.seen, m.seen, o.seen, "seen");
  return [...unseenMixed, ...seenMixed];
}

// ---------------------------------------------------------------------------
// Client Storage Helpers (Parent Safeguard, Watched IDs, Visit Seed, Queue)
// ---------------------------------------------------------------------------

export const SHOW_SHORTS_STORAGE_KEY = "growva_show_learning_shorts";
export const SHOW_SHORTS_EVENT = "growva:shorts-visibility-change";
const WATCHED_KEY_PREFIX = "growva_shorts_watched_";
const DAILY_WATCHED_KEY_PREFIX = "growva_shorts_daily_watched_";
const VISIT_COUNT_KEY_PREFIX = "growva_shorts_visit_count_";
const QUEUE_STORAGE_KEY = "growva_shorts_active_queue";
const FILTER_STORAGE_KEY = "growva_shorts_active_filters";

export function readShowLearningShorts(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(SHOW_SHORTS_STORAGE_KEY);
    if (raw === null) return true; // Default: ON
    return raw !== "false";
  } catch {
    return true;
  }
}

export function writeShowLearningShorts(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SHOW_SHORTS_STORAGE_KEY, enabled ? "true" : "false");
    window.dispatchEvent(new CustomEvent(SHOW_SHORTS_EVENT, { detail: { enabled } }));
  } catch {
    // ignore storage quota errors
  }
}

export function readWatchedShortIds(childId?: string | null): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(`${WATCHED_KEY_PREFIX}${childId || "guest"}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function markShortWatched(shortId: string, childId?: string | null): string[] {
  if (typeof window === "undefined") return [];
  const key = `${WATCHED_KEY_PREFIX}${childId || "guest"}`;
  const existing = readWatchedShortIds(childId);
  const next = [shortId, ...existing.filter((id) => id !== shortId)].slice(0, 120);
  try {
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function getShortsTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function readDailyWatchedShortIds(childId?: string | null): string[] {
  if (typeof window === "undefined") return [];
  const key = `${DAILY_WATCHED_KEY_PREFIX}${childId || "guest"}_${getShortsTodayKey()}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function recordDailyShortWatch(shortId: string, childId?: string | null): string[] {
  if (typeof window === "undefined") return [];
  const key = `${DAILY_WATCHED_KEY_PREFIX}${childId || "guest"}_${getShortsTodayKey()}`;
  const existing = readDailyWatchedShortIds(childId);
  if (existing.includes(shortId)) return existing;
  const next = [...existing, shortId];
  try {
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function isShortBlockedByFreeDailyLimit(
  shortId: string,
  isPaid: boolean,
  childId?: string | null,
): boolean {
  if (isPaid) return false;
  const watchedToday = readDailyWatchedShortIds(childId);
  if (watchedToday.includes(shortId)) return false;
  return watchedToday.length >= FREE_SHORTS_DAILY_LIMIT;
}

/**
 * Generates a fresh seed on every /shorts visit so the sequence is always freshly shuffled,
 * while remaining stable for "Load more" pagination within that single page load.
 */
export function getShortsVisitSeed(childId?: string | null): string {
  if (typeof window === "undefined") return "ssr-default";
  const scope = childId || "guest";
  const today = getShortsTodayKey();
  const visitKey = `${VISIT_COUNT_KEY_PREFIX}${scope}`;

  try {
    const prevVisits = Number(window.localStorage.getItem(visitKey) || "0");
    const nextVisits = Number.isFinite(prevVisits) ? prevVisits + 1 : 1;
    window.localStorage.setItem(visitKey, String(nextVisits));
    return `${scope}:${today}:v${nextVisits}:${Date.now()}`;
  } catch {
    return `${scope}:${today}:${Date.now()}`;
  }
}

export type ShortsFilterState = {
  category: string;
  sort: ShortSortMode;
  ageGroup: ShortAgeGroup;
};

export function saveShortsFilters(state: ShortsFilterState): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function readShortsFilters(): ShortsFilterState {
  if (typeof window === "undefined") {
    return { category: "all", sort: "mix", ageGroup: "all" };
  }
  try {
    const raw = window.sessionStorage.getItem(FILTER_STORAGE_KEY);
    if (!raw) return { category: "all", sort: "mix", ageGroup: "all" };
    const parsed = JSON.parse(raw) as Partial<ShortsFilterState>;
    return {
      category: typeof parsed.category === "string" ? parsed.category : "all",
      sort:
        parsed.sort === "mix" ||
        parsed.sort === "new" ||
        parsed.sort === "old" ||
        parsed.sort === "popular"
          ? parsed.sort
          : "mix",
      ageGroup:
        parsed.ageGroup === "1-3" || parsed.ageGroup === "3-6" || parsed.ageGroup === "all"
          ? parsed.ageGroup
          : "all",
    };
  } catch {
    return { category: "all", sort: "mix", ageGroup: "all" };
  }
}

export type ShortsQueueSnapshot = {
  ids: string[];
  filters: ShortsFilterState;
};

export function saveShortsQueue(ids: string[], filters: ShortsFilterState): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      QUEUE_STORAGE_KEY,
      JSON.stringify({ ids, filters } satisfies ShortsQueueSnapshot),
    );
  } catch {
    // ignore
  }
}

export function readShortsQueue(): ShortsQueueSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(QUEUE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ShortsQueueSnapshot>;
    if (!Array.isArray(parsed.ids)) return null;
    return {
      ids: parsed.ids.filter((x) => typeof x === "string"),
      filters: parsed.filters ?? { category: "all", sort: "mix", ageGroup: "all" },
    };
  } catch {
    return null;
  }
}

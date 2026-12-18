import { readingHubPublicUrl } from "@/utils/supabaseMedia";

export type ReadingLevel = 1 | 2 | 3;

export interface ReadingTopic {
  id: string;
  title: string;
  level: ReadingLevel;
  emoji: string;
  object_path: string;
  local_path: string;
  image_url: string;
  caption: string;
  audio_text: string;
}

export interface ReadingLevelMeta {
  level: ReadingLevel;
  badge: string;
  emoji: string;
  title: string;
  subtitle: string;
  description: string;
  gradient: string;
  borderClass: string;
  badgeBg: string;
  buttonBg: string;
  accentText: string;
  topicCount: number;
}

export const READING_LEVELS: ReadingLevelMeta[] = [
  {
    level: 1,
    badge: "Level 1",
    emoji: "🟢",
    title: "Starter / Basic",
    subtitle: "Easy words & objects",
    description: "Simple 4–5 line picture cards with familiar animals, fruits, and everyday things.",
    gradient: "from-emerald-50 via-green-50 to-teal-100/80",
    borderClass: "border-emerald-300 hover:border-emerald-400",
    badgeBg: "bg-emerald-500 text-white",
    buttonBg: "bg-emerald-500 hover:bg-emerald-600 text-white",
    accentText: "text-emerald-700",
    topicCount: 50,
  },
  {
    level: 2,
    badge: "Level 2",
    emoji: "🟡",
    title: "Explorer / Intermediate",
    subtitle: "Short action sentences",
    description: "7 fun reading lines about nature, family, school, and healthy habits.",
    gradient: "from-amber-50 via-yellow-50 to-orange-100/80",
    borderClass: "border-amber-300 hover:border-amber-400",
    badgeBg: "bg-amber-500 text-white",
    buttonBg: "bg-amber-500 hover:bg-amber-600 text-white",
    accentText: "text-amber-700",
    topicCount: 50,
  },
  {
    level: 3,
    badge: "Level 3",
    emoji: "🟣",
    title: "Master / Advanced",
    subtitle: "Poems, fables & mini stories",
    description: "Musical children's poems, classic fables, and descriptive scenes for confident readers.",
    gradient: "from-purple-50 via-violet-50 to-fuchsia-100/80",
    borderClass: "border-purple-300 hover:border-purple-400",
    badgeBg: "bg-purple-500 text-white",
    buttonBg: "bg-purple-500 hover:bg-purple-600 text-white",
    accentText: "text-purple-700",
    topicCount: 50,
  },
];

export const TOTAL_READING_TOPICS_COUNT = READING_LEVELS.reduce(
  (sum, lvl) => sum + lvl.topicCount,
  0,
);

const levelTopicsCache = new Map<ReadingLevel, ReadingTopic[]>();

function mapLevelTopics(raw: unknown): ReadingTopic[] {
  return (raw as ReadingTopic[]).map((topic) => ({
    ...topic,
    image_url: readingHubPublicUrl(topic.object_path),
  }));
}

export async function loadTopicsByLevel(
  level: ReadingLevel,
): Promise<ReadingTopic[]> {
  const cached = levelTopicsCache.get(level);
  if (cached) return cached;

  let mod: { default: unknown };
  if (level === 1) {
    mod = await import("@/data/readingTopics.l1.json");
  } else if (level === 2) {
    mod = await import("@/data/readingTopics.l2.json");
  } else {
    mod = await import("@/data/readingTopics.l3.json");
  }

  const mapped = mapLevelTopics(mod.default);
  levelTopicsCache.set(level, mapped);
  return mapped;
}

export function getCachedTopicsByLevel(level: ReadingLevel): ReadingTopic[] {
  return levelTopicsCache.get(level) ?? [];
}

export function getLevelMeta(level: ReadingLevel): ReadingLevelMeta {
  return READING_LEVELS.find((l) => l.level === level) ?? READING_LEVELS[0];
}

const PROGRESS_STORAGE_KEY = "growva_picture_reading_completed_v1";

export function loadCompletedReadingIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((v): v is string => typeof v === "string"));
    }
  } catch {
    // ignore storage errors
  }
  return new Set();
}

export function saveCompletedReadingIds(ids: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    // ignore storage errors
  }
}

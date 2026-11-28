import { GUEST_CHILD_ID } from "@/utils/guestProgress";

export type CertificateMilestoneId =
  | "streak-3"
  | "streak-7"
  | "stars-50"
  | "reading-level-1";

export interface CertificateMilestoneDef {
  id: CertificateMilestoneId;
  emoji: string;
  shortTitle: string;
  badgeLabel: string;
  achievementLine: string;
  description: string;
}

export const CERTIFICATE_MILESTONES: Record<
  CertificateMilestoneId,
  CertificateMilestoneDef
> = {
  "streak-3": {
    id: "streak-3",
    emoji: "🔥",
    shortTitle: "3-Day Learning Streak",
    badgeLabel: "3-DAY STREAK HERO",
    achievementLine: "For achieving an amazing 3-Day Learning Streak",
    description: "Practiced learning for 3 consecutive days!",
  },
  "streak-7": {
    id: "streak-7",
    emoji: "🔥",
    shortTitle: "7-Day Learning Streak",
    badgeLabel: "7-DAY CHAMPION",
    achievementLine: "For achieving an unstoppable 7-Day Learning Streak",
    description: "Practiced learning for 7 consecutive days in a row!",
  },
  "stars-50": {
    id: "stars-50",
    emoji: "⭐",
    shortTitle: "50 Stars in Star Bank",
    badgeLabel: "50-STAR SUPERSTAR",
    achievementLine:
      "For collecting 50 Shining Stars in their Learning & Colouring Star Bank",
    description: "Earned 50+ stars from learning and colouring activities!",
  },
  "reading-level-1": {
    id: "reading-level-1",
    emoji: "📖",
    shortTitle: "Level 1 Starter Reading Graduate",
    badgeLabel: "READING GRADUATE",
    achievementLine:
      "For completing every single Level 1 Starter Picture Reading story",
    description: "Finished all Level 1 Starter Picture Reading topics!",
  },
};

export const MILESTONE_CERTIFICATE_EVENT =
  "kids:milestone-certificate-unlocked";

export interface MilestoneCertificateUnlockedDetail {
  childId: string;
  childName: string;
  milestone: CertificateMilestoneDef;
  earnedAt: string;
}

export interface EarnedCertificateRecord {
  milestoneId: CertificateMilestoneId;
  earnedAt: string;
}

const STORAGE_PREFIX = "growva_cert_milestones_v1:";

function storageKey(childId?: string | null): string {
  return `${STORAGE_PREFIX}${childId || GUEST_CHILD_ID}`;
}

export function loadEarnedCertificates(
  childId?: string | null,
): EarnedCertificateRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey(childId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is EarnedCertificateRecord =>
        Boolean(item) &&
        typeof item.milestoneId === "string" &&
        item.milestoneId in CERTIFICATE_MILESTONES &&
        typeof item.earnedAt === "string",
    );
  } catch {
    return [];
  }
}

function saveEarnedCertificates(
  childId: string,
  records: EarnedCertificateRecord[],
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(childId), JSON.stringify(records));
  } catch {
    // ignore quota errors
  }
}

/**
 * Unlocks a physical printable certificate milestone once per child.
 * Dispatches MILESTONE_CERTIFICATE_EVENT so the full-screen celebration modal
 * opens immediately when newly earned.
 */
export function unlockCertificateMilestone(
  milestoneId: CertificateMilestoneId,
  options?: {
    childId?: string | null;
    childName?: string | null;
  },
): boolean {
  if (typeof window === "undefined") return false;
  const milestone = CERTIFICATE_MILESTONES[milestoneId];
  if (!milestone) return false;

  const resolvedChildId = options?.childId || GUEST_CHILD_ID;
  const resolvedChildName =
    options?.childName?.trim() || "Superstar Learner";

  const existing = loadEarnedCertificates(resolvedChildId);
  if (existing.some((r) => r.milestoneId === milestoneId)) {
    return false;
  }

  const earnedAt = new Date().toISOString();
  const next: EarnedCertificateRecord[] = [
    ...existing,
    { milestoneId, earnedAt },
  ];
  saveEarnedCertificates(resolvedChildId, next);

  window.dispatchEvent(
    new CustomEvent<MilestoneCertificateUnlockedDetail>(
      MILESTONE_CERTIFICATE_EVENT,
      {
        detail: {
          childId: resolvedChildId,
          childName: resolvedChildName,
          milestone,
          earnedAt,
        },
      },
    ),
  );

  return true;
}

/**
 * Checks 3-Day and 7-Day learning streak certificate milestones.
 */
export function checkAndTriggerStreakCertificate(
  streakDays: number,
  options?: { childId?: string | null; childName?: string | null },
): void {
  if (!Number.isFinite(streakDays)) return;
  if (streakDays >= 7) {
    unlockCertificateMilestone("streak-7", options);
  } else if (streakDays >= 3) {
    unlockCertificateMilestone("streak-3", options);
  }
}

/**
 * Checks the 50-Star Bank certificate milestone.
 */
export function checkAndTriggerStarBankMilestone(
  totalStars: number,
  options?: { childId?: string | null; childName?: string | null },
): void {
  if (!Number.isFinite(totalStars) || totalStars < 50) return;
  unlockCertificateMilestone("stars-50", options);
}

/**
 * Checks whether all Level 1 Starter Picture Reading topics are completed.
 */
export function checkAndTriggerReadingLevel1Certificate(
  completedIds: Set<string> | string[],
  level1TopicIds: string[],
  options?: { childId?: string | null; childName?: string | null },
): void {
  if (level1TopicIds.length === 0) return;
  const completedSet =
    completedIds instanceof Set ? completedIds : new Set(completedIds);
  const allDone = level1TopicIds.every((id) => completedSet.has(id));
  if (allDone) {
    unlockCertificateMilestone("reading-level-1", options);
  }
}

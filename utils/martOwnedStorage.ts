import { GUEST_CHILD_ID } from "@/utils/guestProgress";

const MART_OWNED_KEY_PREFIX = "kids_mart_owned_items_v2_";
export const MART_OWNED_UPDATED_EVENT = "kids:mart-owned-updated";

export function canonicalizeMartItemId(rawId: string): string {
  return rawId.replace(/-r\d+-s\d+$/, "");
}

function keyForChild(childId?: string | null): string {
  return `${MART_OWNED_KEY_PREFIX}${childId || GUEST_CHILD_ID}`;
}

/**
 * Reads permanently owned Coin Mart & Home Shop item IDs synchronously from localStorage.
 * Guarantees 0ms instant consistency between /games/coin-shop and /home!
 */
export function readOwnedMartItems(childId?: string | null): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(keyForChild(childId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

/**
 * Synchronously saves newly bought Mart item IDs (both exact shelf ID and canonical base ID)
 * so Shopping List Scissors cut-offs NEVER reset and /home immediately shows every bought item!
 */
export function addOwnedMartItems(
  itemIds: string[],
  childId?: string | null,
): string[] {
  const resolvedChild = childId || GUEST_CHILD_ID;
  const existing = readOwnedMartItems(resolvedChild);
  const expanded = itemIds.flatMap((id) => [id, canonicalizeMartItemId(id)]);
  const merged = Array.from(new Set([...existing, ...expanded]));

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        keyForChild(resolvedChild),
        JSON.stringify(merged),
      );
      window.dispatchEvent(
        new CustomEvent(MART_OWNED_UPDATED_EVENT, {
          detail: { childId: resolvedChild, ownedIds: merged },
        }),
      );
    } catch {
      // ignore storage quota errors
    }
  }
  return merged;
}

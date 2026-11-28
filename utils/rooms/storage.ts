import localforage from "localforage";
import { createClient } from "@/utils/supabase/client";
import { readCoinWallet, writeCoinWallet } from "@/utils/coinShop";
import {
  GUEST_CHILD_ID,
  GUEST_PROGRESS_STORAGE_KEY,
  GUEST_PROGRESS_UPDATED_EVENT,
  isGuestChild,
  readGuestProgress,
  type GuestProgressState,
} from "@/utils/guestProgress";
import {
  LIVING_ROOM_SPOT_MAP,
  LIVING_ROOM_SPOTS,
  type RoomSlotType,
} from "@/utils/rooms/livingRoom";
import {
  PURCHASABLE_ROOM_ITEMS,
  ROOM_ITEM_MAP,
  STARTER_DEMO_ITEM_IDS,
  getRoomItemById,
  type RoomItemDef,
} from "@/utils/rooms/items";

export type PlacementMode = "spots" | "free";

/** Old R1 layout format — must always continue loading cleanly! */
export interface RoomLayoutV1 {
  version: 1;
  placed: Record<string, string>; // spotId -> itemId
}

export type HouseRoomId = "living" | "kitchen" | "playroom" | "bedroom";

export interface PlacedItemEntry {
  itemId: string;
  /** Horizontal center fraction (0..1) of the room */
  x: number;
  /** Depth / height fraction (0..1) of the room */
  y: number;
  /** Optional Y-axis rotation in degrees (0, 90, 180, 270) for 3D furniture */
  rotation?: number;
  /** Present when placed onto one of the 8 fixed spots */
  spotId?: string;
}

/** R2 layout format */
export interface RoomLayoutV2 {
  version: 2;
  mode: PlacementMode;
  placed: PlacedItemEntry[];
}

import {
  DAILY_CAP_MESSAGE,
  DAILY_PLAY_COIN_CAP,
  HOME_COINS_UPDATED_EVENT,
  awardPlayCoins,
  isHomeFeatureEnabled,
  readDailyEarnedCoins,
  todayUTCDateString,
  type DailyEarnedCoinsState,
} from "@/utils/rooms/featureFlagAndCoins";

export {
  DAILY_CAP_MESSAGE,
  DAILY_PLAY_COIN_CAP,
  HOME_COINS_UPDATED_EVENT,
  awardPlayCoins,
  isHomeFeatureEnabled,
  readDailyEarnedCoins,
  todayUTCDateString,
  type DailyEarnedCoinsState,
};

const roomStore =
  typeof window !== "undefined"
    ? localforage.createInstance({
        name: "growva-junior",
        storeName: "my_home_rooms_v2",
      })
    : null;

const GOAL_KEY_PREFIX = "kids_home_goal_item_v1_";
const DAILY_FURNITURE_KEY_PREFIX = "kids_home_daily_furniture_v1_";
export const DAILY_FREE_FURNITURE_LIMIT = 6;

export function readDailyFurnitureUsed(childId?: string | null): number {
  if (typeof window === "undefined") return 0;
  const today = todayUTCDateString();
  const key = `${DAILY_FURNITURE_KEY_PREFIX}${childId || GUEST_CHILD_ID}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: string; count?: number };
    if (parsed.date !== today) return 0;
    return Number.isFinite(parsed.count)
      ? Math.max(0, Math.floor(Number(parsed.count)))
      : 0;
  } catch {
    return 0;
  }
}

export function incrementDailyFurnitureUsed(childId?: string | null): number {
  const today = todayUTCDateString();
  const next = readDailyFurnitureUsed(childId) + 1;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        `${DAILY_FURNITURE_KEY_PREFIX}${childId || GUEST_CHILD_ID}`,
        JSON.stringify({ date: today, count: next }),
      );
    } catch {
      // ignore
    }
  }
  return next;
}

function layoutKey(childId?: string | null, roomId: HouseRoomId = "living"): string {
  if (roomId === "living") {
    return `living_room_${childId || GUEST_CHILD_ID}`;
  }
  return `${roomId}_room_${childId || GUEST_CHILD_ID}`;
}

/**
 * Resolves default placement mode from the active child's age_group:
 * - Under 5 ('1-3'): 'spots' (8 fixed spots from R1)
 * - Age 5 and up ('3-6' or unset): 'free' (grid-snapped free drag)
 */
export function getPlacementModeForAgeGroup(
  ageGroup?: string | null,
): PlacementMode {
  return ageGroup === "1-3" ? "spots" : "free";
}

/**
 * Upgrades an R1 layout ({ version: 1, placed: { spotId: itemId } })
 * into an R2 layout ({ version: 2, mode, placed: [{ itemId, x, y, spotId }] }).
 */
export function normalizeRoomLayout(
  raw: unknown,
  fallbackMode: PlacementMode,
): RoomLayoutV2 {
  if (!raw || typeof raw !== "object") {
    return { version: 2, mode: fallbackMode, placed: [] };
  }

  const candidate = raw as {
    version?: number;
    mode?: PlacementMode;
    placed?: Record<string, unknown> | PlacedItemEntry[];
  };

  // Load legacy R1 layout cleanly
  if (
    candidate.version === 1 &&
    candidate.placed &&
    typeof candidate.placed === "object" &&
    !Array.isArray(candidate.placed)
  ) {
    const entries: PlacedItemEntry[] = [];
    for (const [spotId, itemId] of Object.entries(candidate.placed)) {
      if (typeof itemId !== "string") continue;
      const spot = LIVING_ROOM_SPOT_MAP[spotId];
      const item = ROOM_ITEM_MAP[itemId];
      if (!spot || !item || item.slot !== spot.slot) continue;
      entries.push({
        itemId,
        x: spot.x,
        y: spot.y,
        spotId,
      });
    }
    return { version: 2, mode: fallbackMode, placed: entries };
  }

  // Load R2 layout
  if (candidate.version === 2 && Array.isArray(candidate.placed)) {
    const seen = new Set<string>();
    const valid: PlacedItemEntry[] = [];
    for (const entry of candidate.placed) {
      if (
        !entry ||
        typeof entry.itemId !== "string" ||
        typeof entry.x !== "number" ||
        typeof entry.y !== "number"
      ) {
        continue;
      }
      if (!getRoomItemById(entry.itemId) || seen.has(entry.itemId)) continue;
      seen.add(entry.itemId);

      // If switching back to spots mode and entry had no spotId, assign nearest free matching spot
      let spotId = typeof entry.spotId === "string" ? entry.spotId : undefined;
      if (fallbackMode === "spots" && !spotId) {
        const def = getRoomItemById(entry.itemId);
        if (!def) continue;
        const occupied = new Set(valid.map((v) => v.spotId).filter(Boolean));
        const freeSpot = LIVING_ROOM_SPOTS.find(
          (s) => s.slot === def.slot && !occupied.has(s.id),
        );
        if (freeSpot) {
          spotId = freeSpot.id;
          valid.push({
            itemId: entry.itemId,
            x: freeSpot.x,
            y: freeSpot.y,
            spotId,
          });
          continue;
        }
      }

      valid.push({
        itemId: entry.itemId,
        x: Math.min(0.92, Math.max(0.08, entry.x)),
        y: Math.min(0.92, Math.max(0.08, entry.y)),
        rotation: typeof entry.rotation === "number" ? entry.rotation : 0,
        spotId,
      });
    }
    return {
      version: 2,
      mode: fallbackMode,
      placed: valid,
    };
  }

  return { version: 2, mode: fallbackMode, placed: [] };
}

/**
 * Loads cached local layout first (instant, 0 network lag), then optionally checks Supabase if empty.
 */
export async function loadRoomLayout(
  childId?: string | null,
  fallbackMode: PlacementMode = "free",
  isLoggedIn = false,
  roomId: HouseRoomId = "living",
): Promise<RoomLayoutV2> {
  const resolvedId = childId || GUEST_CHILD_ID;
  if (roomStore) {
    try {
      const cached = await roomStore.getItem<RoomLayoutV1 | RoomLayoutV2>(
        layoutKey(resolvedId, roomId),
      );
      if (cached) {
        return normalizeRoomLayout(cached, fallbackMode);
      }
    } catch {
      // ignore localforage error
    }
  }

  // Optional non-blocking fallback from Supabase if additive column home_layout exists
  if (isLoggedIn && !isGuestChild(resolvedId) && roomId === "living") {
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("children")
        .select("home_layout")
        .eq("id", resolvedId)
        .maybeSingle();
      const remoteLayout = (data as { home_layout?: unknown } | null)
        ?.home_layout;
      if (remoteLayout) {
        const normalized = normalizeRoomLayout(remoteLayout, fallbackMode);
        if (roomStore) {
          await roomStore.setItem(layoutKey(resolvedId, roomId), normalized);
        }
        return normalized;
      }
    } catch {
      // column may not exist yet or offline — safe no-op
    }
  }

  if (roomId === "living") {
    return {
      version: 2,
      mode: fallbackMode,
      placed: [
        { itemId: "demo-rainbow-rug", x: 0.5, y: 0.74, rotation: 0, spotId: "rug-left" },
        { itemId: "demo-blue-sofa", x: 0.5, y: 0.56, rotation: 0, spotId: "floor-center" },
        { itemId: "demo-coffee-table", x: 0.5, y: 0.73, rotation: 0 },
        { itemId: "demo-warm-lamp", x: 0.2, y: 0.56, rotation: 0, spotId: "floor-left" },
        { itemId: "demo-wall-clock", x: 0.5, y: 0.22, rotation: 0, spotId: "wall-center" },
      ],
    };
  }
  if (roomId === "kitchen") {
    return {
      version: 2,
      mode: fallbackMode,
      placed: [
        { itemId: "demo-kitchen-counter", x: 0.34, y: 0.55, rotation: 0, spotId: "floor-left" },
        { itemId: "demo-kitchen-table", x: 0.54, y: 0.74, rotation: 0, spotId: "floor-center" },
        { itemId: "demo-star-rug", x: 0.54, y: 0.75, rotation: 0, spotId: "rug-left" },
      ],
    };
  }
  if (roomId === "playroom") {
    return {
      version: 2,
      mode: fallbackMode,
      placed: [
        { itemId: "demo-cloud-rug", x: 0.5, y: 0.75, rotation: 0, spotId: "rug-left" },
        { itemId: "demo-play-tent", x: 0.26, y: 0.58, rotation: 0, spotId: "floor-left" },
        { itemId: "demo-toy-box", x: 0.62, y: 0.58, rotation: 0, spotId: "floor-center" },
      ],
    };
  }
  if (roomId === "bedroom") {
    return {
      version: 2,
      mode: fallbackMode,
      placed: [
        { itemId: "demo-cloud-rug", x: 0.5, y: 0.75, rotation: 0, spotId: "rug-left" },
        { itemId: "demo-cozy-bed", x: 0.5, y: 0.58, rotation: 0, spotId: "floor-center" },
        { itemId: "demo-dressing-vanity", x: 0.22, y: 0.58, rotation: 0, spotId: "floor-left" },
        { itemId: "demo-wardrobe", x: 0.8, y: 0.57, rotation: 0, spotId: "floor-right" },
      ],
    };
  }

  return { version: 2, mode: fallbackMode, placed: [] };
}

/**
 * Saves layout to localforage ALWAYS, and to Supabase if logged in.
 * Call ONLY when placement/drag ends — NEVER during pointermove!
 */
export async function saveRoomLayout(
  layout: RoomLayoutV2,
  childId?: string | null,
  isLoggedIn = false,
  roomId: HouseRoomId = "living",
): Promise<void> {
  const resolvedId = childId || GUEST_CHILD_ID;
  if (roomStore) {
    try {
      await roomStore.setItem(layoutKey(resolvedId, roomId), layout);
    } catch {
      // ignore quota error
    }
  }

  if (isLoggedIn && !isGuestChild(resolvedId) && roomId === "living") {
    try {
      const supabase = createClient();
      await supabase
        .from("children")
        .update({ home_layout: layout })
        .eq("id", resolvedId);
    } catch {
      // additive column may not be applied yet — safe no-op
    }
  }
}

/**
 * Returns the full set of owned room item IDs for the child:
 * 12 R1 starter demo items + any items unlocked in children.unlocked_toys / guest unlockedToys.
 */
export function resolveOwnedRoomItemIds(
  unlockedToys?: string[] | null,
): string[] {
  const guestToys =
    typeof window !== "undefined" ? readGuestProgress().unlockedToys : [];
  const merged = new Set<string>([
    ...STARTER_DEMO_ITEM_IDS,
    ...(unlockedToys ?? []),
    ...guestToys,
  ]);
  return Array.from(merged).filter((id) => Boolean(getRoomItemById(id)));
}

// ============================================================================
// SAVE-UP HEART GOAL
// ============================================================================

export function readGoalItemId(childId?: string | null): string | null {
  if (typeof window === "undefined") return null;
  try {
    const id = window.localStorage.getItem(
      `${GOAL_KEY_PREFIX}${childId || GUEST_CHILD_ID}`,
    );
    return id && ROOM_ITEM_MAP[id] ? id : null;
  } catch {
    return null;
  }
}

export function writeGoalItemId(
  childId: string | null | undefined,
  itemId: string | null,
): void {
  if (typeof window === "undefined") return;
  const key = `${GOAL_KEY_PREFIX}${childId || GUEST_CHILD_ID}`;
  try {
    if (!itemId) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, itemId);
    }
  } catch {
    // ignore
  }
}

// ============================================================================
// DATE-SEEDED DETERMINISTIC SHUFFLE FOR DAILY SHOP & TODAY'S SHOPPING LIST
// ============================================================================

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededShuffle<T>(items: readonly T[], seedStr: string): T[] {
  const arr = [...items];
  let s = hashSeed(seedStr) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Daily Home Shop (R3):
 * - Shows 8 items per day chosen by a date-seeded shuffle (YYYY-MM-DD)
 * - Skips items the child already owns (falls back to owned items marked "In your home" only if < 8 unowned exist)
 * - Always includes at least 3 low-price (1–3 coins) items!
 */
export function getDailyHomeShopItems(
  dateISO: string,
  ownedIds: Set<string>,
): RoomItemDef[] {
  const unowned = PURCHASABLE_ROOM_ITEMS.filter((i) => !ownedIds.has(i.id));
  const shuffledUnowned = seededShuffle(unowned, `home-shop-${dateISO}`);

  const lowPriceUnowned = shuffledUnowned.filter((i) => i.price <= 3);
  const higherUnowned = shuffledUnowned.filter((i) => i.price > 3);

  const picked: RoomItemDef[] = [];
  const pickedSet = new Set<string>();

  // Guarantee at least 3 low-price items first
  for (const item of lowPriceUnowned.slice(0, 3)) {
    picked.push(item);
    pickedSet.add(item.id);
  }

  // Fill up to 8 from remaining shuffled unowned items
  for (const item of [...higherUnowned, ...lowPriceUnowned.slice(3)]) {
    if (picked.length >= 8) break;
    if (!pickedSet.has(item.id)) {
      picked.push(item);
      pickedSet.add(item.id);
    }
  }

  // If the child owns almost everything (< 8 unowned left), pad with owned items so they show "In your home"
  if (picked.length < 8) {
    const ownedShop = seededShuffle(
      PURCHASABLE_ROOM_ITEMS.filter((i) => ownedIds.has(i.id)),
      `home-shop-owned-${dateISO}`,
    );
    for (const item of ownedShop) {
      if (picked.length >= 8) break;
      if (!pickedSet.has(item.id)) {
        picked.push(item);
        pickedSet.add(item.id);
      }
    }
  }

  return picked;
}

/**
 * Today's 3-Item Shopping List Bridge (100% stocked in /games/coin-shop AND placeable in /home!):
 * Always picks 2 low-price items (1–3 coins) + 1 medium item (4–6 coins) so any child
 * can take their shopping list straight into the 3D Coin Mart, buy them, and decorate their room!
 */
export function getTodaysShoppingList(
  dateISO: string,
  roomId?: HouseRoomId,
): RoomItemDef[] {
  const martItems = PURCHASABLE_ROOM_ITEMS.filter(
    (i) => i.availableInMart && (!roomId || i.rooms.includes(roomId)),
  );
  const pool = martItems.length >= 3 ? martItems : PURCHASABLE_ROOM_ITEMS.filter((i) => i.availableInMart);
  const affordable = seededShuffle(
    pool.filter((i) => i.price <= 3),
    `shopping-list-low-${roomId ?? "all"}-${dateISO}`,
  );
  const higher = seededShuffle(
    pool.filter((i) => i.price >= 3),
    `shopping-list-mid-${roomId ?? "all"}-${dateISO}`,
  );

  const picked: RoomItemDef[] = [];
  for (const item of [...affordable, ...higher]) {
    if (picked.length >= 3) break;
    if (!picked.some((p) => p.id === item.id)) {
      picked.push(item);
    }
  }
  return picked;
}

/**
 * Persists a newly bought Home/Mart item to guest localStorage + Supabase children.unlocked_toys.
 */
export async function persistPurchasedHomeItem(params: {
  itemId: string;
  price: number;
  childId?: string | null;
  userId?: string | null;
  existingUnlockedToys?: string[] | null;
}): Promise<{ ok: boolean; newCoins: number; updatedToys: string[] }> {
  const resolvedId = params.childId || GUEST_CHILD_ID;
  const currentCoins = readCoinWallet(resolvedId);
  if (currentCoins < params.price) {
    return {
      ok: false,
      newCoins: currentCoins,
      updatedToys: params.existingUnlockedToys ?? [],
    };
  }

  const nextCoins = writeCoinWallet(
    resolvedId,
    Math.max(0, currentCoins - params.price),
  );

  const prevGuest = readGuestProgress();
  const mergedToys = Array.from(
    new Set([
      ...(params.existingUnlockedToys ?? []),
      ...prevGuest.unlockedToys,
      params.itemId,
    ]),
  );

  if (typeof window !== "undefined") {
    try {
      const nextGuest: GuestProgressState = {
        ...prevGuest,
        unlockedToys: mergedToys,
      };
      window.localStorage.setItem(
        GUEST_PROGRESS_STORAGE_KEY,
        JSON.stringify(nextGuest),
      );
      window.dispatchEvent(
        new CustomEvent<GuestProgressState>(GUEST_PROGRESS_UPDATED_EVENT, {
          detail: nextGuest,
        }),
      );
      window.dispatchEvent(
        new CustomEvent(HOME_COINS_UPDATED_EVENT, {
          detail: {
            childId: resolvedId,
            walletCoins: nextCoins,
            earnedToday: readDailyEarnedCoins(resolvedId).earnedToday,
            capReached:
              readDailyEarnedCoins(resolvedId).earnedToday >=
              DAILY_PLAY_COIN_CAP,
          },
        }),
      );
    } catch {
      // ignore
    }
  }

  if (params.userId && !isGuestChild(resolvedId)) {
    try {
      const supabase = createClient();
      await supabase
        .from("children")
        .update({ unlocked_toys: mergedToys })
        .eq("id", resolvedId);
    } catch {
      // offline fallback
    }
  }

  return { ok: true, newCoins: nextCoins, updatedToys: mergedToys };
}

export function isSlotAllowed(
  itemSlot: RoomSlotType,
  targetSlot: RoomSlotType,
): boolean {
  return itemSlot === targetSlot;
}

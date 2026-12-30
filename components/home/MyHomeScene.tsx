"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Coins,
  Crown,
  Heart,
  Moon,
  RotateCcw,
  RotateCw,
  Scissors,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import {
  findFreeTabletopNormSpot,
  isPointOverTableSurface,
  normToWorld3D,
  type CameraAnglePreset,
} from "@/components/home/HouseWorld3D";
import { readCoinWallet, writeCoinWallet } from "@/utils/coinShop";
import { GUEST_PROGRESS_UPDATED_EVENT } from "@/utils/guestProgress";
import { MART_OWNED_UPDATED_EVENT } from "@/utils/martOwnedStorage";
import { playBoop, playDing, starShower } from "@/utils/celebrate";
import {
  isInAdventureModeUrl,
  reportAdventureStepProgress,
  triggerAdventureStepComplete,
} from "@/utils/dailyAdventure";
import { readCachedStreak } from "@/utils/streaks";
import type { RoomSlotType, RoomSpot } from "@/utils/rooms/livingRoom";
import {
  ROOM_DEFAULT_TABLE_PLACEMENT,
  ROOM_ITEMS,
  ROOM_ITEM_MAP,
  getRoomItemById,
  isFoodTabletopItem,
  type RoomItemDef,
} from "@/utils/rooms/items";
import {
  DAILY_CAP_MESSAGE,
  DAILY_FREE_FURNITURE_LIMIT,
  DAILY_PLAY_COIN_CAP,
  HOME_COINS_UPDATED_EVENT,
  getPlacementModeForAgeGroup,
  getTodaysShoppingList,
  incrementDailyFurnitureUsed,
  isSlotAllowed,
  loadRoomLayout,
  persistPurchasedHomeItem,
  readDailyEarnedCoins,
  readDailyFurnitureUsed,
  readGoalItemId,
  resolveOwnedRoomItemIds,
  saveRoomLayout,
  todayUTCDateString,
  writeGoalItemId,
  type HouseRoomId,
  type PlacedItemEntry,
  type PlacementMode,
  type RoomLayoutV2,
} from "@/utils/rooms/storage";
import {
  completeGrovyDailyWish,
  consumeGrovyStreakCheer,
  getGrovyDailyWishItem,
  getTimeOfDayGreetingContext,
  isGrovyNightTime,
  isGrovyWishCompletedToday,
  readQuietGrovy,
  writeQuietGrovy,
  type GrovyMood,
} from "@/utils/grovy";
import { pickLine } from "@/utils/grovyLines";
import {
  playGrovyVoice,
  preloadGrovyVoices,
  stopGrovyVoice,
} from "@/utils/grovyVoice";

// Code-split both the 3D House World and the Daily Home Shop Modal!
const HouseWorld3D = dynamic(() => import("@/components/home/HouseWorld3D"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-sky-100 text-base font-extrabold text-sky-900">
      Building your 3D Cozy House… 🏡
    </div>
  ),
});

const HomeShopModal = dynamic(
  () => import("@/components/home/HomeShopModal"),
  { ssr: false },
);

const ROOM_TABS: { id: HouseRoomId; label: string; emoji: string }[] = [
  { id: "living", label: "Living Room", emoji: "🛋️" },
  { id: "kitchen", label: "Kitchen", emoji: "🍳" },
  { id: "playroom", label: "Play Area", emoji: "🧸" },
  { id: "bedroom", label: "Bedroom", emoji: "🛏️" },
];

const CAMERA_PRESETS: { id: CameraAnglePreset; label: string }[] = [
  { id: "center", label: "Front View" },
  { id: "left", label: "Left Corner" },
  { id: "right", label: "Right Corner" },
  { id: "closeup", label: "Close-Up" },
];

export default function MyHomeScene() {
  const { user, profile, refreshProfile } = useAuth();
  const { activeChild, refreshChildren } = useActiveChild();

  const childId = activeChild?.id ?? "guest-local";
  const isLoggedIn = Boolean(user && activeChild);
  const ageMode: PlacementMode = getPlacementModeForAgeGroup(
    activeChild?.age_group,
  );

  const [isLocalOrAdmin, setIsLocalOrAdmin] = useState(false);
  const [hideShoppingPrompt, setHideShoppingPrompt] = useState(false);

  const [roomId, setRoomId] = useState<HouseRoomId>("living");
  const [cameraPreset, setCameraPreset] = useState<CameraAnglePreset>("center");
  const [mode, setMode] = useState<PlacementMode>(ageMode);
  const [placedByRoom, setPlacedByRoom] = useState<
    Record<HouseRoomId, PlacedItemEntry[]>
  >({
    living: [],
    kitchen: [],
    playroom: [],
    bedroom: [],
  });
  const [placingGrovy, setPlacingGrovy] = useState(false);
  const [grovyTarget, setGrovyTarget] = useState<
    [number, number, number] | null
  >(null);

  const [selectedTrayItemId, setSelectedTrayItemId] = useState<string | null>(
    null,
  );
  const [selectedPlacedId, setSelectedPlacedId] = useState<string | null>(null);
  const [walletCoins, setWalletCoins] = useState<number>(10);
  const [earnedToday, setEarnedToday] = useState<number>(0);
  const [ownedIdsList, setOwnedIdsList] = useState<string[]>([]);
  const [goalItemId, setGoalItemId] = useState<string | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [hintBanner, setHintBanner] = useState<string | null>(null);
  const [furnitureUsedToday, setFurnitureUsedToday] = useState<number>(0);

  // Grovy the 3D Lion Cub state (R4)
  const [isNight, setIsNight] = useState(false);
  const [quietGrovy, setQuietGrovy] = useState(false);
  const [grovyMood, setGrovyMood] = useState<GrovyMood>("stand");
  const [grovySpeech, setGrovySpeech] = useState<string | null>(null);
  const [wishDoneToday, setWishDoneToday] = useState(false);
  const speechTimerRef = useRef<number | null>(null);
  const moodTimerRef = useRef<number | null>(null);
  const adventurePlacedCountRef = useRef(0);

  const recordAdventureHomePlacement = useCallback(() => {
    if (!isInAdventureModeUrl()) return;
    const next = adventurePlacedCountRef.current + 1;
    adventurePlacedCountRef.current = next;
    reportAdventureStepProgress(next, 5, "placed");
    if (next >= 5) {
      window.setTimeout(() => {
        triggerAdventureStepComplete();
      }, 950);
    }
  }, []);

  const grovyWishItem = useMemo(
    () => getGrovyDailyWishItem(todayUTCDateString()),
    [],
  );

  const triggerGrovyReaction = useCallback(
    (
      nextMood: GrovyMood,
      line: string,
      options?: { silentVoice?: boolean; forceEvenIfQuiet?: boolean },
    ) => {
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
      if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);

      setGrovyMood(nextMood);
      setGrovySpeech(line);

      if (!quietGrovy && !options?.silentVoice) {
        playGrovyVoice(line);
      }

      speechTimerRef.current = window.setTimeout(() => {
        setGrovySpeech(null);
      }, 3200);

      moodTimerRef.current = window.setTimeout(() => {
        setGrovyMood("stand");
      }, 2800);
    },
    [quietGrovy],
  );

  useEffect(() => {
    const localHost =
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        new URLSearchParams(window.location.search).get("admin") === "1");
    setIsLocalOrAdmin(Boolean(profile?.is_admin || localHost));
  }, [profile?.is_admin]);

  useEffect(() => {
    setMode(ageMode);
  }, [ageMode]);

  // Hydrate all 3 rooms + balances + Grovy greeting on enter
  useEffect(() => {
    let cancelled = false;

    // Always start in sunny daytime so Grovy walks, jumps & plays right away!
    preloadGrovyVoices();
    const quietNow = readQuietGrovy();
    setIsNight(false);
    setQuietGrovy(quietNow);
    setWishDoneToday(isGrovyWishCompletedToday(childId));

    const refreshBalances = () => {
      setWalletCoins(readCoinWallet(childId));
      setEarnedToday(readDailyEarnedCoins(childId).earnedToday);
      setFurnitureUsedToday(readDailyFurnitureUsed(childId));
      const nextOwned = resolveOwnedRoomItemIds(
        activeChild?.unlocked_toys,
        childId,
      );
      setOwnedIdsList(nextOwned);
      setGoalItemId(readGoalItemId(childId));
    };

    refreshBalances();

    void Promise.all([
      loadRoomLayout(childId, ageMode, isLoggedIn, "living"),
      loadRoomLayout(childId, ageMode, isLoggedIn, "kitchen"),
      loadRoomLayout(childId, ageMode, isLoggedIn, "playroom"),
      loadRoomLayout(childId, ageMode, isLoggedIn, "bedroom"),
    ]).then(([liv, kit, play, bed]) => {
      if (cancelled) return;
      setPlacedByRoom({
        living: liv.placed,
        kitchen: kit.placed,
        playroom: play.placed,
        bedroom: bed.placed,
      });
    });

    // Grovy's entrance greeting or streak milestone cheer
    const streak = readCachedStreak(childId).current;
    const streakCtx = consumeGrovyStreakCheer(streak, childId);
    if (streakCtx) {
      const line = pickLine(streakCtx);
      setGrovyMood("cheer");
      setGrovySpeech(line);
      if (!quietNow) playGrovyVoice(line);
    } else {
      const greetCtx = getTimeOfDayGreetingContext();
      const line = pickLine(greetCtx);
      setGrovyMood("wave");
      setGrovySpeech(line);
      if (!quietNow) playGrovyVoice(line);
    }
    speechTimerRef.current = window.setTimeout(
      () => setGrovySpeech(null),
      3200,
    );
    moodTimerRef.current = window.setTimeout(
      () => setGrovyMood("stand"),
      2600,
    );

    const onCoinsOrGuestUpdated = () => refreshBalances();
    window.addEventListener(HOME_COINS_UPDATED_EVENT, onCoinsOrGuestUpdated);
    window.addEventListener(MART_OWNED_UPDATED_EVENT, onCoinsOrGuestUpdated);
    window.addEventListener(
      GUEST_PROGRESS_UPDATED_EVENT,
      onCoinsOrGuestUpdated,
    );

    return () => {
      cancelled = true;
      stopGrovyVoice();
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
      if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
      window.removeEventListener(
        HOME_COINS_UPDATED_EVENT,
        onCoinsOrGuestUpdated,
      );
      window.removeEventListener(
        MART_OWNED_UPDATED_EVENT,
        onCoinsOrGuestUpdated,
      );
      window.removeEventListener(
        GUEST_PROGRESS_UPDATED_EVENT,
        onCoinsOrGuestUpdated,
      );
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [childId, ageMode, isLoggedIn]);

  // Keep owned items synced if activeChild.unlocked_toys updates
  useEffect(() => {
    setOwnedIdsList(
      resolveOwnedRoomItemIds(activeChild?.unlocked_toys, childId),
    );
  }, [activeChild?.unlocked_toys, childId]);

  const currentPlaced = placedByRoom[roomId] ?? [];
  const ownedSet = useMemo(() => new Set(ownedIdsList), [ownedIdsList]);

  // Items placed in the CURRENT active room (so free 3D furniture stays available in every room!)
  const currentRoomPlacedSet = useMemo(
    () => new Set(currentPlaced.map((p) => p.itemId)),
    [currentPlaced],
  );

  // Items placed across ANY of the 4 rooms in the house (for bought Mart items)
  const allPlacedIdsSet = useMemo(() => {
    const ids = new Set<string>();
    Object.values(placedByRoom).forEach((list) =>
      list.forEach((p) => ids.add(p.itemId)),
    );
    return ids;
  }, [placedByRoom]);

  // Free 3D furniture for the active room (Living / Kitchen / Play Area / Bedroom) — NEVER hidden!
  const freeFurnitureTray = useMemo(
    () =>
      ownedIdsList
        .filter((id) => !currentRoomPlacedSet.has(id))
        .map((id) => getRoomItemById(id))
        .filter(
          (i): i is RoomItemDef =>
            Boolean(i && i.starterOwned && i.rooms.includes(roomId)),
        ),
    [currentRoomPlacedSet, ownedIdsList, roomId],
  );

  // Bought Coin Mart items (unplaced across the house)
  const allBoughtMartUnplaced = useMemo(
    () =>
      ownedIdsList
        .filter((id) => !allPlacedIdsSet.has(id))
        .map((id) => getRoomItemById(id))
        .filter((i): i is RoomItemDef => Boolean(i && !i.starterOwned)),
    [allPlacedIdsSet, ownedIdsList],
  );

  const trayItems = useMemo(() => {
    // Always show ALL 3D room furniture + ALL bought Mart shopping items together by default.
    return [...freeFurnitureTray, ...allBoughtMartUnplaced];
  }, [allBoughtMartUnplaced, freeFurnitureTray]);

  const selectedTrayItem = useMemo(
    () => (selectedTrayItemId ? getRoomItemById(selectedTrayItemId) : null),
    [selectedTrayItemId],
  );

  const selectedPlacedItem = useMemo(
    () => (selectedPlacedId ? getRoomItemById(selectedPlacedId) : null),
    [selectedPlacedId],
  );

  const occupiedSpotIds = useMemo(
    () =>
      new Set(currentPlaced.map((p) => p.spotId).filter(Boolean) as string[]),
    [currentPlaced],
  );

  const todaysList = useMemo(
    () => getTodaysShoppingList(todayUTCDateString(), roomId),
    [roomId],
  );

  const goalItem = useMemo(
    () => (goalItemId ? ROOM_ITEM_MAP[goalItemId] ?? null : null),
    [goalItemId],
  );

  const persistRoomList = useCallback(
    (
      targetRoom: HouseRoomId,
      nextPlaced: PlacedItemEntry[],
      nextMode: PlacementMode = mode,
    ) => {
      setPlacedByRoom((prev) => ({ ...prev, [targetRoom]: nextPlaced }));
      const payload: RoomLayoutV2 = {
        version: 2,
        mode: nextMode,
        placed: nextPlaced,
      };
      void saveRoomLayout(payload, childId, isLoggedIn, targetRoom);
    },
    [childId, isLoggedIn, mode],
  );

  const checkGrovyWishAfterPlacing = useCallback(
    (placedItemId: string) => {
      if (placedItemId === grovyWishItem.id && !wishDoneToday) {
        const res = completeGrovyDailyWish(childId);
        if (res.justCompleted) {
          setWishDoneToday(true);
          if (res.walletCoins > 0) setWalletCoins(res.walletCoins);
          setEarnedToday(readDailyEarnedCoins(childId).earnedToday);
          starShower();
          triggerGrovyReaction("cheer", pickLine("wish_done"));
          return true;
        }
      }
      return false;
    },
    [childId, grovyWishItem.id, triggerGrovyReaction, wishDoneToday],
  );

  /**
   * Smart one-tap food placement: puts bread, eggs, pizza, cookies, and kitchen treats
   * cleanly ON TOP of a Table or Kitchen Counter (never on the floor!).
   * If no table/counter is in the room yet, automatically sets down the room's free
   * table/counter and places the food neatly on top.
   */
  const placeFoodOnTableOrCounter = useCallback(
    (foodItem: RoomItemDef, preferredNorm?: { x: number; y: number }) => {
      let workingList = currentPlaced.filter((p) => p.itemId !== foodItem.id);
      let targetX: number;
      let targetY: number;
      let surfaceLabel = "Table";

      // If caller already clicked directly on top of a placed table/counter, honor that exact tabletop spot!
      if (preferredNorm) {
        const [wx, , wz] = normToWorld3D(preferredNorm.x, preferredNorm.y, "floor");
        if (isPointOverTableSurface(wx, wz, workingList)) {
          targetX = preferredNorm.x;
          targetY = preferredNorm.y;
          const next: PlacedItemEntry[] = [
            ...workingList,
            { itemId: foodItem.id, x: targetX, y: targetY, rotation: 0 },
          ];
          setSelectedTrayItemId(null);
          setSelectedPlacedId(foodItem.id);
          setHintBanner(null);
          playDing();
          persistRoomList(roomId, next);
          recordAdventureHomePlacement();
          if (!isNight && !checkGrovyWishAfterPlacing(foodItem.id)) {
            triggerGrovyReaction("cheer", pickLine("placed_item"));
          }
          return;
        }
      }

      // Otherwise find an open tabletop slot on any placed table/counter in this room
      let spot = findFreeTabletopNormSpot(roomId, workingList, undefined, foodItem.id);

      // If NO table/counter is placed yet in this room, auto-add the room's free Table/Counter first!
      if (!spot) {
        const defTable = ROOM_DEFAULT_TABLE_PLACEMENT[roomId];
        workingList = [
          ...workingList,
          { itemId: defTable.itemId, x: defTable.x, y: defTable.y, rotation: 0 },
        ];
        spot = findFreeTabletopNormSpot(roomId, workingList, defTable.itemId, foodItem.id);
      }

      targetX = spot ? spot.x : 0.5;
      targetY = spot ? spot.y : 0.72;
      surfaceLabel = spot?.tableName ?? "Table";

      const next: PlacedItemEntry[] = [
        ...workingList,
        { itemId: foodItem.id, x: targetX, y: targetY, rotation: 0 },
      ];
      setSelectedTrayItemId(null);
      setSelectedPlacedId(foodItem.id);
      setHintBanner(`Placed ${foodItem.emoji} ${foodItem.name} neatly on top of ${surfaceLabel}!`);
      playDing();
      persistRoomList(roomId, next);
      recordAdventureHomePlacement();

      if (!isNight && !checkGrovyWishAfterPlacing(foodItem.id)) {
        triggerGrovyReaction("cheer", pickLine("placed_item"));
      }
    },
    [
      checkGrovyWishAfterPlacing,
      currentPlaced,
      isNight,
      persistRoomList,
      recordAdventureHomePlacement,
      roomId,
      triggerGrovyReaction,
    ],
  );

  // Under-5 Fixed-Spot 3D Pad Placement
  const handleSelectSpot = useCallback(
    (spot: RoomSpot) => {
      if (!selectedTrayItem) return;
      // Food items always go neatly onto a Table / Kitchen Counter — never on the bare floor!
      if (isFoodTabletopItem(selectedTrayItem.id)) {
        placeFoodOnTableOrCounter(selectedTrayItem);
        return;
      }
      if (
        selectedTrayItem.starterOwned &&
        !isLocalOrAdmin &&
        furnitureUsedToday >= DAILY_FREE_FURNITURE_LIMIT
      ) {
        playBoop();
        setHintBanner(
          `You placed ${DAILY_FREE_FURNITURE_LIMIT} free furniture items today! Come back tomorrow for more furniture, or place bought Coin Mart toys anytime!`,
        );
        return;
      }
      if (!isSlotAllowed(selectedTrayItem.slot, spot.slot)) {
        playBoop();
        setHintBanner(
          `${selectedTrayItem.name} goes on a ${selectedTrayItem.slot} spot!`,
        );
        return;
      }
      if (occupiedSpotIds.has(spot.id)) return;

      if (selectedTrayItem.starterOwned) {
        setFurnitureUsedToday(incrementDailyFurnitureUsed(childId));
      }

      const next: PlacedItemEntry[] = [
        ...currentPlaced.filter((p) => p.itemId !== selectedTrayItem.id),
        {
          itemId: selectedTrayItem.id,
          x: spot.x,
          y: spot.y,
          rotation: 0,
          spotId: spot.id,
        },
      ];
      const placedId = selectedTrayItem.id;
      setSelectedTrayItemId(null);
      setSelectedPlacedId(placedId);
      setHintBanner(null);
      playDing();
      persistRoomList(roomId, next);
      recordAdventureHomePlacement();

      if (!isNight && !checkGrovyWishAfterPlacing(placedId)) {
        triggerGrovyReaction("cheer", pickLine("placed_item"));
      }
    },
    [
      checkGrovyWishAfterPlacing,
      childId,
      currentPlaced,
      furnitureUsedToday,
      isLocalOrAdmin,
      isNight,
      occupiedSpotIds,
      persistRoomList,
      placeFoodOnTableOrCounter,
      recordAdventureHomePlacement,
      roomId,
      selectedTrayItem,
      triggerGrovyReaction,
    ],
  );

  // 5+ Free 3D Floor / Wall / On-Top-Of-Furniture Placement
  const handlePlaceFreeAt3D = useCallback(
    (normX: number, normY: number, slot: RoomSlotType) => {
      if (!selectedTrayItem || selectedTrayItem.slot !== slot) return;
      // Food items always land cleanly ON TOP of a Table / Kitchen Counter — never on the bare floor!
      if (isFoodTabletopItem(selectedTrayItem.id)) {
        placeFoodOnTableOrCounter(selectedTrayItem, { x: normX, y: normY });
        return;
      }
      if (
        selectedTrayItem.starterOwned &&
        !isLocalOrAdmin &&
        furnitureUsedToday >= DAILY_FREE_FURNITURE_LIMIT
      ) {
        playBoop();
        setHintBanner(
          `You placed ${DAILY_FREE_FURNITURE_LIMIT} free furniture items today! Come back tomorrow for more furniture, or place bought Coin Mart toys anytime!`,
        );
        return;
      }
      if (selectedTrayItem.starterOwned) {
        setFurnitureUsedToday(incrementDailyFurnitureUsed(childId));
      }
      const placedId = selectedTrayItem.id;
      const next: PlacedItemEntry[] = [
        ...currentPlaced.filter((p) => p.itemId !== placedId),
        {
          itemId: placedId,
          x: normX,
          y: normY,
          rotation: 0,
        },
      ];
      setSelectedTrayItemId(null);
      setSelectedPlacedId(placedId);
      setHintBanner(null);
      playDing();
      persistRoomList(roomId, next);
      recordAdventureHomePlacement();

      if (!isNight && !checkGrovyWishAfterPlacing(placedId)) {
        triggerGrovyReaction("cheer", pickLine("placed_item"));
      }
    },
    [
      checkGrovyWishAfterPlacing,
      childId,
      currentPlaced,
      furnitureUsedToday,
      isLocalOrAdmin,
      isNight,
      persistRoomList,
      placeFoodOnTableOrCounter,
      recordAdventureHomePlacement,
      roomId,
      selectedTrayItem,
      triggerGrovyReaction,
    ],
  );

  const handleRemoveToTray = useCallback(
    (itemId: string) => {
      playBoop();
      setSelectedPlacedId((cur) => (cur === itemId ? null : cur));
      const next = currentPlaced.filter((p) => p.itemId !== itemId);
      persistRoomList(roomId, next);
    },
    [currentPlaced, persistRoomList, roomId],
  );

  const handleRotateSelected = useCallback(() => {
    if (!selectedPlacedId) return;
    playDing();
    const next = currentPlaced.map((p) =>
      p.itemId === selectedPlacedId
        ? { ...p, rotation: ((p.rotation ?? 0) + 90) % 360 }
        : p,
    );
    persistRoomList(roomId, next);
  }, [currentPlaced, persistRoomList, roomId, selectedPlacedId]);

  const handleCommitFreePosition = useCallback(
    (itemId: string, nextX: number, nextY: number) => {
      const next = currentPlaced.map((p) =>
        p.itemId === itemId
          ? { ...p, x: nextX, y: nextY, spotId: undefined }
          : p,
      );
      persistRoomList(roomId, next);
    },
    [currentPlaced, persistRoomList, roomId],
  );

  const handleTapGrovy = useCallback(() => {
    if (isNight) {
      const sleepLine = pickLine("sleep_tap");
      setGrovySpeech(sleepLine);
      if (!quietGrovy) playGrovyVoice(sleepLine);
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = window.setTimeout(
        () => setGrovySpeech(null),
        2800,
      );
      return;
    }

    if (!quietGrovy && Math.random() < 0.12) {
      playDing();
      triggerGrovyReaction("surprise", pickLine("tap_surprise"));
      return;
    }

    const randomMoods: GrovyMood[] = ["wave", "cheer", "think"];
    const pickedMood =
      randomMoods[Math.floor(Math.random() * randomMoods.length)];
    triggerGrovyReaction(pickedMood, pickLine("tap"));
  }, [isNight, quietGrovy, triggerGrovyReaction]);

  const handleToggleQuietGrovy = () => {
    const next = !quietGrovy;
    setQuietGrovy(next);
    writeQuietGrovy(next);
    if (next) {
      stopGrovyVoice();
    } else {
      const line = pickLine("tap");
      setGrovyMood("cheer");
      setGrovySpeech(line);
      playGrovyVoice(line);
    }
  };

  const handleToggleGoal = useCallback(
    (itemId: string) => {
      const nextGoal = goalItemId === itemId ? null : itemId;
      setGoalItemId(nextGoal);
      writeGoalItemId(childId, nextGoal);
    },
    [childId, goalItemId],
  );

  const handleBuyItem = useCallback(
    async (item: RoomItemDef) => {
      if (ownedSet.has(item.id)) return;
      const res = await persistPurchasedHomeItem({
        itemId: item.id,
        price: item.price,
        childId,
        userId: user?.id,
        existingUnlockedToys: activeChild?.unlocked_toys,
      });
      if (!res.ok) {
        playBoop();
        return;
      }
      setWalletCoins(res.newCoins);
      setOwnedIdsList(resolveOwnedRoomItemIds(res.updatedToys, childId));
      if (goalItemId === item.id) {
        setGoalItemId(null);
        writeGoalItemId(childId, null);
      }
      playDing();
      starShower();
      if (!isNight) {
        triggerGrovyReaction("cheer", pickLine("bought_item"));
      }
      if (isLoggedIn) {
        await refreshChildren();
        await refreshProfile();
      }
    },
    [
      activeChild?.unlocked_toys,
      childId,
      goalItemId,
      isLoggedIn,
      isNight,
      ownedSet,
      refreshChildren,
      refreshProfile,
      triggerGrovyReaction,
      user?.id,
    ],
  );

  const handleAdminUnlockPreview = () => {
    const nextCoins = writeCoinWallet(childId, Math.max(walletCoins, 100));
    setWalletCoins(nextCoins);
    setOwnedIdsList(ROOM_ITEMS.map((i) => i.id));
    playDing();
    starShower();
    setHintBanner(
      "Admin Test Mode: All 32 3D Furniture & Coin Mart Toys unlocked in your tray + 100 Coins!",
    );
  };

  const allShoppingListBought = todaysList.every((i) => ownedSet.has(i.id));

  const handleResetCurrentRoom = () => {
    playBoop();
    setSelectedPlacedId(null);
    setSelectedTrayItemId(null);
    persistRoomList(roomId, []);
    setHintBanner(
      `${ROOM_TABS.find((r) => r.id === roomId)?.label ?? "Room"} cleared! All items returned to your tray so you can decorate fresh!`,
    );
  };

  return (
    <div className="space-y-3.5">
      {/* Admin / Local QA Quick-Test Bar */}
      {isLocalOrAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-purple-300 bg-purple-50/95 px-4 py-2 text-xs font-extrabold text-purple-950 shadow-sm">
          <span className="inline-flex items-center gap-1.5">
            <Crown className="h-4 w-4 text-purple-600" aria-hidden />
            Admin 3D House Controls:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleAdminUnlockPreview}
              className="rounded-xl bg-purple-600 px-3 py-1.5 text-xs font-black text-white shadow hover:bg-purple-500 active:scale-95"
            >
              Unlock All 32 3D Items + 100🪙
            </button>
            <button
              type="button"
              onClick={() =>
                setMode((m) => (m === "spots" ? "free" : "spots"))
              }
              className="rounded-xl border border-purple-300 bg-white px-3 py-1.5 text-xs font-black text-purple-800 hover:bg-purple-100"
            >
              Mode: {mode === "spots" ? "Under-5 Pads" : "5+ Free 3D Drag"}
            </button>
          </div>
        </div>
      )}

      {/* Top House Header + Room Switcher + Coin Balance + Shop */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-white/90 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-xl sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="mr-2 text-xl font-black text-slate-800 sm:text-2xl">
            My 3D Cozy House 🏡
          </h1>
          {/* 3 Connected 3D Rooms! */}
          <div className="flex flex-wrap gap-1.5">
            {ROOM_TABS.map((tab) => {
              const active = roomId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setRoomId(tab.id);
                    setSelectedPlacedId(null);
                    playDing();
                  }}
                  className={`inline-flex items-center gap-1 rounded-2xl px-3 py-1.5 text-xs font-black transition ${
                    active
                      ? "bg-orange-500 text-white shadow-md"
                      : "bg-orange-50 text-orange-900 hover:bg-orange-100"
                  }`}
                >
                  <span>{tab.emoji}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetCurrentRoom}
            title="Clear all items in this room back to the tray"
            className="inline-flex items-center gap-1 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 hover:bg-rose-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Reset Room
          </button>

          <button
            type="button"
            onClick={() => {
              const nextNight = !isNight;
              setIsNight(nextNight);
              setGrovyMood(nextNight ? "sleep" : "wave");
            }}
            className="inline-flex items-center gap-1 rounded-2xl bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-800 hover:bg-indigo-100"
          >
            {isNight ? (
              <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden />
            ) : (
              <Moon className="h-3.5 w-3.5 text-indigo-600" aria-hidden />
            )}
            {isNight ? "Wake Grovy" : "Nap Mode"}
          </button>

          <button
            type="button"
            onClick={() => {
              if (quietGrovy) {
                setQuietGrovy(false);
                writeQuietGrovy(false);
              }
              const line = pickLine("tap");
              setGrovyMood("cheer");
              setGrovySpeech(line);
              playGrovyVoice(line);
              if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
              speechTimerRef.current = window.setTimeout(
                () => setGrovySpeech(null),
                3200,
              );
            }}
            className="inline-flex items-center gap-1 rounded-2xl bg-amber-400 px-3 py-2 text-xs font-black text-amber-950 shadow hover:bg-amber-300 active:scale-95"
          >
            🦁 Hear Grovy
          </button>

          <button
            type="button"
            onClick={handleToggleQuietGrovy}
            title="Mute or Unmute Grovy Voice"
            className="inline-flex items-center gap-1 rounded-2xl bg-slate-100 px-3 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-200"
          >
            {quietGrovy ? (
              <VolumeX className="h-4 w-4 text-rose-500" aria-hidden />
            ) : (
              <Volume2 className="h-4 w-4 text-emerald-600" aria-hidden />
            )}
            {quietGrovy ? "Voice: Muted" : "Voice: ON"}
          </button>

          <span className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-amber-300 bg-amber-100 px-3.5 py-2 text-sm font-black text-amber-950">
            <Coins className="h-4 w-4 text-amber-600" aria-hidden />
            {walletCoins} {walletCoins === 1 ? "Coin" : "Coins"}
          </span>

          <button
            type="button"
            onClick={() => setShopOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-3.5 py-2 text-xs font-black text-white shadow active:scale-95 sm:text-sm"
          >
            <Store className="h-4 w-4" aria-hidden />
            Home Shop
          </button>

          <Link
            href="/games/coin-shop?mission=today"
            className="inline-flex items-center gap-1.5 rounded-2xl border-b-4 border-indigo-700 bg-indigo-500 px-3.5 py-2 text-xs font-black text-white shadow active:scale-95 sm:text-sm"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden />
            3D Coin Mart
          </Link>
        </div>
      </div>

      {/* Grovy's Daily Wish + Today's Shopping List Strip */}
      {!hideShoppingPrompt && (
        <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-3">
          {/* Grovy's Daily Wish (+3 Coins) */}
          <div className="flex items-center justify-between gap-2 rounded-2xl border-2 border-amber-200 bg-amber-50/90 px-3.5 py-2.5">
            <div className="text-xs">
              <p className="font-black uppercase tracking-wider text-amber-900">
                🦁 Grovy&apos;s Daily Wish (+3🪙)
              </p>
              <p className="mt-0.5 font-bold text-slate-700">
                {wishDoneToday
                  ? `Completed! Grovy loves his ${grovyWishItem.name}!`
                  : `Grovy would love a ${grovyWishItem.emoji} ${grovyWishItem.name} (${grovyWishItem.price}🪙) placed in the house!`}
              </p>
            </div>
            {wishDoneToday && (
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden
              />
            )}
          </div>

          {/* Today's Shopping List Bridge */}
          <div className="flex flex-col justify-between gap-2 rounded-2xl border-2 border-sky-200 bg-sky-50/85 px-3.5 py-2.5 sm:flex-row sm:items-center lg:col-span-2">
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-sky-900">
                📋 Today&apos;s Mart Shopping List
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {todaysList.map((item) => {
                  const bought = ownedSet.has(item.id);
                  return (
                    <span
                      key={item.id}
                      className={`inline-flex items-center gap-1 rounded-xl border px-2 py-0.5 text-xs font-extrabold ${
                        bought
                          ? "border-emerald-300 bg-emerald-100 text-emerald-900 line-through decoration-rose-500 decoration-2"
                          : "border-amber-300 bg-white text-slate-800"
                      }`}
                    >
                      {bought && (
                        <Scissors
                          className="h-3.5 w-3.5 text-rose-600"
                          aria-hidden
                        />
                      )}
                      {item.emoji} {item.name} ({item.price}🪙)
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Link
                href="/games/coin-shop?mission=today"
                className="inline-flex items-center gap-1 rounded-xl border-b-4 border-amber-600 bg-amber-400 px-3.5 py-2 text-xs font-black text-amber-950 shadow"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden />
                {allShoppingListBought ? "Shop More" : "Let's Go Shopping!"}
              </Link>
              <button
                type="button"
                onClick={() => setHideShoppingPrompt(true)}
                className="rounded-xl bg-white px-2.5 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100"
              >
                Hide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save-up Goal Notice */}
      {goalItem && !ownedSet.has(goalItem.id) && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-2xl border-2 border-rose-200 bg-rose-50/90 px-4 py-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-rose-900">
                <span className="inline-flex items-center gap-1">
                  <Heart
                    className="h-3.5 w-3.5 fill-rose-500 text-rose-500"
                    aria-hidden
                  />
                  Goal: {goalItem.emoji} {goalItem.name}
                </span>
                <span>
                  {Math.min(walletCoins, goalItem.price)} / {goalItem.price} 🪙
                </span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white">
                <div
                  style={{
                    transform: `scaleX(${Math.min(
                      1,
                      walletCoins / Math.max(1, goalItem.price),
                    )})`,
                    transformOrigin: "left",
                  }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-rose-400 to-amber-400 transition-transform duration-300"
                />
              </div>
            </div>
        </div>
      )}

      {hintBanner && (
        <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-2 text-center text-xs font-extrabold text-amber-900">
          {hintBanner}
        </div>
      )}

      {/* ==================== REAL 3D CUTAWAY HOUSE VIEWPORT ==================== */}
      <div className="relative h-[56svh] min-h-[360px] w-full overflow-hidden rounded-[2rem] border-4 border-white bg-sky-200 shadow-2xl md:h-[62vh] md:min-h-[450px]">
        <HouseWorld3D
          roomId={roomId}
          cameraPreset={cameraPreset}
          mode={mode}
          placed={currentPlaced}
          selectedTrayItem={selectedTrayItem}
          selectedPlacedId={selectedPlacedId}
          occupiedSpotIds={occupiedSpotIds}
          grovyMood={grovyMood}
          grovySpeech={grovySpeech}
          isNight={isNight}
          placingGrovy={placingGrovy}
          grovyTarget={grovyTarget}
          onPlaceGrovyAt={(pos) => {
            setPlacingGrovy(false);
            setGrovyTarget(pos);
            playDing();
            if (!isNight) {
              triggerGrovyReaction(
                "cheer",
                pos[1] > 0.2
                  ? "Wheee! Look at me jump up here!"
                  : "Yay! I love hanging out right here!",
              );
            }
          }}
          onSelectSpot={handleSelectSpot}
          onPlaceFreeAt3D={handlePlaceFreeAt3D}
          onSelectPlaced={setSelectedPlacedId}
          onRemoveToTray={handleRemoveToTray}
          onCommitFreePosition={handleCommitFreePosition}
          onTapGrovy={handleTapGrovy}
        />

        {/* Top-Left Camera View Angle Switcher */}
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
          {CAMERA_PRESETS.map((preset) => {
            const active = cameraPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setCameraPreset(preset.id)}
                className={`pointer-events-auto inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-black shadow transition ${
                  active
                    ? "bg-slate-900 text-white"
                    : "bg-white/90 text-slate-700 hover:bg-white"
                }`}
              >
                <Camera className="h-3 w-3" aria-hidden />
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Placement Helper Pill when holding a tray item */}
        {selectedTrayItem && (
          <div className="pointer-events-none absolute inset-x-4 bottom-3 z-10 flex justify-center">
            {isFoodTabletopItem(selectedTrayItem.id) ? (
              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-600/95 px-4 py-2 text-center text-xs font-black text-white shadow-xl">
                <span>
                  Tap a glowing Table or Kitchen Counter to place{" "}
                  {selectedTrayItem.emoji} {selectedTrayItem.name}!
                </span>
                <button
                  type="button"
                  onClick={() => placeFoodOnTableOrCounter(selectedTrayItem)}
                  className="rounded-xl border-b-2 border-emerald-800 bg-emerald-400 px-3 py-1 text-xs font-black text-emerald-950 shadow transition hover:bg-emerald-300 active:translate-y-0.5"
                >
                  🍽️ Put on Table / Counter
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-600/95 px-4 py-2 text-center text-xs font-black text-white shadow-xl">
                Tap the glowing green{" "}
                {selectedTrayItem.slot === "wall" ? "3D Back Wall" : "3D Floor"}{" "}
                inside the house to place {selectedTrayItem.emoji}{" "}
                {selectedTrayItem.name}!
              </div>
            )}
          </div>
        )}

        {/* Selected 3D Furniture Floating Controls (Rotate 90° & Return to Tray) */}
        {selectedPlacedItem && !selectedTrayItem && (
          <div className="pointer-events-none absolute right-3 top-3 z-10 flex items-center gap-2">
            <div className="pointer-events-auto flex items-center gap-1.5 rounded-2xl border-2 border-white bg-slate-900/90 px-3 py-2 text-xs font-black text-white shadow-xl">
              <span>
                {selectedPlacedItem.emoji} {selectedPlacedItem.name}
              </span>
              {selectedPlacedItem.slot !== "wall" && (
                <button
                  type="button"
                  onClick={handleRotateSelected}
                  className="ml-1 inline-flex items-center gap-1 rounded-xl bg-sky-500 px-2.5 py-1 text-[11px] font-black text-white hover:bg-sky-400"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden />
                  Rotate
                </button>
              )}
              <button
                type="button"
                onClick={() => handleRemoveToTray(selectedPlacedItem.id)}
                className="inline-flex items-center gap-1 rounded-xl bg-rose-500 px-2.5 py-1 text-[11px] font-black text-white hover:bg-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
                To Tray
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ==================== BOTTOM DECOR TRAY: ALL 3D FURNITURE + BOUGHT MART ITEMS ==================== */}
      <div className="rounded-3xl border-4 border-white/95 bg-white/95 p-3.5 shadow-xl sm:p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-3.5 py-2 text-xs font-black text-white shadow">
            ✨ All Decor ({trayItems.length})
          </div>

          {selectedTrayItem && (
            <button
              type="button"
              onClick={() => setSelectedTrayItemId(null)}
              className="text-xs font-extrabold text-rose-600 hover:underline"
            >
              Cancel selection
            </button>
          )}
        </div>

        {trayItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-3 text-center">
            <p className="text-sm font-semibold text-slate-500">
              All furniture for this room is placed! Tap any furniture in the room to move, rotate, or return it here.
            </p>
          </div>
        ) : (
          <div className="flex gap-2.5 overflow-x-auto pb-2 pt-1">
            {trayItems.map((item) => {
              const isSelected = selectedTrayItemId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedTrayItemId((cur) =>
                      cur === item.id ? null : item.id,
                    );
                    setSelectedPlacedId(null);
                    setHintBanner(null);
                  }}
                  style={{
                    backgroundColor: item.color,
                    borderColor: isSelected ? "#10B981" : item.accent,
                    transform: isSelected ? "scale(1.06)" : "scale(1)",
                  }}
                  className={`flex min-w-[7.2rem] shrink-0 flex-col items-center justify-center rounded-2xl border-[3px] px-3 py-2.5 text-center transition-transform duration-150 ${
                    isSelected
                      ? "shadow-lg ring-4 ring-emerald-400/70"
                      : "shadow-sm"
                  }`}
                >
                  <span className="text-2xl leading-none" aria-hidden>
                    {item.emoji}
                  </span>
                  <span className="mt-1 text-xs font-extrabold leading-tight text-slate-800">
                    {item.name}
                  </span>
                  <span
                    className={`mt-0.5 rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                      item.starterOwned
                        ? "bg-orange-600 text-white"
                        : isFoodTabletopItem(item.id)
                          ? "bg-amber-600 text-white"
                          : "bg-indigo-600 text-white"
                    }`}
                  >
                    {item.starterOwned
                      ? `3D Furniture · ${item.slot}`
                      : isFoodTabletopItem(item.id)
                        ? "Food · Table/Counter"
                        : `Bought · ${item.slot}`}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {shopOpen && (
        <HomeShopModal
          walletCoins={walletCoins}
          ownedIds={ownedSet}
          goalItemId={goalItemId}
          onToggleGoal={handleToggleGoal}
          onBuyItem={handleBuyItem}
          onClose={() => setShopOpen(false)}
        />
      )}
    </div>
  );
}

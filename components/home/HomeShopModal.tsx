"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Coins, Heart, ShoppingBag, Sparkles, X } from "lucide-react";
import type { RoomItemDef } from "@/utils/rooms/items";
import {
  getDailyHomeShopItems,
  todayUTCDateString,
} from "@/utils/rooms/storage";

interface HomeShopModalProps {
  walletCoins: number;
  ownedIds: Set<string>;
  goalItemId: string | null;
  onToggleGoal: (itemId: string) => void;
  onBuyItem: (item: RoomItemDef) => Promise<void>;
  onClose: () => void;
}

export default function HomeShopModal({
  walletCoins,
  ownedIds,
  goalItemId,
  onToggleGoal,
  onBuyItem,
  onClose,
}: HomeShopModalProps) {
  const todayISO = todayUTCDateString();
  // Snapshot initial unowned list for today's session so newly bought items remain visible as "In your home"
  const [initialOwnedSnapshot] = useState<Set<string>>(() => new Set(ownedIds));

  const dailyItems = useMemo(
    () => getDailyHomeShopItems(todayISO, initialOwnedSnapshot),
    [initialOwnedSnapshot, todayISO],
  );

  const [confirmingItem, setConfirmingItem] = useState<RoomItemDef | null>(null);
  const [buying, setBuying] = useState(false);
  const [justBoughtId, setJustBoughtId] = useState<string | null>(null);

  const goalItem = useMemo(
    () => dailyItems.find((i) => i.id === goalItemId) ?? null,
    [dailyItems, goalItemId],
  );

  const handleConfirmPurchase = async () => {
    if (!confirmingItem || buying) return;
    if (ownedIds.has(confirmingItem.id) || walletCoins < confirmingItem.price) {
      return;
    }
    setBuying(true);
    try {
      await onBuyItem(confirmingItem);
      setJustBoughtId(confirmingItem.id);
      setConfirmingItem(null);
    } finally {
      setBuying(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Home Shop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm sm:p-5"
    >
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border-4 border-amber-300 bg-gradient-to-b from-amber-50 via-white to-orange-50/60 p-5 shadow-2xl sm:p-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/80 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-amber-900">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" aria-hidden />
              Daily Home Rotation · 8 Items Today
            </span>
            <h2 className="mt-1 text-2xl font-black text-slate-800">
              Home Furniture &amp; Toy Shop 🛋️
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-amber-300 bg-amber-100 px-3.5 py-2 text-sm font-black text-amber-950">
              <Coins className="h-4 w-4 text-amber-600" aria-hidden />
              {walletCoins} {walletCoins === 1 ? "Coin" : "Coins"}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Home Shop"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>

        {/* Save-up Heart Goal Progress Bar inside Shop */}
        {goalItem && !ownedIds.has(goalItem.id) && (
          <div className="mt-4 rounded-2xl border-2 border-rose-200 bg-rose-50/80 p-3.5">
            <div className="flex items-center justify-between text-xs font-extrabold text-rose-900">
              <span className="inline-flex items-center gap-1.5">
                <Heart className="h-4 w-4 fill-rose-500 text-rose-500" aria-hidden />
                Save-Up Goal: {goalItem.emoji} {goalItem.name}
              </span>
              <span>
                {Math.min(walletCoins, goalItem.price)} / {goalItem.price} Coins
              </span>
            </div>
            <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-white">
              <div
                style={{
                  transform: `scaleX(${Math.min(1, walletCoins / Math.max(1, goalItem.price))})`,
                  transformOrigin: "left",
                }}
                className="h-full w-full rounded-full bg-gradient-to-r from-rose-400 to-amber-400 transition-transform duration-300"
              />
            </div>
          </div>
        )}

        {/* Confirm Purchase Box (One Big Green Button) */}
        {confirmingItem && !ownedIds.has(confirmingItem.id) && (
          <div className="mt-4 rounded-3xl border-4 border-emerald-300 bg-emerald-50 p-4 text-center shadow-lg">
            <p className="text-base font-extrabold text-slate-800">
              Buy{" "}
              <span className="text-emerald-800">
                {confirmingItem.emoji} {confirmingItem.name}
              </span>{" "}
              for{" "}
              <span className="text-amber-700">
                {confirmingItem.price}{" "}
                {confirmingItem.price === 1 ? "Coin" : "Coins"}
              </span>
              ?
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                disabled={buying || walletCoins < confirmingItem.price}
                onClick={() => void handleConfirmPurchase()}
                className="flex-1 rounded-2xl border-b-4 border-emerald-700 bg-emerald-500 px-5 py-3.5 text-base font-black text-white shadow-lg transition-transform active:scale-95 disabled:opacity-50"
              >
                {buying
                  ? "Buying..."
                  : `Yes! Buy for ${confirmingItem.price} ${
                      confirmingItem.price === 1 ? "Coin" : "Coins"
                    } ✓`}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingItem(null)}
                className="rounded-2xl bg-white px-5 py-3.5 text-sm font-bold text-slate-600"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* 8 Daily Items Grid */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {dailyItems.map((item) => {
            const isOwned = ownedIds.has(item.id);
            const canAfford = walletCoins >= item.price;
            const isGoal = goalItemId === item.id;
            const celebrated = justBoughtId === item.id;

            return (
              <div
                key={item.id}
                style={{
                  transform: celebrated ? "scale(1.04)" : "scale(1)",
                }}
                className={`relative flex flex-col justify-between rounded-2xl border-2 p-3 transition-[transform,opacity] duration-200 ${
                  isOwned
                    ? "border-emerald-200 bg-emerald-50/70"
                    : "border-amber-200 bg-white shadow-sm"
                }`}
              >
                {/* Heart Goal Toggle */}
                {!isOwned && (
                  <button
                    type="button"
                    onClick={() => onToggleGoal(item.id)}
                    aria-label={
                      isGoal
                        ? `Remove ${item.name} as save-up goal`
                        : `Set ${item.name} as save-up goal`
                    }
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-sm transition-transform hover:scale-110"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isGoal
                          ? "fill-rose-500 text-rose-500"
                          : "text-slate-400"
                      }`}
                      aria-hidden
                    />
                  </button>
                )}

                <div
                  style={{
                    backgroundColor: item.color,
                    borderColor: item.accent,
                  }}
                  className="flex h-20 w-full flex-col items-center justify-center rounded-xl border-2"
                >
                  <span className="text-3xl" aria-hidden>
                    {item.emoji}
                  </span>
                </div>

                <div className="mt-2 text-center">
                  <p className="text-xs font-extrabold text-slate-800 sm:text-sm">
                    {item.name}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {item.slot} · {item.size}
                  </p>
                </div>

                {isOwned ? (
                  <div className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-emerald-100 py-2 text-xs font-extrabold text-emerald-800">
                    <Check className="h-3.5 w-3.5" aria-hidden />
                    In your home
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => setConfirmingItem(item)}
                    className={`mt-2 w-full rounded-xl py-2 text-xs font-black transition-transform active:scale-95 ${
                      canAfford
                        ? "bg-amber-400 text-amber-950 hover:bg-amber-300"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    🪙 {item.price} {item.price === 1 ? "Coin" : "Coins"}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Link to 3D Coin Toy Mega Mart */}
        <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-3.5 sm:flex-row">
          <p className="text-xs font-bold text-indigo-950 sm:text-sm">
            Want to push a 3D shopping trolley down the supermarket aisles?
          </p>
          <Link
            href="/games/coin-shop?mission=today"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-indigo-600 px-4 py-2.5 text-xs font-black text-white shadow hover:bg-indigo-500"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden />
            Visit 3D Coin Mart
          </Link>
        </div>
      </div>
    </div>
  );
}

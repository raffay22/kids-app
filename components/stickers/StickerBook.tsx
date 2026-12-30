"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Lock,
  Sparkles,
} from "lucide-react";
import { useActiveChild } from "@/hooks/useActiveChild";
import { useSensoryPrefs } from "@/hooks/useSensoryPrefs";
import {
  BOOK_1_STICKERS,
  STICKERS_UPDATED_EVENT,
  STICKER_BOOK_PAGES,
  loadOwnedStickers,
  loadPlacedStickers,
  savePlacedStickers,
  type StickerDef,
  type StickersUpdatedDetail,
} from "@/utils/stickers";
import { playPop } from "@/utils/celebrate";
import { triggerHaptic } from "@/utils/haptics";

const TOTAL_PAGES = STICKER_BOOK_PAGES.length;

const pageVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 90 : -90,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -90 : 90,
    opacity: 0,
  }),
};

export default function StickerBook() {
  const { activeChild } = useActiveChild();
  const { prefs } = useSensoryPrefs();
  const osReducedMotion = useReducedMotion();
  const reduceMotion = Boolean(prefs.reducedMotion || osReducedMotion);

  const childId = activeChild?.id ?? null;

  const [ownedIds, setOwnedIds] = useState<string[]>([]);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [selectedLocked, setSelectedLocked] = useState<StickerDef | null>(null);
  const [bouncingId, setBouncingId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadOwnedStickers(childId).then((ids) => {
      if (!cancelled) setOwnedIds(ids);
    });
    void loadPlacedStickers(childId).then((ids) => {
      if (!cancelled) setPlacedIds(ids);
    });

    const onUpdated = (event: Event) => {
      const detail = (event as CustomEvent<StickersUpdatedDetail>).detail;
      if (!detail) return;
      if (!childId || detail.childId === childId) {
        setOwnedIds(detail.ownedIds);
      }
    };

    window.addEventListener(STICKERS_UPDATED_EVENT, onUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener(STICKERS_UPDATED_EVENT, onUpdated);
    };
  }, [childId]);

  const ownedSet = new Set(ownedIds);
  const placedSet = new Set(placedIds);
  const pageMeta = STICKER_BOOK_PAGES[page] ?? STICKER_BOOK_PAGES[0];
  const pageStickers = BOOK_1_STICKERS.filter((s) => s.page === pageMeta.page);
  const pageOwnedCount = pageStickers.filter((s) => ownedSet.has(s.id)).length;

  const goToPage = (nextPage: number) => {
    if (nextPage < 0 || nextPage >= TOTAL_PAGES || nextPage === page) return;
    triggerHaptic(20);
    setSelectedLocked(null);
    setDirection(nextPage > page ? 1 : -1);
    setPage(nextPage);
  };

  const stickIntoSlot = (sticker: StickerDef) => {
    if (!ownedSet.has(sticker.id)) {
      triggerHaptic(15);
      setSelectedLocked(sticker);
      return;
    }
    triggerHaptic(25);
    playPop();
    setSelectedLocked(null);
    setBouncingId(sticker.id);
    window.setTimeout(() => setBouncingId(null), 400);

    if (!placedSet.has(sticker.id)) {
      const nextPlaced = [...placedIds, sticker.id];
      setPlacedIds(nextPlaced);
      void savePlacedStickers(nextPlaced, childId);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-1 sm:px-0">
      {/* Collection Tabs Bar */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        {STICKER_BOOK_PAGES.map((meta, idx) => (
          <button
            key={meta.page}
            type="button"
            onClick={() => goToPage(idx)}
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition sm:px-3.5 sm:text-sm ${
              idx === page
                ? `bg-gradient-to-r ${meta.ribbonClass} border-white text-white shadow-md`
                : "border-white/90 bg-white/85 text-slate-600 hover:bg-white"
            }`}
          >
            <span aria-hidden>{meta.emoji}</span>
            <span className="hidden sm:inline">{meta.title.replace(" Collection", "")}</span>
            <span className="sm:hidden">P.{meta.page}</span>
          </button>
        ))}
      </div>

      {/* REAL HARDCOVER STICKER BOOK CASING */}
      <div className="relative rounded-[2.2rem] border-[6px] border-amber-900/80 bg-gradient-to-br from-amber-700 via-amber-800 to-amber-900 p-2 shadow-[0_22px_50px_rgba(120,53,15,0.28)] sm:p-3.5">
        {/* Stacked Cream Paper Pages Effect */}
        <div
          className={`relative overflow-hidden rounded-[1.6rem] border-2 border-amber-200/80 shadow-[4px_4px_0_#f1e8d6,8px_8px_0_#e5d7be] ${pageMeta.pageTint}`}
        >
          {/* Spiral Ring Book Binding at Top */}
          <div
            aria-hidden
            className="flex items-center justify-around border-b border-amber-200/70 bg-amber-100/50 px-6 py-2"
          >
            {Array.from({ length: 9 }).map((_, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <span className="h-3.5 w-3.5 rounded-full border-2 border-amber-400/80 bg-amber-900/85 shadow-inner" />
              </div>
            ))}
          </div>

          <div className="p-3.5 sm:p-6">
            {/* Book Title & Progress Header */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-amber-200 pb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-md sm:h-14 sm:w-14 ${pageMeta.ribbonClass}`}
                >
                  <BookOpen className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-xs ${pageMeta.ribbonClass}`}
                    >
                      {pageMeta.emoji} Page {pageMeta.page} of {TOTAL_PAGES}
                    </span>
                    <span className="text-xs font-bold text-amber-800/80">
                      {activeChild?.nickname ? `${activeChild.nickname}'s Book` : "Explorer's Book"}
                    </span>
                  </div>
                  <h1 className="mt-0.5 text-lg font-extrabold text-slate-800 sm:text-2xl">
                    {pageMeta.title}
                  </h1>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-amber-200 bg-white/95 px-3.5 py-2 shadow-xs">
                <span className="text-lg" aria-hidden>
                  ⭐
                </span>
                <span className="text-sm font-extrabold text-slate-800 sm:text-base">
                  {ownedIds.length} / {BOOK_1_STICKERS.length}
                </span>
              </div>
            </div>

            {/* TOP COLLECTION 3D STICKER PREVIEW TRAY */}
            <div className="mb-4 rounded-2xl border-2 border-amber-200/80 bg-white/85 p-3 shadow-inner">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden />
                  Collection 3D Stickers ({pageOwnedCount}/{pageStickers.length} Unlocked)
                </span>
                <span className="text-[11px] font-bold text-slate-500">
                  Tap a locked sticker to see how to earn it!
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
                {pageStickers.map((sticker) => {
                  const isOwned = ownedSet.has(sticker.id);
                  const isPlaced = placedSet.has(sticker.id);

                  return (
                    <button
                      key={sticker.id}
                      type="button"
                      draggable={isOwned}
                      onDragStart={() => {
                        if (isOwned) setDraggingId(sticker.id);
                      }}
                      onDragEnd={() => setDraggingId(null)}
                      onClick={() => stickIntoSlot(sticker)}
                      title={isOwned ? `${sticker.name} (Unlocked!)` : sticker.unlockRule}
                      className={`relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-2xl border-2 p-2 transition sm:p-1.5 ${
                        isOwned
                          ? isPlaced
                            ? "border-emerald-300 bg-emerald-50/60"
                            : "cursor-grab border-amber-300 bg-amber-50/70 shadow-sm hover:scale-105"
                          : "cursor-pointer border-slate-200 bg-white/95 hover:border-amber-300 sm:bg-slate-50/90"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={sticker.imageUrl}
                        alt={sticker.name}
                        className={`h-full w-full object-contain ${
                          isOwned
                            ? "drop-shadow-sm"
                            : "opacity-100 sm:opacity-85"
                        }`}
                      />
                      {!isOwned && (
                        <span
                          aria-label="Locked"
                          className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-slate-800/70 text-white shadow sm:bottom-0.5 sm:right-0.5 sm:top-auto sm:h-5 sm:w-5 sm:bg-slate-800/85"
                        >
                          <Lock className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Honest Unlock Requirement Banner when a Locked Sticker is Tapped */}
              <AnimatePresence>
                {selectedLocked && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-3.5 py-2.5 text-left shadow-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-white shadow-xs">
                        <Lock className="h-4 w-4" aria-hidden />
                      </span>
                      <div>
                        <p className="text-xs font-extrabold text-slate-800 sm:text-sm">
                          {selectedLocked.name} is locked!
                        </p>
                        <p className="text-xs font-bold text-amber-800">
                          Complete Today&apos;s 6-Step Adventure to unlock a new Sticker automatically!
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/"
                      className="inline-flex items-center gap-1 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-white shadow hover:bg-amber-600"
                    >
                      <span>Start Adventure</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* OPEN BOOK PAGE: 6 CONTAINED STICKER SPOTS (100% Mobile-Safe, Zero Overflow) */}
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={page}
                custom={direction}
                variants={reduceMotion ? undefined : pageVariants}
                initial={reduceMotion ? { opacity: 0 } : "enter"}
                animate={reduceMotion ? { opacity: 1 } : "center"}
                exit={reduceMotion ? { opacity: 0 } : "exit"}
                transition={
                  reduceMotion
                    ? { duration: 0.18 }
                    : { type: "spring", stiffness: 320, damping: 28 }
                }
                className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
              >
                {pageStickers.map((sticker) => {
                  const isOwned = ownedSet.has(sticker.id);
                  const isBouncing = bouncingId === sticker.id;
                  const isDropMatch = draggingId === sticker.id;

                  return (
                    <div
                      key={sticker.id}
                      onDragOver={(e) => {
                        if (draggingId === sticker.id) e.preventDefault();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggingId === sticker.id) {
                          stickIntoSlot(sticker);
                          setDraggingId(null);
                        }
                      }}
                      onClick={() => stickIntoSlot(sticker)}
                      role="button"
                      tabIndex={0}
                      aria-label={
                        isOwned
                          ? `${sticker.name} sticker collected`
                          : `${sticker.name} locked — ${sticker.unlockRule}`
                      }
                      className={`relative flex aspect-square flex-col items-center justify-between overflow-hidden rounded-2xl border-2 p-2.5 text-center transition sm:rounded-3xl sm:p-3.5 ${
                        isOwned
                          ? "cursor-pointer border-amber-200 bg-white shadow-md hover:shadow-lg"
                          : isDropMatch
                            ? "border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200"
                            : `cursor-pointer border-dashed bg-white/60 hover:bg-white/90 ${pageMeta.accentBorder}`
                      }`}
                    >
                      <div className="relative flex min-h-0 flex-1 w-full items-center justify-center p-1">
                        {isOwned ? (
                          <motion.img
                            src={sticker.imageUrl}
                            alt={sticker.name}
                            animate={
                              isBouncing && !reduceMotion
                                ? { scale: [1, 1.12, 1], rotate: [0, -4, 4, 0] }
                                : { scale: 1, rotate: 0 }
                            }
                            transition={{ duration: 0.35 }}
                            className="max-h-full max-w-full object-contain drop-shadow-[0_6px_8px_rgba(15,23,42,0.18)]"
                          />
                        ) : (
                          <>
                            {/* Exact Grey Silhouette of the 3D Sticker */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={sticker.imageUrl}
                              alt=""
                              aria-hidden
                              className="max-h-full max-w-full object-contain brightness-0 opacity-15 saturate-0 select-none"
                            />
                            <span className="absolute inline-flex items-center gap-1 rounded-full bg-slate-800/75 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow">
                              <Lock className="h-3 w-3" aria-hidden />
                              Locked
                            </span>
                          </>
                        )}
                      </div>

                      <span
                        className={`mt-1 line-clamp-1 w-full text-xs font-extrabold sm:text-sm ${
                          isOwned ? "text-slate-800" : "text-slate-400"
                        }`}
                      >
                        {isOwned ? sticker.name : "Tap to see goal"}
                      </span>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {/* Book Page Turn Controls */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-amber-200 pt-4 sm:flex-nowrap">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => goToPage(page - 1)}
                aria-label="Previous book page"
                className="order-1 inline-flex min-h-[2.9rem] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl border-2 border-amber-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-800 shadow-sm transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-40 sm:px-5 sm:text-sm"
              >
                <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
                <span>
                  Prev<span className="hidden sm:inline"> Page</span>
                </span>
              </button>

              <div className="order-3 flex w-full items-center justify-center gap-1.5 pt-1 sm:order-2 sm:w-auto sm:pt-0">
                {STICKER_BOOK_PAGES.map((meta, idx) => (
                  <button
                    key={meta.page}
                    type="button"
                    aria-label={`Page ${meta.page}: ${meta.title}`}
                    onClick={() => goToPage(idx)}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === page
                        ? "w-7 bg-amber-600"
                        : "w-2.5 bg-amber-300/80 hover:bg-amber-400"
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                disabled={page === TOTAL_PAGES - 1}
                onClick={() => goToPage(page + 1)}
                aria-label="Next book page"
                className={`order-2 inline-flex min-h-[2.9rem] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl bg-gradient-to-r px-3.5 py-2 text-xs font-extrabold text-white shadow-md transition disabled:cursor-not-allowed disabled:opacity-40 sm:order-3 sm:px-5 sm:text-sm ${pageMeta.ribbonClass}`}
              >
                <span>
                  Next<span className="hidden sm:inline"> Page</span>
                </span>
                <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

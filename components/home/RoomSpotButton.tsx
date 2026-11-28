"use client";

import { memo } from "react";
import type { RoomSlotType, RoomSpot } from "@/utils/rooms/livingRoom";

interface RoomSpotButtonProps {
  spot: RoomSpot;
  occupied: boolean;
  activeTraySlot: RoomSlotType | null;
  onSelectSpot: (spot: RoomSpot) => void;
}

const SLOT_BADGE: Record<RoomSlotType, string> = {
  wall: "Wall",
  floor: "Floor",
  rug: "Rug",
};

/**
 * Memoized fixed spot target for R1 / Under-5 ('1-3') mode.
 * Animates ONLY with CSS transform and opacity.
 */
const RoomSpotButton = memo(function RoomSpotButton({
  spot,
  occupied,
  activeTraySlot,
  onSelectSpot,
}: RoomSpotButtonProps) {
  if (occupied) return null;

  const isMatching = activeTraySlot === spot.slot;
  const isWrongSlot = activeTraySlot !== null && activeTraySlot !== spot.slot;

  const heightClass =
    spot.slot === "rug"
      ? "h-[12%]"
      : spot.slot === "wall"
        ? "h-[18%]"
        : "h-[20%]";

  const zIndex = spot.slot === "wall" ? 15 : spot.slot === "rug" ? 115 : 220;

  return (
    <button
      type="button"
      disabled={isWrongSlot}
      onClick={() => {
        if (isWrongSlot) return;
        onSelectSpot(spot);
      }}
      aria-label={`Place ${spot.slot} item on ${spot.label}`}
      style={{
        left: `${spot.x * 100}%`,
        top: `${spot.y * 100}%`,
        width: `${spot.width * 100}%`,
        zIndex,
        transform: isMatching
          ? "translate(-50%, -50%) scale(1.05)"
          : "translate(-50%, -50%) scale(1)",
        opacity: isWrongSlot ? 0.22 : isMatching ? 1 : 0.62,
      }}
      className={`absolute ${heightClass} flex flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-[transform,opacity] duration-200 ${
        isMatching
          ? "cursor-pointer border-emerald-500 bg-emerald-100/80 text-emerald-900 shadow-md"
          : "border-amber-500/60 bg-white/45 text-amber-900/75"
      }`}
    >
      <span className="text-[10px] font-extrabold uppercase tracking-wider sm:text-xs">
        + {SLOT_BADGE[spot.slot]}
      </span>
    </button>
  );
});

export default RoomSpotButton;

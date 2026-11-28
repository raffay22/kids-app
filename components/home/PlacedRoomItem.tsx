"use client";

import { memo, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import {
  ALLOWED_FREE_BOUNDS,
  type RoomSlotType,
} from "@/utils/rooms/livingRoom";
import {
  SIZE_WIDTH_FRACTION,
  type RoomItemDef,
} from "@/utils/rooms/items";
import type { PlacementMode } from "@/utils/rooms/storage";

interface PlacedRoomItemProps {
  item: RoomItemDef;
  x: number;
  y: number;
  widthFraction?: number;
  mode: PlacementMode;
  isSelected: boolean;
  roomRef: React.RefObject<HTMLDivElement | null>;
  onSelect: (itemId: string) => void;
  onRemoveToTray: (itemId: string) => void;
  onCommitFreePosition: (itemId: string, nextX: number, nextY: number) => void;
}

const GRID_SNAP_PX = 24;

function computeLayerZ(slot: RoomSlotType, y: number, isDragging: boolean): number {
  if (isDragging) return 950;
  // Wall items sit behind floor items; rugs sit flat on the floor beneath furniture;
  // floor items lower on the screen (higher y) draw in front of items higher up!
  if (slot === "wall") return 20 + Math.round(y * 100);
  if (slot === "rug") return 130 + Math.round(y * 100);
  return 300 + Math.round(y * 500);
}

/**
 * Memoized placed room item.
 * - Placing/dragging one item NEVER re-renders sibling items.
 * - Uses ONLY CSS transform and opacity (zero layout-thrashing animations).
 * - Uses direct DOM translate3d during pointermove so dragging stays 60fps on low-end phones.
 */
const PlacedRoomItem = memo(function PlacedRoomItem({
  item,
  x,
  y,
  widthFraction,
  mode,
  isSelected,
  roomRef,
  onSelect,
  onRemoveToTray,
  onCommitFreePosition,
}: PlacedRoomItemProps) {
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    moved: boolean;
    roomWidth: number;
    roomHeight: number;
  } | null>(null);

  const [justMounted, setJustMounted] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [overTrayDrop, setOverTrayDrop] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setJustMounted(false));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const resolvedWidth = widthFraction ?? SIZE_WIDTH_FRACTION[item.size];
  const heightAspect =
    item.slot === "rug"
      ? "aspect-[2.4/1]"
      : item.slot === "wall"
        ? "aspect-[1.25/1]"
        : "aspect-[1.15/1]";

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-remove-btn='true']")) {
      return;
    }

    // Under-5 fixed spots mode: single tap sends placed item straight back to tray (R1 rule)
    if (mode === "spots") {
      e.stopPropagation();
      onRemoveToTray(item.id);
      return;
    }

    const roomEl = roomRef.current;
    const nodeEl = nodeRef.current;
    if (!roomEl || !nodeEl) return;

    e.stopPropagation();
    const rect = roomEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    nodeEl.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      moved: false,
      roomWidth: rect.width,
      roomHeight: rect.height,
    };
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    const nodeEl = nodeRef.current;
    if (!st || st.pointerId !== e.pointerId || !nodeEl) return;

    const rawDx = e.clientX - st.startClientX;
    const rawDy = e.clientY - st.startClientY;
    if (Math.abs(rawDx) > 4 || Math.abs(rawDy) > 4) {
      st.moved = true;
    }

    const bounds = ALLOWED_FREE_BOUNDS[item.slot];
    const nextRawX = x + rawDx / st.roomWidth;
    const nextRawY = y + rawDy / st.roomHeight;

    // Allow dragging below bottom edge (y > 0.98) to drop back into the tray!
    const willDropToTray = nextRawY > 0.98;
    if (willDropToTray !== overTrayDrop) {
      setOverTrayDrop(willDropToTray);
    }

    const clampedX = Math.min(bounds.maxX, Math.max(bounds.minX, nextRawX));
    const clampedY = willDropToTray
      ? Math.min(1.14, nextRawY)
      : Math.min(bounds.maxY, Math.max(bounds.minY, nextRawY));

    const clampedDxPx = (clampedX - x) * st.roomWidth;
    const clampedDyPx = (clampedY - y) * st.roomHeight;

    nodeEl.style.transform = `translate3d(${clampedDxPx}px, ${clampedDyPx}px, 0) translate(-50%, -50%) scale(${
      willDropToTray ? 0.86 : 1.05
    })`;
  };

  const finishPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    const nodeEl = nodeRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    dragStateRef.current = null;

    if (nodeEl) {
      try {
        nodeEl.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      nodeEl.style.transform = "translate3d(0, 0, 0) translate(-50%, -50%) scale(1)";
    }

    setDragging(false);
    setOverTrayDrop(false);

    if (!st.moved) {
      onSelect(item.id);
      return;
    }

    const rawDx = e.clientX - st.startClientX;
    const rawDy = e.clientY - st.startClientY;
    const rawY = y + rawDy / st.roomHeight;

    // Dragged down to the tray -> return item to tray
    if (rawY > 0.98) {
      onRemoveToTray(item.id);
      return;
    }

    const bounds = ALLOWED_FREE_BOUNDS[item.slot];
    const targetPxX =
      Math.round(((x * st.roomWidth + rawDx) / GRID_SNAP_PX)) * GRID_SNAP_PX;
    const targetPxY =
      Math.round(((y * st.roomHeight + rawDy) / GRID_SNAP_PX)) * GRID_SNAP_PX;

    const snappedX = Math.min(
      bounds.maxX,
      Math.max(bounds.minX, targetPxX / st.roomWidth),
    );
    const snappedY = Math.min(
      bounds.maxY,
      Math.max(bounds.minY, targetPxY / st.roomHeight),
    );

    onCommitFreePosition(
      item.id,
      Number(snappedX.toFixed(4)),
      Number(snappedY.toFixed(4)),
    );
  };

  return (
    <div
      ref={nodeRef}
      role="button"
      tabIndex={0}
      aria-label={
        mode === "spots"
          ? `${item.name} — tap to return to tray`
          : `${item.name} — drag to move or tap to select`
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishPointer}
      onPointerCancel={finishPointer}
      onKeyDown={(e) => {
        if (e.key === "Delete" || e.key === "Backspace") {
          onRemoveToTray(item.id);
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (mode === "spots") onRemoveToTray(item.id);
          else onSelect(item.id);
        }
      }}
      style={{
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        width: `${resolvedWidth * 100}%`,
        zIndex: computeLayerZ(item.slot, y, dragging),
        transform: justMounted
          ? "translate3d(0, 0, 0) translate(-50%, -50%) scale(0.75)"
          : "translate3d(0, 0, 0) translate(-50%, -50%) scale(1)",
        opacity: overTrayDrop ? 0.55 : justMounted ? 0.4 : 1,
        touchAction: mode === "free" ? "none" : "manipulation",
      }}
      className={`absolute ${heightAspect} select-none transition-[transform,opacity] ${
        dragging ? "duration-0 cursor-grabbing" : "duration-200 cursor-grab"
      }`}
    >
      <div
        style={{
          backgroundColor: item.color,
          borderColor: item.accent,
        }}
        className={`flex h-full w-full flex-col items-center justify-center rounded-2xl border-[3px] px-1.5 py-1 text-center shadow-md ${
          item.slot === "rug" ? "rounded-full border-dashed" : ""
        } ${isSelected ? "ring-4 ring-indigo-500/70" : ""}`}
      >
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            width={160}
            height={120}
            loading="lazy"
            className="h-full w-full object-contain pointer-events-none"
          />
        ) : (
          <>
            <span className="text-lg leading-none sm:text-2xl" aria-hidden>
              {item.emoji}
            </span>
            <span className="mt-0.5 line-clamp-2 text-[9px] font-extrabold leading-tight text-slate-800 sm:text-[11px]">
              {item.name}
            </span>
          </>
        )}
      </div>

      {/* Quick Remove button when selected in free-placement mode */}
      {mode === "free" && isSelected && !dragging && (
        <button
          type="button"
          data-remove-btn="true"
          onClick={(e) => {
            e.stopPropagation();
            onRemoveToTray(item.id);
          }}
          aria-label={`Return ${item.name} to tray`}
          className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-rose-500 text-white shadow-lg transition-transform hover:scale-110 active:scale-95"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      )}
    </div>
  );
});

export default PlacedRoomItem;

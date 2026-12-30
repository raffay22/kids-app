"use client";

import { memo, useEffect, useRef } from "react";
import { Canvas, type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import RoomFurniture3D from "@/components/home/RoomFurniture3D";
import GrovyLion3D from "@/components/home/GrovyLion3D";
import {
  LIVING_ROOM_SPOTS,
  type RoomSlotType,
  type RoomSpot,
} from "@/utils/rooms/livingRoom";
import {
  ROOM_PREFERRED_TABLE_IDS,
  getRoomItemById,
  isFoodTabletopItem,
  type RoomItemDef,
} from "@/utils/rooms/items";
import type { GrovyMood } from "@/utils/grovy";
import type {
  HouseRoomId,
  PlacedItemEntry,
  PlacementMode,
} from "@/utils/rooms/storage";

export type CameraAnglePreset = "center" | "left" | "right" | "closeup";

interface HouseWorld3DProps {
  roomId: HouseRoomId;
  cameraPreset: CameraAnglePreset;
  mode: PlacementMode;
  placed: PlacedItemEntry[];
  selectedTrayItem: RoomItemDef | null;
  selectedPlacedId: string | null;
  occupiedSpotIds: Set<string>;
  grovyMood: GrovyMood;
  grovySpeech: string | null;
  isNight: boolean;
  placingGrovy: boolean;
  grovyTarget: [number, number, number] | null;
  onPlaceGrovyAt: (pos: [number, number, number]) => void;
  onSelectSpot: (spot: RoomSpot) => void;
  onPlaceFreeAt3D: (normX: number, normY: number, slot: RoomSlotType) => void;
  onSelectPlaced: (itemId: string | null) => void;
  onRemoveToTray: (itemId: string) => void;
  onCommitFreePosition: (itemId: string, normX: number, normY: number) => void;
  onTapGrovy: () => void;
}

// ============================================================================
// COORDINATE MAPPING BETWEEN SAVED (x: 0..1, y: 0..1) AND REAL 3D ROOM METERS
// Room interior spans X: [-4.4, 4.4], Z: [-3.2, 3.0], Wall Height Y: [0, 3.5]
// ============================================================================

const WALL_Z = -3.12;

export function normToWorld3D(
  x: number,
  y: number,
  slot: RoomSlotType,
): [number, number, number] {
  if (slot === "wall") {
    const wx = (x - 0.5) * 7.6;
    // y fraction 0.12 (high) .. 0.41 (lower) -> world height 2.55m .. 1.45m
    const wy = 2.65 - ((y - 0.12) / 0.29) * 1.15;
    return [wx, Math.min(2.75, Math.max(1.3, wy)), WALL_Z];
  }
  const wx = (x - 0.5) * 7.6;
  // Floor y fraction 0.52 (near back wall) .. 0.88 (near front) -> world Z -2.25 .. +2.15
  const wz = -2.25 + ((y - 0.52) / 0.36) * 4.4;
  return [
    Math.min(3.8, Math.max(-3.8, wx)),
    slot === "rug" ? 0.008 : 0,
    Math.min(2.25, Math.max(-2.35, wz)),
  ];
}

export function world3DToNorm(
  wx: number,
  wy: number,
  wz: number,
  slot: RoomSlotType,
): { x: number; y: number } {
  const snappedWx = Math.round(wx / 0.25) * 0.25;
  const normX = Math.min(0.88, Math.max(0.12, snappedWx / 7.6 + 0.5));

  if (slot === "wall") {
    const snappedWy = Math.round(wy / 0.2) * 0.2;
    const clampedWy = Math.min(2.65, Math.max(1.45, snappedWy));
    const normY = 0.12 + ((2.65 - clampedWy) / 1.15) * 0.29;
    return {
      x: Number(normX.toFixed(4)),
      y: Number(Math.min(0.41, Math.max(0.12, normY)).toFixed(4)),
    };
  }

  const snappedWz = Math.round(wz / 0.25) * 0.25;
  const clampedWz = Math.min(2.15, Math.max(-2.25, snappedWz));
  const normY = 0.52 + ((clampedWz + 2.25) / 4.4) * 0.36;
  const minY = slot === "rug" ? 0.6 : 0.52;
  return {
    x: Number(normX.toFixed(4)),
    y: Number(Math.min(0.88, Math.max(minY, normY)).toFixed(4)),
  };
}

// ============================================================================
// SMOOTH CAMERA GLIDE CONTROLLER
// ============================================================================

const CAMERA_TARGETS: Record<
  CameraAnglePreset,
  { pos: [number, number, number]; look: [number, number, number] }
> = {
  center: { pos: [0, 4.55, 7.65], look: [0, 1.15, -0.4] },
  left: { pos: [-3.4, 4.35, 7.2], look: [0.3, 1.1, -0.5] },
  right: { pos: [3.4, 4.35, 7.2], look: [-0.3, 1.1, -0.5] },
  closeup: { pos: [0, 3.1, 5.55], look: [0, 1.05, -0.6] },
};

function HouseCameraRig({ preset }: { preset: CameraAnglePreset }) {
  const { camera, size } = useThree();
  const goalPos = useRef(new THREE.Vector3(...CAMERA_TARGETS.center.pos));
  const goalLook = useRef(new THREE.Vector3(...CAMERA_TARGETS.center.look));
  const curLook = useRef(new THREE.Vector3(...CAMERA_TARGETS.center.look));

  useEffect(() => {
    const t = CAMERA_TARGETS[preset];
    const aspect = size.height > 0 ? size.width / size.height : 1.5;
    // Desktop (aspect >= 1.15) stays 100% untouched; Mobile portrait pulls back smoothly so full house fits!
    const mobilePullback =
      aspect >= 1.15 ? 1 : Math.min(1.82, 1.16 / Math.max(0.46, aspect));

    goalPos.current.set(
      t.pos[0] * (mobilePullback > 1 ? 0.85 : 1),
      t.pos[1] * (1 + (mobilePullback - 1) * 0.62),
      t.pos[2] * mobilePullback,
    );
    goalLook.current.set(...t.look);
  }, [preset, size.height, size.width]);

  useFrame((_, dt) => {
    const k = Math.min(1, dt * 4.5);
    camera.position.lerp(goalPos.current, k);
    curLook.current.lerp(goalLook.current, k);
    camera.lookAt(curLook.current);
  });

  return null;
}

// ============================================================================
// REAL 3D HARDWOOD / TILE FLOOR + CUTAWAY HOUSE WALLS + ROOF + GARDEN
// ============================================================================

const HouseArchitecture = memo(function HouseArchitecture({
  roomId,
  isNight,
}: {
  roomId: HouseRoomId;
  isNight: boolean;
}) {
  const floorRef = useRef<THREE.InstancedMesh>(null);
  const cols = 18;
  const rows = 13;

  useEffect(() => {
    const mesh = floorRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        dummy.position.set(
          -4.25 + c * 0.5,
          0,
          -3.0 + r * 0.5,
        );
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);

        const even = (r + c) % 2 === 0;
        if (roomId === "kitchen") {
          color.set(even ? "#fffbeb" : "#fed7aa");
        } else if (roomId === "playroom") {
          color.set(even ? "#fef3c7" : "#fde68a");
        } else if (roomId === "bedroom") {
          color.set(c % 2 === 0 ? "#d69e72" : "#c98f63");
        } else {
          // Warm alternating honey-oak wood planks (Living Room untouched!)
          color.set(c % 2 === 0 ? "#d99b66" : "#c88a55");
        }
        mesh.setColorAt(idx, color);
        idx++;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [roomId]);

  const wallColor =
    roomId === "kitchen"
      ? "#ecfdf5"
      : roomId === "playroom"
        ? "#f5f3ff"
        : roomId === "bedroom"
          ? "#fdf2f8"
          : "#fff7ed";

  const trimColor =
    roomId === "kitchen"
      ? "#a7f3d0"
      : roomId === "playroom"
        ? "#ddd6fe"
        : roomId === "bedroom"
          ? "#fbcfe8"
          : "#fed7aa";

  return (
    <group>
      {/* Outdoor Green Garden Lawn Surrounding the 3D House */}
      <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 24]} />
        <meshStandardMaterial color={isNight ? "#1e3a2f" : "#86efac"} roughness={0.95} />
      </mesh>

      {/* Cozy Front Garden Stone Stepping Path (hidden in Bedroom) */}
      {roomId !== "bedroom" &&
        [-0.6, 0.6].map((sx, idx) => (
          <RoundedBox
            key={idx}
            args={[0.9, 0.05, 0.55]}
            radius={0.08}
            position={[sx, -0.03, 3.65 + idx * 0.25]}
            receiveShadow
          >
            <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
          </RoundedBox>
        ))}

      {/* Outdoor Garden Bushes flanking the house */}
      {[-5.2, 5.2].map((bx, idx) => (
        <group key={idx} position={[bx, 0.35, 1.8]}>
          <mesh castShadow>
            <sphereGeometry args={[0.55, 16, 16]} />
            <meshStandardMaterial color={isNight ? "#166534" : "#22c55e"} roughness={0.85} />
          </mesh>
          <mesh position={[0.35, -0.1, 0.3]} castShadow>
            <sphereGeometry args={[0.38, 14, 14]} />
            <meshStandardMaterial color={isNight ? "#15803d" : "#4ade80"} roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Raised House Foundation Slab */}
      <RoundedBox
        args={[9.4, 0.14, 6.7]}
        radius={0.04}
        position={[0, -0.07, -0.1]}
        receiveShadow
      >
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </RoundedBox>

      {/* Instanced Interior Plank / Tile Floor */}
      <instancedMesh
        ref={floorRef}
        args={[undefined, undefined, cols * rows]}
        receiveShadow
      >
        <planeGeometry args={[0.492, 0.492]} />
        <meshStandardMaterial roughness={0.42} metalness={0.05} />
      </instancedMesh>

      {/* ==================== 3D HOUSE WALLS & ROOF EAVES ==================== */}
      {/* Back Wall */}
      <RoundedBox
        args={[9.2, 3.5, 0.22]}
        radius={0.03}
        position={[0, 1.75, -3.3]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </RoundedBox>

      {/* Back Wall Lower Wainscoting & White Baseboard */}
      <mesh position={[0, 0.48, -3.17]} receiveShadow>
        <boxGeometry args={[8.9, 0.92, 0.04]} />
        <meshStandardMaterial color={trimColor} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.08, -3.15]}>
        <boxGeometry args={[8.95, 0.16, 0.06]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>

      {/* Left Cutaway Wall */}
      <RoundedBox
        args={[0.22, 3.5, 6.6]}
        radius={0.03}
        position={[-4.5, 1.75, -0.1]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </RoundedBox>
      <mesh position={[-4.37, 0.48, -0.1]}>
        <boxGeometry args={[0.04, 0.92, 6.35]} />
        <meshStandardMaterial color={trimColor} roughness={0.75} />
      </mesh>

      {/* Right Half-Cutaway Wall ( angled down toward front so Dollhouse view stays wide open!) */}
      <RoundedBox
        args={[0.22, 3.5, 3.6]}
        radius={0.03}
        position={[4.5, 1.75, -1.6]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </RoundedBox>
      <RoundedBox
        args={[0.22, 1.25, 3.0]}
        radius={0.03}
        position={[4.5, 0.62, 1.7]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </RoundedBox>

      {/* Pitched Terracotta Roof Trim Crowning the Back & Side Walls */}
      <RoundedBox
        args={[9.6, 0.28, 0.55]}
        radius={0.08}
        position={[0, 3.58, -3.3]}
        castShadow
      >
        <meshStandardMaterial color="#ea580c" roughness={0.65} />
      </RoundedBox>
      <RoundedBox
        args={[0.55, 0.28, 6.9]}
        radius={0.08}
        position={[-4.5, 3.58, -0.1]}
        castShadow
      >
        <meshStandardMaterial color="#ea580c" roughness={0.65} />
      </RoundedBox>

      {/* Sunny 3D Framed Window on the Left Wall */}
      <group position={[-4.36, 1.95, -0.4]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[1.65, 1.45, 0.08]} radius={0.04}>
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.42, 1.22]} />
          <meshStandardMaterial
            color={isNight ? "#1e1b4b" : "#bae6fd"}
            emissive={isNight ? "#312e81" : "#e0f2fe"}
            emissiveIntensity={isNight ? 0.5 : 0.75}
          />
        </mesh>
        {/* Window Cross Mullions */}
        <RoundedBox args={[1.46, 0.06, 0.06]} radius={0.01} position={[0, 0, 0.06]}>
          <meshStandardMaterial color="#ffffff" />
        </RoundedBox>
        <RoundedBox args={[0.06, 1.26, 0.06]} radius={0.01} position={[0, 0, 0.06]}>
          <meshStandardMaterial color="#ffffff" />
        </RoundedBox>
      </group>

      {/* Front Welcome Mat at the Doorway Threshold */}
      <RoundedBox args={[1.5, 0.025, 0.72]} radius={0.06} position={[0, 0.012, 2.75]} receiveShadow>
        <meshStandardMaterial color="#f59e0b" roughness={0.9} />
      </RoundedBox>
    </group>
  );
});

// ============================================================================
// PHYSICAL SURFACE STACKING: Bought Mart items automatically stand ON TOP of
// Tables, Counters, Sofas, Armchairs, or Toy Boxes when placed/dragged over them!
// ============================================================================

export const FURNITURE_SURFACE_TOPS: Record<
  string,
  { halfW: number; halfD: number; topY: number }
> = {
  "demo-coffee-table": { halfW: 0.76, halfD: 0.46, topY: 0.48 },
  "demo-kitchen-table": { halfW: 0.94, halfD: 0.54, topY: 0.75 },
  "demo-kitchen-counter": { halfW: 1.08, halfD: 0.44, topY: 0.95 },
  "demo-kitchen-stove": { halfW: 0.56, halfD: 0.42, topY: 0.95 },
  "demo-play-table": { halfW: 0.72, halfD: 0.48, topY: 0.55 },
  "demo-bean-bag": { halfW: 0.48, halfD: 0.48, topY: 0.42 },
  "demo-blue-sofa": { halfW: 0.92, halfD: 0.38, topY: 0.53 },
  "demo-sunny-sofa": { halfW: 0.92, halfD: 0.38, topY: 0.53 },
  "demo-cozy-armchair": { halfW: 0.44, halfD: 0.38, topY: 0.53 },
  "demo-toy-box": { halfW: 0.54, halfD: 0.34, topY: 0.64 },
  "demo-cozy-bed": { halfW: 0.82, halfD: 0.92, topY: 0.52 },
  "demo-dressing-vanity": { halfW: 0.58, halfD: 0.3, topY: 0.72 },
  "demo-nightstand": { halfW: 0.32, halfD: 0.28, topY: 0.52 },
};

/**
 * Find a neat, non-overlapping normalized (x, y) position ON TOP of a placed
 * Table or Kitchen Counter in the active room so food items never land on the floor.
 */
export function findFreeTabletopNormSpot(
  roomId: HouseRoomId,
  placed: PlacedItemEntry[],
  preferredTableId?: string,
  ignoreItemId?: string,
): { x: number; y: number; tableId: string; tableName: string } | null {
  const preferredOrder = [
    ...(preferredTableId ? [preferredTableId] : []),
    ...ROOM_PREFERRED_TABLE_IDS[roomId],
    "demo-kitchen-table",
    "demo-kitchen-counter",
    "demo-coffee-table",
    "demo-play-table",
    "demo-kitchen-stove",
    "demo-nightstand",
    "demo-dressing-vanity",
  ];

  const candidateTables: PlacedItemEntry[] = [];
  for (const tid of preferredOrder) {
    const found = placed.find((p) => p.itemId === tid);
    if (found && FURNITURE_SURFACE_TOPS[found.itemId] && !candidateTables.includes(found)) {
      candidateTables.push(found);
    }
  }
  if (candidateTables.length === 0) return null;

  // 6 evenly spaced tabletop slots so bread, eggs, pizza, cookies sit neatly side-by-side
  const slotOffsets: [number, number][] = [
    [0, 0],
    [-0.56, 0],
    [0.56, 0],
    [-0.32, -0.42],
    [0.32, -0.42],
    [0, 0.42],
  ];

  for (const table of candidateTables) {
    const surf = FURNITURE_SURFACE_TOPS[table.itemId];
    if (!surf) continue;
    const [ox, , oz] = normToWorld3D(table.x, table.y, "floor");
    const rot = ((table.rotation ?? 0) % 180) !== 0;
    const hw = rot ? surf.halfD : surf.halfW;
    const hd = rot ? surf.halfW : surf.halfD;

    let bestChoice: { wx: number; wz: number; minDist: number } | null = null;
    for (const [fx, fz] of slotOffsets) {
      const wx = ox + fx * Math.max(0.2, hw - 0.14);
      const wz = oz + fz * Math.max(0.14, hd - 0.12);
      let minDist = Infinity;
      for (const other of placed) {
        if (other.itemId === table.itemId || other.itemId === ignoreItemId) continue;
        const otherDef = getRoomItemById(other.itemId);
        if (!otherDef || otherDef.starterOwned || otherDef.slot === "wall") continue;
        const [ex, , ez] = normToWorld3D(other.x, other.y, "floor");
        const d = Math.hypot(wx - ex, wz - ez);
        if (d < minDist) minDist = d;
      }
      if (!bestChoice || minDist > bestChoice.minDist) {
        bestChoice = { wx, wz, minDist };
      }
      if (minDist > 0.34) break;
    }

    if (bestChoice) {
      const norm = world3DToNorm(bestChoice.wx, surf.topY, bestChoice.wz, "floor");
      const tableDef = getRoomItemById(table.itemId);
      return {
        x: norm.x,
        y: norm.y,
        tableId: table.itemId,
        tableName: tableDef?.name ?? "Table",
      };
    }
  }

  return null;
}

/** Check whether a world (wx, wz) point falls on top of any placed table/counter surface. */
export function isPointOverTableSurface(
  wx: number,
  wz: number,
  placed: PlacedItemEntry[],
): boolean {
  for (const other of placed) {
    const surf = FURNITURE_SURFACE_TOPS[other.itemId];
    if (!surf) continue;
    const [ox, , oz] = normToWorld3D(other.x, other.y, "floor");
    const rot = ((other.rotation ?? 0) % 180) !== 0;
    const hw = (rot ? surf.halfD : surf.halfW) + 0.12;
    const hd = (rot ? surf.halfW : surf.halfD) + 0.12;
    if (Math.abs(wx - ox) <= hw && Math.abs(wz - oz) <= hd) {
      return true;
    }
  }
  return false;
}

function computeGrovySeatHeightAt(
  wx: number,
  wz: number,
  allPlaced: PlacedItemEntry[],
): number {
  for (const other of allPlaced) {
    if (
      other.itemId !== "demo-blue-sofa" &&
      other.itemId !== "demo-sunny-sofa" &&
      other.itemId !== "demo-cozy-armchair" &&
      other.itemId !== "demo-cozy-bed" &&
      other.itemId !== "demo-bean-bag"
    ) {
      continue;
    }
    const surf = FURNITURE_SURFACE_TOPS[other.itemId];
    if (!surf) continue;
    const [ox, , oz] = normToWorld3D(other.x, other.y, "floor");
    if (Math.abs(wx - ox) <= surf.halfW + 0.18 && Math.abs(wz - oz) <= surf.halfD + 0.18) {
      return surf.topY;
    }
  }
  return 0;
}

function computeSupportSurfaceY(
  item: RoomItemDef,
  wx: number,
  wz: number,
  allPlaced: PlacedItemEntry[],
): number {
  if (item.slot === "wall") return 0;
  if (item.slot === "rug" && item.starterOwned) return 0.008;
  // Starter large furniture always stands directly on the floor
  if (item.starterOwned) return 0;

  const pad = isFoodTabletopItem(item.id) ? 0.14 : 0;
  let bestTopY = 0;
  for (const other of allPlaced) {
    if (other.itemId === item.id) continue;
    const surf = FURNITURE_SURFACE_TOPS[other.itemId];
    if (!surf) continue;
    const [ox, , oz] = normToWorld3D(other.x, other.y, "floor");
    const rot = ((other.rotation ?? 0) % 180) !== 0;
    const hw = (rot ? surf.halfD : surf.halfW) + pad;
    const hd = (rot ? surf.halfW : surf.halfD) + pad;
    if (Math.abs(wx - ox) <= hw && Math.abs(wz - oz) <= hd) {
      bestTopY = Math.max(bestTopY, surf.topY);
    }
  }
  return bestTopY;
}

// ============================================================================
// MEMOIZED 3D PLACED ITEM WITH ZERO-LAG 3D PLANE DRAGGING
// ============================================================================

const PlacedItem3DNode = memo(function PlacedItem3DNode({
  entry,
  item,
  allPlaced,
  mode,
  isSelected,
  isPlacingTrayItem,
  onPlaceOnThisSurface,
  onSelectPlaced,
  onRemoveToTray,
  onCommitFreePosition,
}: {
  entry: PlacedItemEntry;
  item: RoomItemDef;
  allPlaced: PlacedItemEntry[];
  mode: PlacementMode;
  isSelected: boolean;
  isPlacingTrayItem: boolean;
  onPlaceOnThisSurface?: (wx: number, wy: number, wz: number) => void;
  onSelectPlaced: (itemId: string | null) => void;
  onRemoveToTray: (itemId: string) => void;
  onCommitFreePosition: (itemId: string, normX: number, normY: number) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const floorPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const wallPlane = useRef(
    new THREE.Plane(new THREE.Vector3(0, 0, 1), -WALL_Z),
  );
  const hitPoint = useRef(new THREE.Vector3());

  const [wx, baseWy, wz] = normToWorld3D(entry.x, entry.y, item.slot);
  const supportY = computeSupportSurfaceY(item, wx, wz, allPlaced);
  const wy = item.slot === "wall" ? baseWy : baseWy + supportY;
  const rotRad = ((entry.rotation ?? 0) * Math.PI) / 180;

  // Keep ref position synced when committed props change
  useEffect(() => {
    if (groupRef.current && !draggingRef.current) {
      groupRef.current.position.set(wx, wy, wz);
    }
  }, [wx, wy, wz]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    // When holding a bought tray item (e.g., food) and tapping a table/counter, place ON TOP of this surface!
    if (isPlacingTrayItem && onPlaceOnThisSurface) {
      onPlaceOnThisSurface(e.point.x, e.point.y, e.point.z);
      return;
    }
    if (mode === "spots") {
      onRemoveToTray(item.id);
      return;
    }
    draggingRef.current = true;
    movedRef.current = false;
    (e.target as HTMLElement & { setPointerCapture?: (id: number) => void })?.setPointerCapture?.(
      e.pointerId,
    );
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!draggingRef.current || !groupRef.current) return;
    e.stopPropagation();

    const targetPlane =
      item.slot === "wall" ? wallPlane.current : floorPlane.current;
    if (e.ray.intersectPlane(targetPlane, hitPoint.current)) {
      movedRef.current = true;
      if (item.slot === "wall") {
        const cx = Math.min(3.6, Math.max(-3.6, hitPoint.current.x));
        const cy = Math.min(2.68, Math.max(1.4, hitPoint.current.y));
        groupRef.current.position.set(cx, cy, WALL_Z);
      } else {
        const cx = Math.min(3.75, Math.max(-3.75, hitPoint.current.x));
        const cz = Math.min(2.2, Math.max(-2.25, hitPoint.current.z));
        const liveSupport = computeSupportSurfaceY(item, cx, cz, allPlaced);
        groupRef.current.position.set(
          cx,
          (item.slot === "rug" && item.starterOwned ? 0.008 : 0.03) + liveSupport,
          cz,
        );
      }
    }
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!draggingRef.current) return;
    e.stopPropagation();
    draggingRef.current = false;

    if (!movedRef.current || !groupRef.current) {
      onSelectPlaced(item.id);
      return;
    }

    const pos = groupRef.current.position;
    const snapped = world3DToNorm(pos.x, pos.y, pos.z, item.slot);
    const [finalX, finalBaseY, finalZ] = normToWorld3D(
      snapped.x,
      snapped.y,
      item.slot,
    );
    const finalSupport = computeSupportSurfaceY(item, finalX, finalZ, allPlaced);
    groupRef.current.position.set(
      finalX,
      item.slot === "wall" ? finalBaseY : finalBaseY + finalSupport,
      finalZ,
    );
    onSelectPlaced(item.id);
    onCommitFreePosition(item.id, snapped.x, snapped.y);
  };

  return (
    <group
      ref={groupRef}
      position={[wx, wy, wz]}
      rotation={[0, item.slot === "wall" ? 0 : rotRad, 0]}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Glowing Selection Halo Ring on Floor / Wall */}
      {isSelected && (
        <mesh
          position={[0, item.slot === "wall" ? 0 : 0.025, item.slot === "wall" ? 0.02 : 0]}
          rotation={[item.slot === "wall" ? 0 : -Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.58, 0.72, 32]} />
          <meshBasicMaterial color="#10b981" side={THREE.DoubleSide} />
        </mesh>
      )}

      <RoomFurniture3D item={item} />
    </group>
  );
});

// ============================================================================
// MAIN 3D HOUSE CANVAS
// ============================================================================

export default function HouseWorld3D({
  roomId,
  cameraPreset,
  mode,
  placed,
  selectedTrayItem,
  selectedPlacedId,
  occupiedSpotIds,
  grovyMood,
  grovySpeech,
  isNight,
  placingGrovy,
  grovyTarget,
  onPlaceGrovyAt,
  onSelectSpot,
  onPlaceFreeAt3D,
  onSelectPlaced,
  onRemoveToTray,
  onCommitFreePosition,
  onTapGrovy,
}: HouseWorld3DProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [0, 4.55, 7.65], fov: 46, near: 0.1, far: 80 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: isNight ? 0.82 : 1.12,
      }}
      onPointerMissed={() => onSelectPlaced(null)}
    >
      <color attach="background" args={[isNight ? "#0f172a" : "#bae6fd"]} />

      {/* Warm Cozy Home Lighting (Daytime Sunlight vs Cozy Night Lamp Mode) */}
      <hemisphereLight
        args={[
          isNight ? "#312e81" : "#fffdf4",
          isNight ? "#1e293b" : "#cbd5e1",
          isNight ? 0.55 : 0.95,
        ]}
      />
      <ambientLight intensity={isNight ? 0.38 : 0.62} />
      <directionalLight
        position={[6, 11, 7]}
        intensity={isNight ? 0.55 : 1.55}
        color={isNight ? "#93c5fd" : "#fffbeb"}
        castShadow
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
        shadow-bias={-0.0002}
      />
      {isNight && (
        <pointLight position={[0, 2.8, 0]} color="#fde68a" intensity={1.1} distance={10} />
      )}

      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.42}
        scale={14}
        blur={2.1}
        far={6}
      />

      <HouseCameraRig preset={cameraPreset} />
      <HouseArchitecture roomId={roomId} isNight={isNight} />

      {/* Interactive 3D Floor Click Target when placing ANY selected Floor/Rug tray item in Free Mode */}
      {mode === "free" &&
        selectedTrayItem &&
        selectedTrayItem.slot !== "wall" && (
          <mesh
            position={[0, 0.02, -0.05]}
            rotation={[-Math.PI / 2, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              const norm = world3DToNorm(
                e.point.x,
                e.point.y,
                e.point.z,
                "floor",
              );
              onPlaceFreeAt3D(norm.x, norm.y, selectedTrayItem.slot);
            }}
          >
            <planeGeometry args={[7.8, 4.7]} />
            <meshBasicMaterial
              color="#10b981"
              transparent
              opacity={0.18}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

      {/* Interactive 3D Back Wall Click Target when placing a selected Wall tray item in Free Mode */}
      {mode === "free" &&
        selectedTrayItem &&
        selectedTrayItem.slot === "wall" && (
          <mesh
            position={[0, 2.05, WALL_Z + 0.02]}
            onClick={(e) => {
              e.stopPropagation();
              const norm = world3DToNorm(
                e.point.x,
                e.point.y,
                e.point.z,
                "wall",
              );
              onPlaceFreeAt3D(norm.x, norm.y, "wall");
            }}
          >
            <planeGeometry args={[7.4, 1.35]} />
            <meshBasicMaterial color="#10b981" transparent opacity={0.22} />
          </mesh>
        )}

      {/* Under-5 ('1-3') Fixed 3D Glowing Placement Pads (3 Wall, 3 Floor, 2 Rug) */}
      {mode === "spots" &&
        LIVING_ROOM_SPOTS.map((spot) => {
          if (occupiedSpotIds.has(spot.id)) return null;
          const isMatch = selectedTrayItem?.slot === spot.slot;
          const isWrong =
            selectedTrayItem !== null && selectedTrayItem.slot !== spot.slot;
          const [sx, sy, sz] = normToWorld3D(spot.x, spot.y, spot.slot);

          if (spot.slot === "wall") {
            return (
              <mesh
                key={spot.id}
                position={[sx, sy, WALL_Z + 0.03]}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isWrong) onSelectSpot(spot);
                }}
              >
                <planeGeometry args={[1.1, 0.78]} />
                <meshBasicMaterial
                  color={isMatch ? "#10b981" : "#f59e0b"}
                  transparent
                  opacity={isWrong ? 0.1 : isMatch ? 0.5 : 0.25}
                />
              </mesh>
            );
          }

          return (
            <mesh
              key={spot.id}
              position={[sx, 0.025, sz]}
              rotation={[-Math.PI / 2, 0, 0]}
              onClick={(e) => {
                e.stopPropagation();
                if (!isWrong) onSelectSpot(spot);
              }}
            >
              <circleGeometry args={[spot.slot === "rug" ? 0.85 : 0.62, 28]} />
              <meshBasicMaterial
                color={isMatch ? "#10b981" : "#f59e0b"}
                transparent
                opacity={isWrong ? 0.1 : isMatch ? 0.55 : 0.28}
              />
            </mesh>
          );
        })}

      {/* Interactive Floor / Sofa / Bed Target when placing Grovy anywhere in the room! */}
      {placingGrovy && (
        <mesh
          position={[0, 0.03, -0.05]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            const gx = Math.min(3.6, Math.max(-3.6, e.point.x));
            const gz = Math.min(2.1, Math.max(-2.1, e.point.z));
            const seatY = computeGrovySeatHeightAt(gx, gz, placed);
            onPlaceGrovyAt([gx, seatY, gz]);
          }}
        >
          <planeGeometry args={[7.8, 4.7]} />
          <meshBasicMaterial
            color="#f59e0b"
            transparent
            opacity={0.22}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Glowing Golden-Green Tabletop Targets on Tables & Kitchen Counters when placing food/bought items */}
      {selectedTrayItem &&
        !selectedTrayItem.starterOwned &&
        selectedTrayItem.slot !== "wall" &&
        placed.map((entry) => {
          const surf = FURNITURE_SURFACE_TOPS[entry.itemId];
          if (!surf) return null;
          const [ox, , oz] = normToWorld3D(entry.x, entry.y, "floor");
          const rot = ((entry.rotation ?? 0) % 180) !== 0;
          const w = (rot ? surf.halfD : surf.halfW) * 1.9;
          const d = (rot ? surf.halfW : surf.halfD) * 1.9;
          return (
            <mesh
              key={`table-pad-${entry.itemId}`}
              position={[ox, surf.topY + 0.02, oz]}
              rotation={[-Math.PI / 2, 0, 0]}
              onClick={(e) => {
                e.stopPropagation();
                const clampedX = Math.min(
                  ox + (w / 2 - 0.12),
                  Math.max(ox - (w / 2 - 0.12), e.point.x),
                );
                const clampedZ = Math.min(
                  oz + (d / 2 - 0.12),
                  Math.max(oz - (d / 2 - 0.12), e.point.z),
                );
                const norm = world3DToNorm(clampedX, surf.topY, clampedZ, "floor");
                onPlaceFreeAt3D(norm.x, norm.y, selectedTrayItem.slot);
              }}
            >
              <planeGeometry args={[w, d]} />
              <meshBasicMaterial
                color="#f59e0b"
                transparent
                opacity={isFoodTabletopItem(selectedTrayItem.id) ? 0.45 : 0.28}
                side={THREE.DoubleSide}
              />
            </mesh>
          );
        })}

      {/* Placed 3D Furniture & Coin Mart Toys */}
      {placed.map((entry) => {
        const def = getRoomItemById(entry.itemId);
        if (!def) return null;
        const canPlaceOnTop =
          Boolean(selectedTrayItem && !selectedTrayItem.starterOwned && selectedTrayItem.slot !== "wall") &&
          Boolean(FURNITURE_SURFACE_TOPS[entry.itemId]);
        const surf = FURNITURE_SURFACE_TOPS[entry.itemId];
        return (
          <group
            key={entry.itemId}
            onClick={
              placingGrovy
                ? (e) => {
                    e.stopPropagation();
                    const [ox, , oz] = normToWorld3D(entry.x, entry.y, def.slot);
                    const seatY = computeGrovySeatHeightAt(ox, oz, placed);
                    onPlaceGrovyAt([ox, seatY, oz]);
                  }
                : undefined
            }
          >
            <PlacedItem3DNode
              entry={entry}
              item={def}
              allPlaced={placed}
              mode={mode}
              isSelected={selectedPlacedId === entry.itemId}
              isPlacingTrayItem={canPlaceOnTop}
              onPlaceOnThisSurface={
                canPlaceOnTop && surf && selectedTrayItem
                  ? (px, _py, pz) => {
                      const [ox, , oz] = normToWorld3D(entry.x, entry.y, "floor");
                      const rot = ((entry.rotation ?? 0) % 180) !== 0;
                      const hw = Math.max(0.16, (rot ? surf.halfD : surf.halfW) - 0.12);
                      const hd = Math.max(0.14, (rot ? surf.halfW : surf.halfD) - 0.12);
                      const clampedX = Math.min(ox + hw, Math.max(ox - hw, px));
                      const clampedZ = Math.min(oz + hd, Math.max(oz - hd, pz));
                      const norm = world3DToNorm(clampedX, surf.topY, clampedZ, "floor");
                      onPlaceFreeAt3D(norm.x, norm.y, selectedTrayItem.slot);
                    }
                  : undefined
              }
              onSelectPlaced={onSelectPlaced}
              onRemoveToTray={onRemoveToTray}
              onCommitFreePosition={onCommitFreePosition}
            />
          </group>
        );
      })}

      {/* 3D Walking, Dodging & Sofa-Jumping Baby Lion Cub Grovy! */}
      <GrovyLion3D
        mood={grovyMood}
        speechText={grovySpeech}
        isNight={isNight}
        placed={placed}
        customTarget={grovyTarget}
        onTapGrovy={onTapGrovy}
      />
    </Canvas>
  );
}

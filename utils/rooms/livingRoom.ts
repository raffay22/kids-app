export type RoomSlotType = "wall" | "floor" | "rug";

export interface RoomSpot {
  id: string;
  slot: RoomSlotType;
  /** Horizontal center fraction (0..1) of the 16:9 room */
  x: number;
  /** Vertical anchor fraction (0..1) of the 16:9 room */
  y: number;
  /** Width fraction (0..1) of the 16:9 room */
  width: number;
  label: string;
}

export interface RoomBackgroundTheme {
  wallTop: string;
  wallBottom: string;
  baseboard: string;
  floorTop: string;
  floorBottom: string;
  rugZoneTint: string;
}

/**
 * Cozy pastel 2D Living Room scene (16:9).
 * Layers from back to front: wall -> floor -> rug -> items.
 */
export const LIVING_ROOM_BACKGROUND: RoomBackgroundTheme = {
  wallTop: "#FFF7ED", // warm cream-peach
  wallBottom: "#FDE68A", // soft buttercream
  baseboard: "#FDBA74",
  floorTop: "#F5D0A9", // warm honey wood
  floorBottom: "#E6B380",
  rugZoneTint: "rgba(255, 255, 255, 0.35)",
};

/**
 * Wall occupies y: 0.00 .. 0.48 of the 16:9 room.
 * Floor (and rug) occupies y: 0.48 .. 1.00 of the 16:9 room.
 */
export const WALL_HORIZON_Y = 0.48;

export const ALLOWED_FREE_BOUNDS: Record<
  RoomSlotType,
  { minX: number; maxX: number; minY: number; maxY: number }
> = {
  wall: { minX: 0.1, maxX: 0.9, minY: 0.12, maxY: 0.41 },
  rug: { minX: 0.16, maxX: 0.84, minY: 0.62, maxY: 0.88 },
  floor: { minX: 0.12, maxX: 0.88, minY: 0.52, maxY: 0.88 },
};

/**
 * 8 fixed spots for R1 / Under-5 ('1-3') mode:
 * - 3 on the wall
 * - 3 on the floor
 * - 2 on the rug area
 */
export const LIVING_ROOM_SPOTS: RoomSpot[] = [
  // 3 Wall spots
  {
    id: "wall-left",
    slot: "wall",
    x: 0.22,
    y: 0.25,
    width: 0.15,
    label: "Wall Spot 1",
  },
  {
    id: "wall-center",
    slot: "wall",
    x: 0.5,
    y: 0.22,
    width: 0.18,
    label: "Wall Spot 2",
  },
  {
    id: "wall-right",
    slot: "wall",
    x: 0.78,
    y: 0.25,
    width: 0.15,
    label: "Wall Spot 3",
  },

  // 3 Floor spots
  {
    id: "floor-left",
    slot: "floor",
    x: 0.2,
    y: 0.6,
    width: 0.2,
    label: "Floor Spot 1",
  },
  {
    id: "floor-center",
    slot: "floor",
    x: 0.52,
    y: 0.58,
    width: 0.24,
    label: "Floor Spot 2",
  },
  {
    id: "floor-right",
    slot: "floor",
    x: 0.82,
    y: 0.62,
    width: 0.18,
    label: "Floor Spot 3",
  },

  // 2 Rug spots
  {
    id: "rug-left",
    slot: "rug",
    x: 0.37,
    y: 0.8,
    width: 0.26,
    label: "Rug Spot 1",
  },
  {
    id: "rug-right",
    slot: "rug",
    x: 0.67,
    y: 0.8,
    width: 0.26,
    label: "Rug Spot 2",
  },
];

export const LIVING_ROOM_SPOT_MAP: Record<string, RoomSpot> = Object.fromEntries(
  LIVING_ROOM_SPOTS.map((s) => [s.id, s]),
);

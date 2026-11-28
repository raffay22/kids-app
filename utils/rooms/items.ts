import type { RoomSlotType } from "@/utils/rooms/livingRoom";

export type RoomItemSize = "small" | "medium" | "large";

export interface RoomItemDef {
  id: string;
  name: string;
  slot: RoomSlotType;
  size: RoomItemSize;
  /** Small: 1-3 coins, Medium: 4-7 coins, Large: 8-10 coins (0 for starter demo items) */
  price: number;
  /** Empty string for placeholder mode (R1-R3); ready to swap real next/image URLs in R5 */
  image: string;
  /** Warm pastel placeholder box fill */
  color: string;
  /** Border / accent color */
  accent: string;
  /** Visual icon cue on placeholder box for pre-readers */
  emoji: string;
  /** True for the 12 R1 starter items that every child owns immediately */
  starterOwned?: boolean;
  /** True if this item is also stocked on the 3D shelves in /games/coin-shop */
  availableInMart?: boolean;
}

/** Width fraction of the 16:9 room for free-placement rendering */
export const SIZE_WIDTH_FRACTION: Record<RoomItemSize, number> = {
  small: 0.12,
  medium: 0.17,
  large: 0.23,
};

/** Aspect ratio (width / height) of placeholder item cards by slot & size */
export function getItemHeightPx(slot: RoomSlotType, size: RoomItemSize): number {
  if (slot === "rug") {
    return size === "large" ? 54 : size === "medium" ? 46 : 40;
  }
  if (slot === "wall") {
    return size === "large" ? 76 : size === "medium" ? 66 : 56;
  }
  return size === "large" ? 86 : size === "medium" ? 72 : 58;
}

/**
 * Complete Room Items Catalog:
 * 1) First 12 items = R1 starter demo items (2 sofas, armchair, bookshelf, 3 rugs,
 *    lamp, plant, toy box, wall clock, picture frames) — owned by default.
 * 2) Next 20 items = Purchasable items (small 1-3, medium 4-7, large 8-10 coins)
 *    whose exact IDs match real items stocked in /games/coin-shop so kids can buy
 *    them either in the 3D Coin Toy Mega Mart OR in the /home Shop!
 */
export const ROOM_ITEMS: RoomItemDef[] = [
  // ================= 12 STARTER DEMO ITEMS (R1) =================
  {
    id: "demo-blue-sofa",
    name: "Blue Sofa",
    slot: "floor",
    size: "large",
    price: 0,
    image: "",
    color: "#DBEAFE",
    accent: "#3B82F6",
    emoji: "🛋️",
    starterOwned: true,
  },
  {
    id: "demo-sunny-sofa",
    name: "Sunny Sofa",
    slot: "floor",
    size: "large",
    price: 0,
    image: "",
    color: "#FEF3C7",
    accent: "#F59E0B",
    emoji: "🛋️",
    starterOwned: true,
  },
  {
    id: "demo-cozy-armchair",
    name: "Cozy Armchair",
    slot: "floor",
    size: "medium",
    price: 0,
    image: "",
    color: "#FCE7F3",
    accent: "#EC4899",
    emoji: "🪑",
    starterOwned: true,
  },
  {
    id: "demo-bookshelf",
    name: "Bookshelf",
    slot: "floor",
    size: "large",
    price: 0,
    image: "",
    color: "#FFEDD5",
    accent: "#EA580C",
    emoji: "📚",
    starterOwned: true,
  },
  {
    id: "demo-rainbow-rug",
    name: "Rainbow Rug",
    slot: "rug",
    size: "large",
    price: 0,
    image: "",
    color: "#FCE7F3",
    accent: "#F43F5E",
    emoji: "🌈",
    starterOwned: true,
  },
  {
    id: "demo-cloud-rug",
    name: "Cloud Rug",
    slot: "rug",
    size: "medium",
    price: 0,
    image: "",
    color: "#E0F2FE",
    accent: "#0EA5E9",
    emoji: "☁️",
    starterOwned: true,
  },
  {
    id: "demo-star-rug",
    name: "Star Rug",
    slot: "rug",
    size: "medium",
    price: 0,
    image: "",
    color: "#FEF9C3",
    accent: "#EAB308",
    emoji: "⭐",
    starterOwned: true,
  },
  {
    id: "demo-warm-lamp",
    name: "Warm Lamp",
    slot: "floor",
    size: "small",
    price: 0,
    image: "",
    color: "#FEF3C7",
    accent: "#D97706",
    emoji: "💡",
    starterOwned: true,
  },
  {
    id: "demo-leafy-plant",
    name: "Leafy Plant",
    slot: "floor",
    size: "small",
    price: 0,
    image: "",
    color: "#DCFCE7",
    accent: "#16A34A",
    emoji: "🪴",
    starterOwned: true,
  },
  {
    id: "demo-toy-box",
    name: "Toy Box",
    slot: "floor",
    size: "medium",
    price: 0,
    image: "",
    color: "#EDE9FE",
    accent: "#7C3AED",
    emoji: "🧸",
    starterOwned: true,
  },
  {
    id: "demo-wall-clock",
    name: "Wall Clock",
    slot: "wall",
    size: "small",
    price: 0,
    image: "",
    color: "#E0E7FF",
    accent: "#4F46E5",
    emoji: "🕒",
    starterOwned: true,
  },
  {
    id: "demo-picture-frames",
    name: "Picture Frames",
    slot: "wall",
    size: "medium",
    price: 0,
    image: "",
    color: "#FFE4E6",
    accent: "#E11D48",
    emoji: "🖼️",
    starterOwned: true,
  },
  {
    id: "demo-coffee-table",
    name: "Coffee Table",
    slot: "floor",
    size: "medium",
    price: 0,
    image: "",
    color: "#FEF3C7",
    accent: "#B45309",
    emoji: "🪵",
    starterOwned: true,
  },
  {
    id: "demo-kitchen-table",
    name: "Dining Table",
    slot: "floor",
    size: "large",
    price: 0,
    image: "",
    color: "#FFEDD5",
    accent: "#C2410C",
    emoji: "🍽️",
    starterOwned: true,
  },
  {
    id: "demo-kitchen-counter",
    name: "Kitchen Counter",
    slot: "floor",
    size: "large",
    price: 0,
    image: "",
    color: "#DCFCE7",
    accent: "#0D9488",
    emoji: "🍳",
    starterOwned: true,
  },
  {
    id: "demo-play-tent",
    name: "Cozy Play Tent",
    slot: "floor",
    size: "large",
    price: 0,
    image: "",
    color: "#F3E8FF",
    accent: "#9333EA",
    emoji: "⛺",
    starterOwned: true,
  },

  // ================= 20 PURCHASABLE SHOP & MART ITEMS (R3) =================
  // --- SMALL ITEMS (1–3 coins) ---
  {
    id: "toy-crayons",
    name: "Crayon Box",
    slot: "rug",
    size: "small",
    price: 1,
    image: "",
    color: "#FEE2E2",
    accent: "#EF4444",
    emoji: "🖍️",
    availableInMart: true,
  },
  {
    id: "toy-ball",
    name: "Soccer Ball",
    slot: "rug",
    size: "small",
    price: 1,
    image: "",
    color: "#F1F5F9",
    accent: "#334155",
    emoji: "⚽",
    availableInMart: true,
  },
  {
    id: "toy-kite",
    name: "Rainbow Kite",
    slot: "wall",
    size: "small",
    price: 1,
    image: "",
    color: "#E0F2FE",
    accent: "#0284C7",
    emoji: "🪁",
    availableInMart: true,
  },
  {
    id: "toy-bunny",
    name: "Fluffy Bunny",
    slot: "rug",
    size: "small",
    price: 2,
    image: "",
    color: "#FFE4E6",
    accent: "#FB7185",
    emoji: "🐰",
    availableInMart: true,
  },
  {
    id: "toy-book",
    name: "Story Book",
    slot: "rug",
    size: "small",
    price: 2,
    image: "",
    color: "#DBEAFE",
    accent: "#2563EB",
    emoji: "📖",
    availableInMart: true,
  },
  {
    id: "toy-blocks",
    name: "ABC Blocks",
    slot: "rug",
    size: "small",
    price: 2,
    image: "",
    color: "#FEF3C7",
    accent: "#F59E0B",
    emoji: "🧱",
    availableInMart: true,
  },
  {
    id: "toy-cupcake-stand",
    name: "Cupcake Tower",
    slot: "floor",
    size: "small",
    price: 2,
    image: "",
    color: "#FCE7F3",
    accent: "#DB2777",
    emoji: "🧁",
    availableInMart: true,
  },
  {
    id: "toy-teddy",
    name: "Teddy Bear",
    slot: "rug",
    size: "small",
    price: 3,
    image: "",
    color: "#FFEDD5",
    accent: "#C2410C",
    emoji: "🧸",
    availableInMart: true,
  },
  {
    id: "toy-car",
    name: "Race Car",
    slot: "rug",
    size: "small",
    price: 2,
    image: "",
    color: "#FEE2E2",
    accent: "#DC2626",
    emoji: "🏎️",
    availableInMart: true,
  },

  // --- MEDIUM ITEMS (4–7 coins) ---
  {
    id: "toy-doll",
    name: "Princess Doll",
    slot: "floor",
    size: "medium",
    price: 4,
    image: "",
    color: "#FCE7F3",
    accent: "#DB2777",
    emoji: "🪆",
    availableInMart: true,
  },
  {
    id: "toy-unicorn",
    name: "Magic Unicorn",
    slot: "floor",
    size: "medium",
    price: 4,
    image: "",
    color: "#F3E8FF",
    accent: "#A855F7",
    emoji: "🦄",
    availableInMart: true,
  },
  {
    id: "toy-teapot",
    name: "Tea Party Set",
    slot: "floor",
    size: "medium",
    price: 4,
    image: "",
    color: "#FCE7F3",
    accent: "#EC4899",
    emoji: "🫖",
    availableInMart: true,
  },
  {
    id: "toy-robot",
    name: "Buddy Robot",
    slot: "floor",
    size: "medium",
    price: 4,
    image: "",
    color: "#E0F2FE",
    accent: "#0284C7",
    emoji: "🤖",
    availableInMart: true,
  },
  {
    id: "toy-globe",
    name: "World Globe",
    slot: "floor",
    size: "medium",
    price: 5,
    image: "",
    color: "#DCFCE7",
    accent: "#059669",
    emoji: "🌍",
    availableInMart: true,
  },
  {
    id: "toy-guitar",
    name: "Star Guitar",
    slot: "wall",
    size: "medium",
    price: 5,
    image: "",
    color: "#FEF3C7",
    accent: "#D97706",
    emoji: "🎸",
    availableInMart: true,
  },
  {
    id: "toy-easel",
    name: "Art Easel",
    slot: "floor",
    size: "medium",
    price: 6,
    image: "",
    color: "#F3E8FF",
    accent: "#9333EA",
    emoji: "🎨",
    availableInMart: true,
  },
  {
    id: "toy-rocket",
    name: "Space Rocket",
    slot: "floor",
    size: "medium",
    price: 6,
    image: "",
    color: "#FFEDD5",
    accent: "#EA580C",
    emoji: "🚀",
    availableInMart: true,
  },
  {
    id: "toy-crown",
    name: "Golden Wall Crest",
    slot: "wall",
    size: "medium",
    price: 7,
    image: "",
    color: "#FEF9C3",
    accent: "#CA8A04",
    emoji: "👑",
    availableInMart: true,
  },

  // --- LARGE ITEMS (8–10 coins) ---
  {
    id: "toy-piano",
    name: "Mini Grand Piano",
    slot: "floor",
    size: "large",
    price: 8,
    image: "",
    color: "#FCE7F3",
    accent: "#DB2777",
    emoji: "🎹",
    availableInMart: true,
  },
  {
    id: "toy-icecream-cart",
    name: "Ice Cream Cart",
    slot: "floor",
    size: "large",
    price: 8,
    image: "",
    color: "#E0F2FE",
    accent: "#0284C7",
    emoji: "🍦",
    availableInMart: true,
  },
  {
    id: "toy-castle",
    name: "Royal Play Castle",
    slot: "floor",
    size: "large",
    price: 9,
    image: "",
    color: "#EDE9FE",
    accent: "#7C3AED",
    emoji: "🏰",
    availableInMart: true,
  },
  {
    id: "toy-carousel",
    name: "Royal Carousel",
    slot: "floor",
    size: "large",
    price: 10,
    image: "",
    color: "#FEF3C7",
    accent: "#B45309",
    emoji: "🎠",
    availableInMart: true,
  },
];

export const ROOM_ITEM_MAP: Record<string, RoomItemDef> = Object.fromEntries(
  ROOM_ITEMS.map((item) => [item.id, item]),
);

export const STARTER_DEMO_ITEM_IDS: string[] = ROOM_ITEMS.filter(
  (item) => item.starterOwned,
).map((item) => item.id);

export const PURCHASABLE_ROOM_ITEMS: RoomItemDef[] = ROOM_ITEMS.filter(
  (item) => !item.starterOwned && item.price > 0,
);

/**
 * Resolves any RoomItemDef by ID, including a dynamic cozy fallback for any
 * extra 3D toy bought in /games/coin-shop so 100% of Coin Mart purchases appear in My Home!
 */
export function getRoomItemById(id: string): RoomItemDef | null {
  if (ROOM_ITEM_MAP[id]) return ROOM_ITEM_MAP[id];
  if (!id.startsWith("toy-")) return null;
  const cleanLabel = id
    .replace(/^toy-/, "")
    .replace(/-r\d+-s\d+$/, "")
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return {
    id,
    name: cleanLabel || "Mart Toy",
    slot: "floor",
    size: "small",
    price: 3,
    image: "",
    color: "#FEF3C7",
    accent: "#F59E0B",
    emoji: "🎁",
    availableInMart: true,
  };
}


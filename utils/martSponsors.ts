/**
 * Plug-and-Play Brand Sponsorship & Canteen Menu Registry.
 *
 * Future Sponsorship Ready:
 * When partnering with real kid-friendly FMCG brands (e.g., Dairy Milk chocolate,
 * Olper's milk, Candyland sweets, LU biscuits, etc.), simply add or update an entry
 * below with their `brandName`, `primaryColor`, `accentColor`, and optional `logoImageUrl`!
 * Both the 3D Supermarket Shelves AND the 3D Canteen Counter automatically render it.
 */

export type SponsorPackageStyle =
  | "milk-carton"
  | "chocolate-bar"
  | "biscuit-pack"
  | "candy-jar"
  | "pizza-box"
  | "burger-meal"
  | "juice-box"
  | "cereal-box";

export interface SponsorProductConfig {
  id: string;
  brandName: string;
  productName: string;
  emoji: string;
  packageStyle: SponsorPackageStyle;
  primaryColor: string;
  accentColor: string;
  priceCoins: number;
  /** Optional future sponsor logo PNG/WebP URL (renders on menu & billboard when set) */
  logoImageUrl?: string;
  isSponsored?: boolean;
  /** Available to order hot/fresh from the 3D Canteen Server */
  availableInCanteen?: boolean;
}

export const FEATURED_MART_AND_CANTEEN_PRODUCTS: SponsorProductConfig[] = [
  {
    id: "toy-milk-pack",
    brandName: "Growva Dairy",
    productName: "Full Cream Milk Pack",
    emoji: "🥛",
    packageStyle: "milk-carton",
    primaryColor: "#dc2626", // Ready for red dairy carton branding (e.g. Olper's style)
    accentColor: "#fef08a",
    priceCoins: 1,
    availableInCanteen: true,
  },
  {
    id: "toy-choco-bar",
    brandName: "Royal Cocoa",
    productName: "Velvet Milk Chocolate Bar",
    emoji: "🍫",
    packageStyle: "chocolate-bar",
    primaryColor: "#4c1d95", // Classic royal purple chocolate bar wrapper (Dairy Milk style)
    accentColor: "#facc15",
    priceCoins: 2,
    availableInCanteen: true,
  },
  {
    id: "toy-biscuit-pack",
    brandName: "Golden Bake",
    productName: "Cream & Butter Biscuits",
    emoji: "🍪",
    packageStyle: "biscuit-pack",
    primaryColor: "#eab308", // Crisp red/gold biscuit roll pack (LU style)
    accentColor: "#dc2626",
    priceCoins: 1,
    availableInCanteen: true,
  },
  {
    id: "toy-candy-pouch",
    brandName: "Sweet Land",
    productName: "Rainbow Jelly & Candy Jar",
    emoji: "🍬",
    packageStyle: "candy-jar",
    primaryColor: "#ec4899", // Bright candy pink & turquoise (Candyland style)
    accentColor: "#38bdf8",
    priceCoins: 2,
    availableInCanteen: true,
  },
  {
    id: "toy-pizza-box",
    brandName: "Canteen Hot Oven",
    productName: "Cheesy Kid's Pizza",
    emoji: "🍕",
    packageStyle: "pizza-box",
    primaryColor: "#ea580c",
    accentColor: "#fde047",
    priceCoins: 3,
    availableInCanteen: true,
  },
  {
    id: "toy-burger-meal",
    brandName: "Canteen Grill",
    productName: "Mini Burger & Fries Tray",
    emoji: "🍔",
    packageStyle: "burger-meal",
    primaryColor: "#f59e0b",
    accentColor: "#ef4444",
    priceCoins: 3,
    availableInCanteen: true,
  },
  {
    id: "toy-mango-juice",
    brandName: "Sunny Sip",
    productName: "Fresh Mango Juice Box",
    emoji: "🧃",
    packageStyle: "juice-box",
    primaryColor: "#f97316",
    accentColor: "#22c55e",
    priceCoins: 1,
    availableInCanteen: true,
  },
  {
    id: "toy-cereal-box",
    brandName: "Morning Crunch",
    productName: "Honey Stars Cereal",
    emoji: "🥣",
    packageStyle: "cereal-box",
    primaryColor: "#0284c7",
    accentColor: "#facc15",
    priceCoins: 2,
    availableInCanteen: false,
  },
];

export const CANTEEN_MENU_ITEMS: SponsorProductConfig[] =
  FEATURED_MART_AND_CANTEEN_PRODUCTS.filter((p) => p.availableInCanteen);

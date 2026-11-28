import type { Metadata } from "next";
import StickerBook from "@/components/stickers/StickerBook";

export const metadata: Metadata = {
  title: "Sticker Book",
  description: "Collect all 30 playful stickers in Book 1 as you learn and play!",
};

export default function StickersPage() {
  return <StickerBook />;
}

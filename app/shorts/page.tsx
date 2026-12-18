import type { Metadata } from "next";
import ShortsGrid from "@/components/shorts/ShortsGrid";

export const metadata: Metadata = {
  title: "Learning Shorts",
  description: "Child-safe educational YouTube Shorts curated for ages 1–6.",
};

export default function LearningShortsPage() {
  return <ShortsGrid />;
}

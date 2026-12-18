import type { Metadata } from "next";
import IslamicStoriesLibrary from "@/components/islamic-stories/IslamicStoriesLibrary";
import {
  normalizeIslamicCategory,
  normalizeIslamicLanguage,
} from "@/lib/islamic-stories/types";

export const metadata: Metadata = {
  title: "Islamic Stories Videos | Growva Junior",
  description:
    "Watch and listen to narrated Islamic stories in English and Urdu.",
};

type PageProps = {
  searchParams: Promise<{ lang?: string; category?: string }>;
};

export default async function IslamicStoriesVideosPage({
  searchParams,
}: PageProps) {
  const sp = await searchParams;
  const lang = normalizeIslamicLanguage(sp?.lang);
  const category = normalizeIslamicCategory(sp?.category);

  return (
    <IslamicStoriesLibrary
      mode="video"
      initialLanguage={lang}
      initialCategory={category}
    />
  );
}

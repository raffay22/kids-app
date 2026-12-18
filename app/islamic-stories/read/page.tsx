import type { Metadata } from "next";
import IslamicStoriesLibrary from "@/components/islamic-stories/IslamicStoriesLibrary";
import {
  normalizeIslamicCategory,
  normalizeIslamicLanguage,
} from "@/lib/islamic-stories/types";

export const metadata: Metadata = {
  title: "Read Islamic Stories | Growva Junior",
  description:
    "Read child-friendly Quranic and Seerah & Sahaba notebook stories in English and Urdu.",
};

type PageProps = {
  searchParams: Promise<{ lang?: string; category?: string }>;
};

export default async function IslamicStoriesReadPage({
  searchParams,
}: PageProps) {
  const sp = await searchParams;
  const lang = normalizeIslamicLanguage(sp?.lang);
  const category = normalizeIslamicCategory(sp?.category);

  return (
    <IslamicStoriesLibrary
      mode="read"
      initialLanguage={lang}
      initialCategory={category}
    />
  );
}

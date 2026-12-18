import type { Metadata } from "next";
import IslamicStoriesHub from "@/components/islamic-stories/IslamicStoriesHub";
import { normalizeIslamicLanguage } from "@/lib/islamic-stories/types";

export const metadata: Metadata = {
  title: "Islamic Stories | Growva Junior",
  description:
    "Explore illustrated Quranic and Seerah & Sahaba stories for children in English and Urdu.",
};

type PageProps = {
  searchParams: Promise<{ lang?: string }>;
};

export default async function IslamicStoriesPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const lang = normalizeIslamicLanguage(sp?.lang);
  return <IslamicStoriesHub initialLanguage={lang} />;
}

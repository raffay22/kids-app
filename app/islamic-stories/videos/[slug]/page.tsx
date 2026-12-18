import type { Metadata } from "next";
import Link from "next/link";
import IslamicStoriesShell from "@/components/islamic-stories/IslamicStoriesShell";
import IslamicStoryVideoPlayer from "@/components/islamic-stories/IslamicStoryVideoPlayer";
import { getPublishedIslamicStoryBySlug } from "@/lib/islamic-stories/service";
import { normalizeIslamicLanguage } from "@/lib/islamic-stories/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Watch Islamic Story Video | Growva Junior",
};

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
};

export default async function IslamicStoryDetailVideoPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const lang = normalizeIslamicLanguage(sp?.lang);

  const { story, setupPending } = await getPublishedIslamicStoryBySlug(
    slug,
    lang,
  );

  if (!story) {
    const isUrdu = lang === "ur";
    return (
      <IslamicStoriesShell activeTab="videos" language={lang}>
        <div
          dir={isUrdu ? "rtl" : "ltr"}
          className="rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm"
        >
          <h1 className="text-2xl font-black text-emerald-950">
            {isUrdu ? "ویڈیو کہانی دستیاب نہیں" : "Story Video Not Available"}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {setupPending
              ? isUrdu
                ? "اسلامی کہانیوں کا ڈیٹا بیس سیٹ اپ ابھی باقی ہے۔"
                : "The Islamic Stories database migration has not been applied yet."
              : isUrdu
                ? "یہ ویڈیو کہانی ابھی شائع نہیں ہوئی یا اس کا پتہ درست نہیں۔"
                : "This story video is not published yet or could not be found."}
          </p>
          <Link
            href={`/islamic-stories/videos?lang=${lang}`}
            className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-emerald-800 px-5 py-2 text-sm font-bold text-white transition hover:bg-emerald-900"
          >
            {isUrdu ? "ویڈیوز پر واپس جائیں" : "Back to Story Videos"}
          </Link>
        </div>
      </IslamicStoriesShell>
    );
  }

  return <IslamicStoryVideoPlayer story={story} />;
}

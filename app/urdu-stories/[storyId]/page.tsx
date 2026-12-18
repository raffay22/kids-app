import type { Metadata } from "next";
import UrduStoryPlayer from "@/components/stories/UrduStoryPlayer";

export const metadata: Metadata = {
  title: "Urdu Bedtime Story",
};

export default async function UrduStoryDetailPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const { storyId } = await params;
  return <UrduStoryPlayer storyId={storyId} />;
}

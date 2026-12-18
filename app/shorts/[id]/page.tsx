import type { Metadata } from "next";
import ShortPlayer from "@/components/shorts/ShortPlayer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Watch Learning Short",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ShortPlayerPage({ params }: PageProps) {
  const { id } = await params;
  return <ShortPlayer shortId={id} />;
}

import type { Metadata } from "next";
import UrduBedtimeLibrary from "@/components/stories/UrduBedtimeLibrary";

export const metadata: Metadata = {
  title: "Urdu Bedtime Stories",
};

export default function UrduStoriesPage() {
  return <UrduBedtimeLibrary />;
}

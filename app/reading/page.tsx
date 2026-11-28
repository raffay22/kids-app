import type { Metadata } from "next";
import PictureReadingHub from "@/components/reading/PictureReadingHub";

export const metadata: Metadata = {
  title: "Picture Reading Hub",
  description:
    "Explore 60 kid-friendly picture reading stories across Starter, Explorer, and Master levels.",
};

export default function ReadingPage() {
  return <PictureReadingHub />;
}

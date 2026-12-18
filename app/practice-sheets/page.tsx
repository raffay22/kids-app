import type { Metadata } from "next";
import PracticeHub from "@/components/practice-sheets/PracticeHub";

export const metadata: Metadata = {
  title: "Digital Practice Sheets",
  description:
    "Solve 390 interactive online practice worksheets across English, Math, World & Logic, and Urdu (اردو) for Ages 3–11 — 100% free, zero printer needed!",
};

export default function PracticeSheetsPage() {
  return <PracticeHub />;
}

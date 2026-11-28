import type { Metadata } from "next";
import PracticeHub from "@/components/practice-sheets/PracticeHub";

export const metadata: Metadata = {
  title: "Digital Practice Sheets",
  description:
    "Solve 126 interactive online practice worksheets across Ages 3–5, 5–7, and 7–10 — zero printer needed!",
};

export default function PracticeSheetsPage() {
  return <PracticeHub />;
}

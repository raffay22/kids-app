import type { Metadata } from "next";
import DuolingoSentenceBuilder from "@/components/DuolingoSentenceBuilder";
import { getRouteMeta } from "@/utils/navigation";

const route = getRouteMeta("/sentences");

export const metadata: Metadata = {
  title: route.label,
};

export default function SentencesPage() {
  return (
    <div className="space-y-4">
      <section className="kid-card border-sky-200 bg-gradient-to-r from-sky-50 via-white to-amber-50 p-5 sm:p-7">
        <p className="text-base font-semibold text-sky-500">
          Daily Sentences · Ages 4–12 (Levels 1–3 Free · Levels 4–6 Pro)
        </p>
        <h2 className="mt-1 text-2xl font-bold text-slate-800 sm:text-3xl">
          Learn the pattern, then build &amp; write
        </h2>
        <p className="mt-1.5 text-base text-slate-600">
          See how each sentence snaps together with color-coded grammar roles,
          missing-bridge challenges, and Master typing practice.
        </p>
      </section>
      <DuolingoSentenceBuilder />
    </div>
  );
}

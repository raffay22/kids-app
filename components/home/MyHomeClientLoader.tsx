"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { isHomeFeatureEnabled } from "@/utils/rooms/featureFlag";

const MyHomeScene = dynamic(() => import("@/components/home/MyHomeScene"), {
  ssr: false,
  loading: () => (
    <div className="space-y-4">
      <div className="h-16 w-full rounded-3xl bg-white/80 shadow" />
      <div className="aspect-video w-full rounded-[2rem] border-4 border-white bg-[#FFF7ED] shadow-xl flex items-center justify-center text-sm font-extrabold text-amber-800">
        Opening your cozy home…
      </div>
    </div>
  ),
});

export default function MyHomeClientLoader() {
  if (!isHomeFeatureEnabled()) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-lg">
        <p className="text-lg font-bold text-slate-700">
          My Home is coming soon!
        </p>
        <Link
          href="/games"
          className="mt-4 inline-block rounded-2xl bg-indigo-600 px-5 py-2.5 text-sm font-extrabold text-white"
        >
          Back to Games
        </Link>
      </div>
    );
  }

  return <MyHomeScene />;
}

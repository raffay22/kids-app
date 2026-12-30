"use client";

import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import {
  formatCategoryLabel,
  getShortThumbnailUrl,
  type ShortRecord,
} from "@/utils/shorts";
import { triggerHaptic } from "@/utils/haptics";

type ShortCardProps = {
  short: ShortRecord;
  watched?: boolean;
  hrefQuery?: string;
};

export default function ShortCard({
  short,
  watched = false,
  hrefQuery = "",
}: ShortCardProps) {
  const thumb = getShortThumbnailUrl(short);

  return (
    <Link
      href={`/shorts/${short.id}${hrefQuery}`}
      onClick={() => triggerHaptic(20)}
      className="glass-card group flex flex-col overflow-hidden border-2 border-white/90 bg-white/95 transition hover:-translate-y-0.5 hover:shadow-2xl active:scale-[0.98]"
    >
      <div className="relative aspect-[9/14] w-full overflow-hidden bg-slate-200">
        <Image
          src={thumb}
          alt={short.title}
          fill
          loading="lazy"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-indigo-600 shadow-lg sm:h-10 sm:w-10">
          <Play className="ml-0.5 h-4 w-4 fill-indigo-600 sm:h-5 sm:w-5" aria-hidden />
        </span>
        <span className="hidden md:inline-block absolute left-2 top-2 rounded-full bg-indigo-600/90 px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow backdrop-blur-sm">
          {formatCategoryLabel(short.category)}
        </span>
        {watched && (
          <span className="absolute right-2 top-2 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-extrabold text-white shadow">
            Watched
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-3.5">
        <h2 className="line-clamp-2 text-sm font-extrabold leading-snug text-slate-800 sm:text-base">
          {short.title}
        </h2>
        {short.age_group !== "all" && (
          <p className="mt-1 text-[11px] font-bold text-slate-500">
            Ages {short.age_group}
          </p>
        )}
      </div>
    </Link>
  );
}

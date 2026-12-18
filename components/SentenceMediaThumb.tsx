"use client";

import { useEffect, useRef, useState } from "react";
import type { SentenceVectorKey } from "@/utils/sentenceMedia";

type SentenceMediaThumbProps = {
  imageSrc?: string | null;
  videoSrc?: string | null;
  vectorKey?: SentenceVectorKey | null;
  emoji?: string | null;
  alt: string;
  className?: string;
};

function VectorIllustration({
  vectorKey,
  alt,
}: {
  vectorKey: SentenceVectorKey;
  alt: string;
}) {
  if (vectorKey === "bag-blue" || vectorKey === "bag-red" || vectorKey === "bag-school") {
    const bodyFill =
      vectorKey === "bag-blue"
        ? "#3b82f6"
        : vectorKey === "bag-red"
          ? "#ef4444"
          : "#6366f1";
    const pocketFill =
      vectorKey === "bag-blue"
        ? "#60a5fa"
        : vectorKey === "bag-red"
          ? "#f87171"
          : "#818cf8";
    const trimStroke =
      vectorKey === "bag-blue"
        ? "#1d4ed8"
        : vectorKey === "bag-red"
          ? "#b91c1c"
          : "#4338ca";
    const bgClass =
      vectorKey === "bag-blue"
        ? "from-sky-50 to-blue-100"
        : vectorKey === "bag-red"
          ? "from-rose-50 to-red-100"
          : "from-indigo-50 to-sky-100";

    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${bgClass} p-2`}
        aria-label={alt}
      >
        <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-sm">
          {/* Top carry handle */}
          <path
            d="M38 24 C38 14, 62 14, 62 24"
            fill="none"
            stroke={trimStroke}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Side straps */}
          <rect x="18" y="42" width="10" height="36" rx="5" fill={trimStroke} />
          <rect x="72" y="42" width="10" height="36" rx="5" fill={trimStroke} />
          {/* Main backpack body */}
          <rect
            x="23"
            y="24"
            width="54"
            height="62"
            rx="16"
            fill={bodyFill}
            stroke={trimStroke}
            strokeWidth="3.5"
          />
          {/* Flap highlight */}
          <path
            d="M27 42 C38 48, 62 48, 73 42"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.45"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Front pocket */}
          <rect
            x="31"
            y="53"
            width="38"
            height="25"
            rx="8"
            fill={pocketFill}
            stroke={trimStroke}
            strokeWidth="3"
          />
          {/* Zipper pull */}
          <line
            x1="36"
            y1="61"
            x2="64"
            y2="61"
            stroke="#fde047"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="50" cy="61" r="3" fill="#facc15" />
        </svg>
      </div>
    );
  }

  if (vectorKey === "crayon-green") {
    return (
      <div
        className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-50 to-green-100 p-2"
        aria-label={alt}
      >
        <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-sm">
          <g transform="rotate(-32 50 50)">
            <polygon points="40,22 50,6 60,22" fill="#16a34a" />
            <rect x="38" y="22" width="24" height="64" rx="4" fill="#22c55e" stroke="#15803d" strokeWidth="3" />
            <rect x="38" y="34" width="24" height="34" fill="#86efac" />
            <line x1="38" y1="36" x2="62" y2="36" stroke="#14532d" strokeWidth="3" />
            <line x1="38" y1="66" x2="62" y2="66" stroke="#14532d" strokeWidth="3" />
          </g>
        </svg>
      </div>
    );
  }

  const EMOJI_BADGES: Record<
    Exclude<SentenceVectorKey, "bag-blue" | "bag-red" | "bag-school" | "crayon-green">,
    { icon: string; bg: string }
  > = {
    medals: { icon: "🏅", bg: "from-amber-50 to-yellow-100" },
    chess: { icon: "♟️", bg: "from-slate-100 to-indigo-100" },
    "science-lab": { icon: "🔬", bg: "from-cyan-50 to-sky-100" },
    coins: { icon: "🪙", bg: "from-amber-50 to-orange-100" },
    "mountain-jacket": { icon: "🧥", bg: "from-sky-50 to-teal-100" },
    "loud-sound": { icon: "🔊", bg: "from-rose-50 to-amber-100" },
  };

  const badge = EMOJI_BADGES[vectorKey];
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${badge.bg} px-1 text-center`}
      aria-label={alt}
    >
      <span className="text-4xl leading-none sm:text-5xl" aria-hidden>
        {badge.icon}
      </span>
      <span className="mt-1 line-clamp-1 text-[10px] font-extrabold text-slate-700">
        {alt}
      </span>
    </div>
  );
}

/** Small matched 3D still/video or crisp vector graphic for sentence cards. */
export default function SentenceMediaThumb({
  imageSrc,
  videoSrc,
  vectorKey,
  emoji,
  alt,
  className = "",
}: SentenceMediaThumbProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    const video = videoRef.current;
    if (!video || !videoSrc) return;
    video.currentTime = 0;
    void video.play().catch(() => undefined);
  }, [videoSrc, imageSrc, vectorKey]);

  return (
    <div
      className={`relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-4 border-white bg-sky-50 shadow-md sm:h-28 sm:w-28 ${className}`}
    >
      {vectorKey ? (
        <VectorIllustration vectorKey={vectorKey} alt={alt} />
      ) : videoSrc && !failed ? (
        <video
          ref={videoRef}
          key={videoSrc}
          src={videoSrc}
          poster={imageSrc ?? undefined}
          className="h-full w-full object-cover"
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
          aria-label={alt}
          onError={() => setFailed(true)}
        />
      ) : imageSrc && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageSrc}
          alt={alt}
          className="h-full w-full object-cover"
          draggable={false}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-sky-100 to-indigo-100 px-1 text-center">
          <span className="text-3xl leading-none" aria-hidden>
            {emoji ?? "📖"}
          </span>
          <p className="mt-1 line-clamp-1 text-[10px] font-extrabold text-sky-900">
            {alt}
          </p>
        </div>
      )}
    </div>
  );
}

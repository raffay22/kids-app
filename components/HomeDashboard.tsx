"use client";

import { useRef, useState, type ComponentType, type SVGProps } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  BookOpenText,
  Brain,
  Clapperboard,
  Coins,
  FileText,
  Grid,
  Home,
  MessageCircleCode,
  Moon,
  Paintbrush,
  PenTool,
  ShoppingBag,
  Sparkles,
  Volume2,
} from "lucide-react";

import { useSensoryPrefs } from "@/hooks/useSensoryPrefs";
import { useParentAudioPrefs } from "@/utils/parentAudioPrefs";
import {
  ASD_PECS_HUB_CARD,
  ASD_SENSORY_ACTIVITIES,
} from "@/utils/asdSensory";
import { triggerHaptic } from "@/utils/haptics";
import { isHomeFeatureEnabled } from "@/utils/rooms/featureFlag";
import DailyReminderBanner from "@/components/DailyReminderBanner";
import PWAInstallBanner from "@/components/PWAInstallBanner";

/** Crisp Lucide-style mosque silhouette icon for the Islamic Stories card. */
function MosqueIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3 21h18" />
      <path d="M4 21V10l1.5-2L7 10v11" />
      <path d="M5.5 6.5V8" />
      <path d="M17 21V10l1.5-2L20 10v11" />
      <path d="M18.5 6.5V8" />
      <path d="M7 13h10" />
      <path d="M8.5 13c0-3 1.8-4.8 3.5-6 1.7 1.2 3.5 3 3.5 6" />
      <path d="M12 4.5V7" />
      <path d="M10.5 21v-3.5a1.5 1.5 0 0 1 3 0V21" />
    </svg>
  );
}

type FeatureCard = {
  id: string;
  name: string;
  tagline?: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  accentClass: string;
  iconWrapClass: string;
  ringClass: string;
};

const FEATURES: FeatureCard[] = [
  {
    id: "phonics",
    name: "Phonics & Tracing",
    href: "/phonics",
    icon: Volume2,
    accentClass: "from-purple-50/80 to-violet-100/60",
    iconWrapClass: "bg-purple-500 text-white shadow-purple-300/50",
    ringClass: "ring-purple-300/70",
  },
  {
    id: "flashcards",
    name: "Nouns & Verbs Flashcards",
    href: "/flashcards",
    icon: Sparkles,
    accentClass: "from-sky-50/80 to-blue-100/60",
    iconWrapClass: "bg-sky-500 text-white shadow-sky-300/50",
    ringClass: "ring-sky-300/70",
  },
  {
    id: "reading",
    name: "Picture Reading 📖",
    tagline: "Explore topics & read fun picture stories!",
    href: "/reading",
    icon: BookOpenText,
    accentClass: "from-emerald-50/90 to-teal-100/70",
    iconWrapClass: "bg-emerald-500 text-white shadow-emerald-300/50",
    ringClass: "ring-emerald-300/70",
  },
  {
    id: "practice-sheets",
    name: "Digital Practice Sheets ✏️",
    tagline: "Solve fun sheets online — No printer needed!",
    href: "/practice-sheets",
    icon: PenTool,
    accentClass: "from-indigo-50/90 to-purple-100/70",
    iconWrapClass: "bg-indigo-600 text-white shadow-indigo-300/50",
    ringClass: "ring-indigo-300/70",
  },
  {
    id: "sentences",
    name: "Daily Sentences",
    href: "/sentences",
    icon: MessageCircleCode,
    accentClass: "from-amber-50/80 to-yellow-100/60",
    iconWrapClass: "bg-amber-400 text-white shadow-amber-300/50",
    ringClass: "ring-amber-300/70",
  },
  {
    id: "stories",
    name: "Stories Under 3 Years",
    href: "/games/stories/toddlers",
    icon: BookOpen,
    accentClass: "from-rose-50/80 to-pink-100/60",
    iconWrapClass: "bg-rose-400 text-white shadow-rose-300/50",
    ringClass: "ring-rose-300/70",
  },
  {
    id: "bedtime",
    name: "Bedtime Stories",
    href: "/games/stories/bedtime",
    icon: Moon,
    accentClass: "from-indigo-50/80 to-sky-100/60",
    iconWrapClass: "bg-indigo-500 text-white shadow-indigo-300/50",
    ringClass: "ring-indigo-300/70",
  },
  {
    id: "urdu-bedtime",
    name: "Urdu Bedtime Stories",
    tagline: "اردو کہانیاں · 9 cozy moral tales!",
    href: "/urdu-stories",
    icon: Moon,
    accentClass: "from-emerald-50/90 to-teal-100/70",
    iconWrapClass: "bg-emerald-600 text-white shadow-emerald-300/50",
    ringClass: "ring-emerald-300/70",
  },
  {
    id: "islamic-stories",
    name: "Islamic Stories 🕌",
    tagline: "Quranic & Seerah stories in Urdu & English!",
    href: "/islamic-stories",
    icon: MosqueIcon,
    accentClass: "from-emerald-50/90 to-amber-100/70",
    iconWrapClass: "bg-emerald-700 text-amber-100 shadow-emerald-300/50",
    ringClass: "ring-amber-300/80",
  },
  {
    id: "learning-shorts",
    name: "Learning Shorts",
    tagline: "Watch short, fun educational videos!",
    href: "/shorts",
    icon: Clapperboard,
    accentClass: "from-fuchsia-50/90 to-indigo-100/70",
    iconWrapClass: "bg-indigo-600 text-white shadow-indigo-300/50",
    ringClass: "ring-indigo-300/70",
  },
  {
    id: "games",
    name: "Brain Logic Games",
    href: "/games",
    icon: Brain,
    accentClass: "from-lime-50/90 to-cyan-100/70",
    iconWrapClass: "bg-teal-500 text-white shadow-teal-300/50",
    ringClass: "ring-teal-300/70",
  },
  ...(isHomeFeatureEnabled()
    ? [
        {
          id: "my-home",
          name: "My Home 🏠",
          tagline: "Decorate your cozy room with Coin Shop items!",
          href: "/home",
          icon: Home,
          accentClass: "from-amber-50/90 to-orange-100/70",
          iconWrapClass: "bg-orange-500 text-white shadow-orange-300/50",
          ringClass: "ring-orange-300/70",
        } satisfies FeatureCard,
      ]
    : []),
  {
    id: "coloring",
    name: "Colouring Board",
    href: "/coloring",
    icon: Paintbrush,
    accentClass: "from-rose-50/80 to-pink-100/60",
    iconWrapClass: "bg-rose-500 text-white shadow-rose-300/50",
    ringClass: "ring-rose-300/70",
  },
  {
    id: "coin-shop",
    name: "Coin Toy Shop",
    href: "/games/coin-shop",
    icon: Coins,
    accentClass: "from-amber-50/80 to-yellow-100/60",
    iconWrapClass: "bg-amber-400 text-amber-950 shadow-amber-300/50",
    ringClass: "ring-amber-300/70",
  },

  {
    id: "parent-shop",
    name: "Parent Shop",
    href: "/shop",
    icon: ShoppingBag,
    accentClass: "from-fuchsia-50/80 to-pink-100/60",
    iconWrapClass: "bg-fuchsia-500 text-white shadow-fuchsia-300/50",
    ringClass: "ring-fuchsia-300/70",
  },
  {
    id: "worksheets",
    name: "Activity Sheets",
    href: "/worksheets",
    icon: FileText,
    accentClass: "from-amber-50/80 to-orange-100/60",
    iconWrapClass: "bg-amber-500 text-white shadow-amber-300/50",
    ringClass: "ring-amber-300/70",
  },
  {
    id: "pecs",
    name: "Calm & Sensory Space",
    href: "/asd",
    icon: Grid,
    accentClass: "from-orange-50/80 to-rose-100/60",
    iconWrapClass: "bg-[#FF7F7F] text-white shadow-orange-300/50",
    ringClass: "ring-orange-300/70",
  },
];

// Temporarily hidden from the dashboard UI until pending work is complete
const TEMPORARILY_HIDDEN_CARD_IDS = new Set(["parent-shop", "worksheets", "coin-shop"]);

export default function HomeDashboard() {
  const router = useRouter();
  const [navigatingId, setNavigatingId] = useState<string | null>(null);
  const lockRef = useRef(false);
  const { prefs } = useSensoryPrefs();
  const { language: parentLang } = useParentAudioPrefs();
  const isUrduMode = parentLang === "ur";
  const onlyAsd = prefs.onlyAsdPecsMode;
  const showAsdHub = prefs.asdPecsMode && !onlyAsd;

  const dashboardCards: FeatureCard[] = onlyAsd
    ? ASD_SENSORY_ACTIVITIES.map((a) => ({
        id: a.id,
        name: a.name,
        href: a.href,
        icon: a.icon,
        accentClass: a.accentClass,
        iconWrapClass: a.iconWrapClass,
        ringClass: a.ringClass,
      }))
    : [
        ...FEATURES.filter(
          (f) =>
            !TEMPORARILY_HIDDEN_CARD_IDS.has(f.id) &&
            (f.id !== "pecs" || !showAsdHub)
        ),
        ...(showAsdHub
          ? [
              {
                id: ASD_PECS_HUB_CARD.id,
                name: ASD_PECS_HUB_CARD.name,
                href: ASD_PECS_HUB_CARD.href,
                icon: ASD_PECS_HUB_CARD.icon,
                accentClass: ASD_PECS_HUB_CARD.accentClass,
                iconWrapClass: ASD_PECS_HUB_CARD.iconWrapClass,
                ringClass: ASD_PECS_HUB_CARD.ringClass,
              } satisfies FeatureCard,
            ]
          : []),
      ];

  const openFeature = (feature: FeatureCard) => {
    if (lockRef.current) return;
    lockRef.current = true;
    setNavigatingId(feature.id);
    triggerHaptic(30);
    // Open immediately — speech on leave is cancelled by StopSpeechOnNavigate.
    router.push(feature.href);
    window.setTimeout(() => {
      lockRef.current = false;
      setNavigatingId(null);
    }, 200);
  };

  return (
    <div className="space-y-6">
      {!onlyAsd && (
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-extrabold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Today&apos;s Adventure
          </Link>
        </div>
      )}

      <section className="text-center sm:text-left">
        <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
          {onlyAsd ? "Sensory activities" : "Explore All Activities"}
        </h1>
        {isUrduMode && !onlyAsd && (
          <p
            dir="rtl"
            lang="ur"
            className="mt-1 text-base font-bold text-emerald-700"
          >
            آج ہم کیا سیکھیں گے؟ اردو اور انگریزی دونوں سرگرمیاں دستیاب ہیں
          </p>
        )}
        <p className="mt-1 text-base text-slate-600">
          {onlyAsd
            ? "Distraction-free therapy — only the 7 ASD PECS sensory tools."
            : "Tap any big card to jump straight into a fun activity."}
        </p>
      </section>

      <PWAInstallBanner />
      {!onlyAsd && <DailyReminderBanner />}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
        {dashboardCards.map((feature) => {
          const Icon = feature.icon;
          const busy = navigatingId === feature.id;

          return (
            <button
              key={feature.id}
              type="button"
              disabled={navigatingId != null}
              onClick={() => openFeature(feature)}
              aria-label={`Open ${feature.name}`}
              className={`relative flex min-h-[9.5rem] flex-col items-center justify-center gap-3 overflow-hidden rounded-3xl border-4 border-white/90 bg-white/80 bg-gradient-to-br p-4 text-center shadow-2xl backdrop-blur-xl ring-2 transition-transform duration-150 hover:scale-[1.03] active:scale-95 sm:min-h-[11rem] sm:p-5 disabled:cursor-wait ${feature.accentClass} ${feature.ringClass} ${
                busy ? "opacity-90" : ""
              }`}
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-2xl shadow-lg sm:h-16 sm:w-16 ${feature.iconWrapClass}`}
              >
                <Icon className="h-7 w-7 sm:h-8 sm:w-8" aria-hidden />
              </span>
              <span className="text-sm font-bold leading-tight text-slate-800 sm:text-base">
                {feature.name}
              </span>
              {feature.tagline && (
                <span className="text-xs font-medium leading-snug text-slate-600">
                  {feature.tagline}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

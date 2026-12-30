"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  CreditCard,
  Crown,
  Flame,
  Globe,
  Headphones,
  Lock,
  Printer,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  Volume2,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useActiveChild } from "@/hooks/useActiveChild";
import { useSensoryPrefs } from "@/hooks/useSensoryPrefs";
import { getAvatarById } from "@/utils/avatars";
import { readGuestProgress } from "@/utils/guestProgress";
import {
  enablePracticeReminders,
  getReminderPermission,
  type ReminderPermission,
} from "@/utils/notifications";
import {
  getBgmVolume,
  getParentLanguage,
  getRequireSpeakingBeforeNext,
  getSfxVolume,
  setBgmVolumePref,
  setParentLanguagePref,
  setRequireSpeakingBeforeNextPref,
  setSfxVolumePref,
} from "@/utils/parentAudioPrefs";
import { readCachedStreak } from "@/utils/streaks";

const GATE_SESSION_KEY = "parents_zone_gate_ok";

type MathPrompt = {
  a: number;
  b: number;
  answer: number;
  choices: number[];
};

const MATH_PROMPTS: MathPrompt[] = [
  { a: 4, b: 3, answer: 7, choices: [5, 7, 9, 6] },
  { a: 5, b: 4, answer: 9, choices: [7, 8, 9, 10] },
  { a: 6, b: 2, answer: 8, choices: [6, 8, 10, 7] },
  { a: 3, b: 5, answer: 8, choices: [7, 8, 9, 6] },
  { a: 7, b: 2, answer: 9, choices: [8, 9, 11, 5] },
];

function clampPercent(value: number): number {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 65;
}

export default function ParentsZonePage() {
  const { user, profile } = useAuth();
  const { activeChild } = useActiveChild();
  const { prefs, updatePrefs } = useSensoryPrefs();

  const [unlocked, setUnlocked] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);
  const [gateError, setGateError] = useState<string | null>(null);

  const [bgmVolume, setBgmVolume] = useState<number>(65);
  const [sfxVolume, setSfxVolume] = useState<number>(80);
  const [language, setLanguage] = useState<"en" | "ur">("en");
  const [requireSpeakingBeforeNext, setRequireSpeakingBeforeNext] = useState<boolean>(false);
  const [reminderPerm, setReminderPerm] = useState<ReminderPermission>("default");
  const [streakCount, setStreakCount] = useState<number>(0);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(GATE_SESSION_KEY) === "1") {
        setUnlocked(true);
      }
      setPromptIndex(Math.floor(Math.random() * MATH_PROMPTS.length));
      setBgmVolume(getBgmVolume());
      setSfxVolume(getSfxVolume());
      setLanguage(getParentLanguage());
      setRequireSpeakingBeforeNext(getRequireSpeakingBeforeNext());
      setReminderPerm(getReminderPermission());

      const guest = readGuestProgress();
      const cachedStreak = activeChild?.id ? readCachedStreak(activeChild.id) : null;
      setStreakCount(cachedStreak?.currentStreak ?? guest.streakCount ?? 0);
    } catch {
      // ignore storage errors
    }
  }, [activeChild?.id]);

  const currentPrompt = MATH_PROMPTS[promptIndex] ?? MATH_PROMPTS[0];

  const showToast = (text: string) => {
    setSavedToast(text);
    window.setTimeout(() => {
      setSavedToast((prev) => (prev === text ? null : prev));
    }, 2200);
  };

  const handleGateChoice = (choice: number) => {
    if (choice === currentPrompt.answer) {
      setGateError(null);
      setUnlocked(true);
      try {
        window.sessionStorage.setItem(GATE_SESSION_KEY, "1");
      } catch {
        // ignore
      }
    } else {
      setGateError("Not quite — please try the parent math question again.");
      setPromptIndex((prev) => (prev + 1) % MATH_PROMPTS.length);
    }
  };

  const handleRelock = () => {
    setUnlocked(false);
    setPromptIndex((prev) => (prev + 1) % MATH_PROMPTS.length);
    try {
      window.sessionStorage.removeItem(GATE_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const handleToggleCalmMode = () => {
    const next = !prefs.reducedMotion;
    updatePrefs({ reducedMotion: next });
    showToast(next ? "Calm / Gentle mode enabled" : "Standard animations restored");
  };

  const handleToggleRequireSpeaking = () => {
    const next = setRequireSpeakingBeforeNextPref(!requireSpeakingBeforeNext);
    setRequireSpeakingBeforeNext(next);
    showToast(
      next
        ? "Require Speaking Before Next enabled"
        : "Require Speaking Before Next disabled",
    );
  };

  const handleBgmChange = (value: number) => {
    const next = setBgmVolumePref(clampPercent(value));
    setBgmVolume(next);
  };

  const handleSfxChange = (value: number) => {
    const next = setSfxVolumePref(clampPercent(value));
    setSfxVolume(next);
  };

  const handleLanguageSwitch = (next: "en" | "ur") => {
    const saved = setParentLanguagePref(next);
    setLanguage(saved);
    showToast(saved === "ur" ? "Urdu / Bilingual preference saved" : "English preference saved");
  };

  const handleToggleReminder = async () => {
    const result = await enablePracticeReminders();
    setReminderPerm(result);
    if (result === "granted") {
      showToast("Daily practice reminders enabled!");
    } else if (result === "unsupported") {
      showToast("Browser notifications are not supported on this device.");
    } else {
      showToast("Notification permission not granted.");
    }
  };

  const childAvatar = useMemo(
    () => getAvatarById(activeChild?.avatar_id ?? profile?.avatar_id ?? null),
    [activeChild?.avatar_id, profile?.avatar_id],
  );

  const childName = activeChild?.nickname ?? profile?.child_nickname ?? "Little Explorer";
  const childAge = activeChild?.age_group ?? profile?.target_age_group ?? null;
  const totalStars = Math.max(activeChild?.stars ?? 0, profile?.stars ?? 0);
  const isPro = profile?.subscription_status === "pro";

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 pb-10">
      {/* Top Bar: Back to Learning + Lock Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-2xl border-2 border-indigo-100 bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          <span>Back to Learning</span>
        </Link>

        {unlocked && (
          <button
            type="button"
            onClick={handleRelock}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden />
            Lock Parents Zone
          </button>
        )}
      </div>

      {/* Header Banner */}
      <section className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-600 via-indigo-600 to-purple-600 p-6 text-white shadow-lg sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
              <ShieldCheck className="h-7 w-7 text-white" aria-hidden />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Parents Zone
              </h1>
              <p className="mt-0.5 text-sm font-medium text-indigo-100" dir="rtl">
                والدین کا کنٹرول پینل — محفوظ اور آسان ترتیبات
              </p>
            </div>
          </div>

          {user && (
            <span className="rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
              {user.email}
            </span>
          )}
        </div>
      </section>

      {savedToast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 shadow-sm"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
          <span>{savedToast}</span>
        </div>
      )}

      {/* Gentle Parent Gate */}
      {!unlocked ? (
        <section className="mx-auto max-w-lg rounded-3xl border-2 border-slate-200 bg-white p-6 text-center shadow-lg sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
            <Lock className="h-7 w-7" aria-hidden />
          </div>
          <h2 className="mt-4 text-xl font-extrabold text-slate-900">
            Parents Only Verification
          </h2>
          <p className="mt-1 text-sm text-slate-500" dir="rtl">
            صرف والدین کے لیے — جاری رکھنے کے لیے آسان سوال حل کریں
          </p>

          <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Quick Parent Check
            </p>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">
              What is {currentPrompt.a} + {currentPrompt.b}?
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {currentPrompt.choices.map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={() => handleGateChoice(choice)}
                className="rounded-2xl border-2 border-slate-200 bg-slate-50 py-3.5 text-lg font-extrabold text-slate-800 transition hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-700 active:scale-95"
              >
                {choice}
              </button>
            ))}
          </div>

          {gateError && (
            <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {gateError}
            </p>
          )}
        </section>
      ) : (
        /* Core Bilingual Dashboard Cards */
        <div className="grid gap-5 sm:grid-cols-2">
          {/* 1. Kids Profile */}
          <Link
            href="/profile"
            className="group flex flex-col justify-between rounded-3xl border-2 border-slate-200/90 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-2xl">
                    <span aria-hidden>{childAvatar.emoji}</span>
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      👶 Kids Profile
                    </h2>
                    <p className="text-sm font-medium text-slate-500" dir="rtl">
                      بچے کی پروفائل
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-5 w-5 text-slate-400 transition group-hover:text-indigo-600"
                  aria-hidden
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-slate-50 p-3">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800">
                  <UserCheck className="h-4 w-4 text-indigo-600" aria-hidden />
                  {childName}
                </span>
                {childAge && (
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                    Ages {childAge}
                  </span>
                )}
              </div>
            </div>

            <p className="mt-4 text-xs font-semibold text-indigo-600 group-hover:underline">
              Edit child profile, avatar &amp; age →
            </p>
          </Link>

          {/* 2. Progress & Star Tracking */}
          <Link
            href="/analytics"
            className="group flex flex-col justify-between rounded-3xl border-2 border-slate-200/90 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <TrendingUp className="h-6 w-6" aria-hidden />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      📊 Progress &amp; Star Tracking
                    </h2>
                    <p className="text-sm font-medium text-slate-500" dir="rtl">
                      سیکھنے کی پیش رفت
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-5 w-5 text-slate-400 transition group-hover:text-emerald-600"
                  aria-hidden
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-50 px-3 py-2 text-sm font-extrabold text-amber-800">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" aria-hidden />
                  {totalStars} Stars
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-2xl bg-orange-50 px-3 py-2 text-sm font-extrabold text-orange-700">
                  <Flame className="h-4 w-4 text-orange-500" aria-hidden />
                  {streakCount} Day Streak
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs font-semibold text-emerald-700 group-hover:underline">
              View detailed learning reports →
            </p>
          </Link>

          {/* 3. Billing & Current Plan */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-slate-200/90 bg-white p-5 shadow-sm">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                    <CreditCard className="h-6 w-6" aria-hidden />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      💳 Billing &amp; Current Plan
                    </h2>
                    <p className="text-sm font-medium text-slate-500" dir="rtl">
                      بلنگ اور موجودہ پلان
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-50 p-3">
                <span className="text-xs font-semibold text-slate-500">Current Tier</span>
                {isPro ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
                    <Crown className="h-3.5 w-3.5 text-amber-600" aria-hidden />
                    VIP Pro 👑
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700">
                    Free Starter
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/upgrade"
                className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-indigo-700"
              >
                {isPro ? "Change Plan" : "Upgrade Plan"}
              </Link>
              <Link
                href="/contact"
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Billing Help / Cancel
              </Link>
            </div>
          </div>

          {/* 4. Subscription Plans */}
          <Link
            href="/upgrade"
            className="group flex flex-col justify-between rounded-3xl border-2 border-amber-200 bg-gradient-to-br from-amber-50/80 to-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-200/80 text-amber-800">
                    <Sparkles className="h-6 w-6" aria-hidden />
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      ⭐ Subscription Plans
                    </h2>
                    <p className="text-sm font-medium text-slate-500" dir="rtl">
                      پرو سبسکرپشن پلانز
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-5 w-5 text-amber-600 transition group-hover:translate-x-0.5"
                  aria-hidden
                />
              </div>

              <ul className="mt-4 space-y-1.5 text-xs font-medium text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden />
                  Unlimited learning games, stories &amp; activities
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden />
                  Ad-free calm toddler experience with Full Membership
                </li>
              </ul>
            </div>

            <p className="mt-4 text-xs font-bold text-amber-800 group-hover:underline">
              Explore Pro plans &amp; pricing →
            </p>
          </Link>

          {/* 5. Worksheet Shop (Worksheet Shop ONLY — general Parents Shop excluded) */}
          <Link
            href="/worksheets"
            className="group flex flex-col justify-between rounded-3xl border-2 border-slate-200/90 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md sm:col-span-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                  <Printer className="h-6 w-6" aria-hidden />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    🖨️ Worksheet Shop
                  </h2>
                  <p className="text-sm font-medium text-slate-500" dir="rtl">
                    ورک شیٹس شاپ
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Browse and download printable tracing, phonics, and activity bundles for offline practice.
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-2xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition group-hover:bg-sky-700">
                Open Worksheet Shop
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </span>
            </div>
          </Link>

          {/* 6. Sensory Hub Settings */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-slate-200/90 bg-white p-5 shadow-sm">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-100 text-purple-700">
                  <Headphones className="h-6 w-6" aria-hidden />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    🎧 Sensory Hub Settings
                  </h2>
                  <p className="text-sm font-medium text-slate-500" dir="rtl">
                    حسی اور آواز کی ترتیبات
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3.5">
                {/* Calm / Gentle Visual Mode Toggle */}
                <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-bold text-slate-800">Calm / Gentle Visual Mode</p>
                    <p className="text-[11px] text-slate-500">Reduces fast motion &amp; loops</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs.reducedMotion}
                    onClick={handleToggleCalmMode}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
                      prefs.reducedMotion ? "bg-purple-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                        prefs.reducedMotion ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* Require Speaking Before Next Toggle */}
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Require Speaking Before Next
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Child says the word aloud in Phonics, Flashcards &amp; Quizzes before advancing
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={requireSpeakingBeforeNext}
                    aria-label="Require Speaking Before Next"
                    onClick={handleToggleRequireSpeaking}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
                      requireSpeakingBeforeNext ? "bg-indigo-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                        requireSpeakingBeforeNext ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* Background Music Volume Slider */}
                <label className="block space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span className="inline-flex items-center gap-1.5">
                      <Volume2 className="h-3.5 w-3.5 text-purple-600" aria-hidden />
                      Background Music
                    </span>
                    <span className="font-mono text-slate-500">{bgmVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={bgmVolume}
                    onChange={(e) => handleBgmChange(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer accent-purple-600"
                  />
                </label>

                {/* Sound Effects Volume Slider */}
                <label className="block space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span className="inline-flex items-center gap-1.5">
                      <Volume2 className="h-3.5 w-3.5 text-indigo-600" aria-hidden />
                      Sound Effects
                    </span>
                    <span className="font-mono text-slate-500">{sfxVolume}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={sfxVolume}
                    onChange={(e) => handleSfxChange(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer accent-indigo-600"
                  />
                </label>
              </div>
            </div>

            <Link
              href="/settings"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-purple-700 hover:underline"
            >
              Open full Sensory &amp; ASD settings →
            </Link>
          </div>

          {/* 7. General App Settings */}
          <div className="flex flex-col justify-between rounded-3xl border-2 border-slate-200/90 bg-white p-5 shadow-sm">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                  <Settings className="h-6 w-6" aria-hidden />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    ⚙️ General App Settings
                  </h2>
                  <p className="text-sm font-medium text-slate-500" dir="rtl">
                    ایپ کی ترتیبات
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {/* Language Switch */}
                <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Globe className="h-4 w-4 text-indigo-600" aria-hidden />
                    Language
                  </span>
                  <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => handleLanguageSwitch("en")}
                      className={`rounded-lg px-2.5 py-1 transition ${
                        language === "en"
                          ? "bg-indigo-600 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLanguageSwitch("ur")}
                      className={`rounded-lg px-2.5 py-1 transition ${
                        language === "ur"
                          ? "bg-indigo-600 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      اردو
                    </button>
                  </div>
                </div>

                {/* Daily Practice Reminder Toggle */}
                <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <Bell className="h-3.5 w-3.5 text-amber-600" aria-hidden />
                      Daily Practice Reminder
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {reminderPerm === "granted"
                        ? "Active on this device"
                        : "Gentle evening nudge"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleToggleReminder()}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      reminderPerm === "granted"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-indigo-600 text-white hover:bg-indigo-700"
                    }`}
                  >
                    {reminderPerm === "granted" ? "Enabled" : "Enable"}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold">
              <Link href="/settings" className="text-indigo-600 hover:underline">
                All App Settings →
              </Link>
              <Link href="/profile" className="text-slate-600 hover:underline">
                Account Settings →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Mic, Volume2, ArrowRight } from "lucide-react";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { playDing } from "@/utils/celebrate";
import { triggerHaptic } from "@/utils/haptics";
import { stopKidsSpeech } from "@/utils/speech";
import { stopPhonicsVoice } from "@/utils/playPhonicsVoice";

type SpeakBeforeNextPromptProps = {
  open: boolean;
  /** Word or short phrase the child should say aloud (used for fuzzy match). */
  targetWord: string;
  /** Optional display text shown on the card (defaults to targetWord). */
  displayLabel?: string;
  /** Optional callback to replay the audio for the word. */
  onHearWord?: () => void;
  /** Called once the spoken word matches or the gentle fallback is tapped. */
  onSuccess: (transcript?: string) => void;
};

/**
 * Toddler-friendly "Say it aloud before Next" gate controlled by the
 * Parents Zone toggle ("Require Speaking Before Next").
 * Uses webkitSpeechRecognition + fuzzy matching with a gentle retry and
 * tap-to-confirm fallback for iOS / browsers without Web Speech.
 */
export default function SpeakBeforeNextPrompt({
  open,
  targetWord,
  displayLabel,
  onHearWord,
  onSuccess,
}: SpeakBeforeNextPromptProps) {
  const {
    speechAvailable,
    isListening,
    isInitializingVosk,
    useVoskPath,
    initVosk,
    listen,
    stop,
  } = useSpeechRecognition();

  const [attempts, setAttempts] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [matched, setMatched] = useState(false);

  useEffect(() => {
    setAttempts(0);
    setStatusMsg(null);
    setMatched(false);
    if (!open) {
      stop();
    }
    return () => {
      stop();
    };
  }, [open, targetWord, stop]);

  if (!open) return null;

  const shownWord = displayLabel ?? targetWord;
  const showFallbackButton = !speechAvailable || attempts >= 1;

  const handleListen = async () => {
    if (!speechAvailable || isListening || matched) return;
    stopKidsSpeech();
    stopPhonicsVoice();

    if (useVoskPath) {
      const ready = await initVosk();
      if (!ready) {
        setAttempts((prev) => prev + 1);
        setStatusMsg("Microphone not ready here — say it aloud, then tap I said it!");
        return;
      }
    }

    setStatusMsg("Listening… say it loud and clear!");
    const result = await listen(targetWord);

    if (result.matched) {
      setMatched(true);
      triggerHaptic(30);
      playDing();
      setStatusMsg(
        result.transcript
          ? `Awesome! Heard "${result.transcript}"!`
          : `Awesome! You said "${targetWord}"!`,
      );
      window.setTimeout(() => {
        onSuccess(result.transcript);
      }, 600);
    } else {
      setAttempts((prev) => prev + 1);
      setStatusMsg(
        result.transcript
          ? `Nice try! Heard "${result.transcript}". Try saying "${targetWord}" again!`
          : `Let's try once more — tap the mic and say "${targetWord}"!`,
      );
    }
  };

  const handleManualConfirm = () => {
    if (matched) return;
    stop();
    setMatched(true);
    triggerHaptic(25);
    playDing();
    onSuccess();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Say ${shownWord} aloud`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-3xl border-4 border-indigo-200 bg-white p-6 text-center shadow-2xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
          {matched ? (
            <CheckCircle2 className="h-9 w-9 text-emerald-600" aria-hidden />
          ) : (
            <Mic
              className={`h-8 w-8 ${isListening ? "animate-pulse text-rose-500" : ""}`}
              aria-hidden
            />
          )}
        </div>

        <p className="mt-3 text-xs font-extrabold uppercase tracking-wider text-indigo-600">
          Say It Aloud To Continue
        </p>
        <h3 className="mt-1 text-2xl font-black text-slate-900 sm:text-3xl">
          &ldquo;{shownWord}&rdquo;
        </h3>
        <p className="mt-1.5 text-sm font-medium text-slate-600">
          {speechAvailable
            ? "Tap the big microphone and say the word out loud!"
            : "Say the word out loud with a parent, then tap Next!"}
        </p>

        {statusMsg && (
          <p
            className={`mt-3 rounded-2xl px-3.5 py-2 text-sm font-bold ${
              matched
                ? "bg-emerald-50 text-emerald-700"
                : "bg-indigo-50 text-indigo-700"
            }`}
          >
            {statusMsg}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-3">
          {speechAvailable && !matched && (
            <button
              type="button"
              onClick={() => void handleListen()}
              disabled={isListening || isInitializingVosk}
              className={`flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-2xl border-b-4 px-5 py-3.5 text-lg font-extrabold text-white shadow-lg transition active:translate-y-0.5 ${
                isListening
                  ? "border-rose-700 bg-rose-500"
                  : "border-indigo-700 bg-indigo-600 hover:bg-indigo-700"
              }`}
            >
              <Mic className={`h-6 w-6 ${isListening ? "animate-pulse" : ""}`} aria-hidden />
              {isInitializingVosk
                ? "Getting mic ready…"
                : isListening
                  ? "Listening…"
                  : attempts > 0
                    ? "Try Saying It Again"
                    : "Tap & Say It"}
            </button>
          )}

          {onHearWord && !matched && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic(20);
                onHearWord();
              }}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-2.5 text-base font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <Volume2 className="h-5 w-5 text-indigo-600" aria-hidden />
              Hear it again
            </button>
          )}

          {showFallbackButton && !matched && (
            <button
              type="button"
              onClick={handleManualConfirm}
              className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-4 py-2.5 text-base font-extrabold text-emerald-800 transition hover:bg-emerald-100"
            >
              <span>I said it! Next</span>
              <ArrowRight className="h-5 w-5" aria-hidden />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

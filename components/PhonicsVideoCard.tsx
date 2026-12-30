"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { motion } from "framer-motion";
import Illustration from "@/components/Illustration";
import { useAnimationLoopController } from "@/hooks/useAnimationLoopController";
import { triggerHaptic } from "@/utils/haptics";
import {
  playMontessoriPhonics,
  playPhonicsVoice,
  stopPhonicsVoice,
} from "@/utils/playPhonicsVoice";
import { PHONICS_VIDEO_LOOPS_UNTIL_VOICE_ENDS } from "@/utils/phonicsDuration";
import { stopKidsSpeech } from "@/utils/speech";
import type { PhonicsCardMedia } from "@/utils/phonicsCatalog";

type PhonicsVideoCardProps = {
  media: PhonicsCardMedia | null;
  fallbackWord: string;
  lottieUrl?: string | null;
  title: string;
  subtitle?: string;
  onTap?: () => void;
  className?: string;
  allowTts?: boolean;
  /**
   * When set (on `/phonics`), uses the strict 1-time Montessori hybrid audio flow:
   * pure Buzzphonics phoneme clip once -> example word once via Web Speech TTS.
   */
  montessoriPhonics?: {
    phonicsKey: string;
    exampleWord: string;
  };
};

export type PhonicsVideoCardHandle = {
  play: () => void;
};

const springTransition = { type: "spring" as const, stiffness: 420, damping: 24 };

const PhonicsVideoCard = forwardRef<PhonicsVideoCardHandle, PhonicsVideoCardProps>(
  function PhonicsVideoCard(
    {
      media,
      fallbackWord,
      lottieUrl,
      title,
      subtitle,
      onTap,
      className = "",
      allowTts = true,
      montessoriPhonics,
    },
    ref,
  ) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [videoFailed, setVideoFailed] = useState(false);
    const [posterFailed, setPosterFailed] = useState(false);
    const videoSrc = media?.localVideoSrc ?? null;
    const posterSrc = media?.posterSrc ?? null;
    const { reducedMotion, frozen, bindVideo, onLoopOrEnded, loopCap } =
      useAnimationLoopController(videoSrc ?? undefined);
    const showVideo = Boolean(videoSrc) && !videoFailed && !reducedMotion;

    useEffect(() => {
      setVideoFailed(false);
      setPosterFailed(false);
      return () => {
        stopPhonicsVoice();
      };
    }, [videoSrc, posterSrc]);

    // Release media decoder buffer on unmount (single-player zero-memory-leak cleanup)
    useEffect(() => {
      const video = videoRef.current;
      return () => {
        stopPhonicsVoice();
        if (video) {
          video.pause();
          video.removeAttribute("src");
          video.load();
        }
      };
    }, []);

    useEffect(() => {
      if (!showVideo) return;
      if (videoRef.current) {
        videoRef.current.defaultMuted = true;
        videoRef.current.muted = true;
        videoRef.current.volume = 0;
      }
      return bindVideo(videoRef.current);
    }, [bindVideo, showVideo, videoSrc]);

    const playCard = () => {
      triggerHaptic(30);
      const video = videoRef.current;

      if (video) {
        // Keep video strictly muted so embedded video soundtrack never overlaps phonics audio/TTS
        video.defaultMuted = true;
        video.muted = true;
        video.volume = 0;
      }

      if (!reducedMotion && PHONICS_VIDEO_LOOPS_UNTIL_VOICE_ENDS && video && loopCap > 0) {
        video.loop = false;
        video.currentTime = 0;
        void video.play().catch(() => undefined);
      }

      stopKidsSpeech();
      stopPhonicsVoice();

      const stopVideoLoop = () => {
        if (!video || reducedMotion) return;
        video.loop = false;
        video.pause();
      };

      if (montessoriPhonics) {
        playMontessoriPhonics(
          montessoriPhonics.phonicsKey,
          montessoriPhonics.exampleWord,
          { onEnded: stopVideoLoop },
        );
      } else {
        const hasNativeAudio = Boolean(media?.localAudioSrc);
        playPhonicsVoice(
          media,
          { onEnded: stopVideoLoop },
          hasNativeAudio ? false : allowTts,
        );
      }
      onTap?.();
    };

    useImperativeHandle(ref, () => ({ play: playCard }));

    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.9 }}
        transition={springTransition}
        onClick={playCard}
        aria-label={
          montessoriPhonics
            ? `Play ${title} — ${montessoriPhonics.exampleWord}`
            : `Play ${media?.variation.elevenlabs_script ?? subtitle ?? title}`
        }
        className={`relative w-full overflow-hidden rounded-3xl border-4 border-white/90 bg-white/80 p-4 text-center shadow-2xl backdrop-blur-xl ${className}`}
      >
        <div className="relative mx-auto aspect-video w-full max-w-lg overflow-hidden rounded-2xl bg-violet-100">
          {showVideo ? (
            <video
              key={videoSrc!}
              ref={videoRef}
              src={videoSrc!}
              poster={posterSrc ?? undefined}
              muted
              playsInline
              autoPlay={!frozen}
              preload="auto"
              className="h-full w-full object-cover"
              onEnded={() => onLoopOrEnded(videoRef.current)}
              onError={() => {
                const code = videoRef.current?.error?.code;
                if (code === MediaError.MEDIA_ERR_ABORTED) return;
                setVideoFailed(true);
              }}
            />
          ) : posterSrc && !posterFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={posterSrc}
              alt={subtitle ?? fallbackWord}
              className={`h-full w-full object-cover ${
                reducedMotion ? "contrast-125" : ""
              }`}
              draggable={false}
              onError={() => setPosterFailed(true)}
            />
          ) : (
            <div
              className={`flex h-full items-center justify-center ${
                reducedMotion ? "contrast-125" : ""
              }`}
            >
              <Illustration
                word={fallbackWord}
                lottieUrl={reducedMotion ? null : lottieUrl}
                size="lg"
              />
            </div>
          )}

          <p
            className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 select-none text-5xl font-black tracking-wide text-yellow-300 sm:text-6xl"
            style={{
              WebkitTextStroke: "4px #111827",
              paintOrder: "stroke fill",
              textShadow: "0 2px 0 #111827",
            }}
            aria-hidden
          >
            {title}
          </p>
        </div>

        {subtitle && (
          <p className="mt-3 text-2xl font-bold text-purple-700">{subtitle}</p>
        )}
        <p className="mt-2 text-sm font-semibold text-slate-500">
          Tap to hear the sound
        </p>
      </motion.button>
    );
  },
);

export default PhonicsVideoCard;

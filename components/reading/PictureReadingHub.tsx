"use client";

import { useEffect, useState } from "react";
import {
  getCachedTopicsByLevel,
  loadCompletedReadingIds,
  loadTopicsByLevel,
  saveCompletedReadingIds,
  type ReadingLevel,
  type ReadingTopic,
} from "@/utils/readingTopics";
import ReadingLevelSelector from "@/components/reading/ReadingLevelSelector";
import ReadingTopicGrid from "@/components/reading/ReadingTopicGrid";
import PictureReader from "@/components/reading/PictureReader";
import { useActiveChild } from "@/hooks/useActiveChild";

type ViewStep = "levels" | "grid" | "reader";

export default function PictureReadingHub() {
  const { activeChild } = useActiveChild();
  const [step, setStep] = useState<ViewStep>("levels");
  const [selectedLevel, setSelectedLevel] = useState<ReadingLevel>(1);
  const [levelTopics, setLevelTopics] = useState<ReadingTopic[]>([]);
  const [loadingLevel, setLoadingLevel] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setCompletedIds(loadCompletedReadingIds());
  }, []);

  useEffect(() => {
    if (step === "levels") return;
    const cached = getCachedTopicsByLevel(selectedLevel);
    if (cached.length > 0) {
      setLevelTopics(cached);
      setLoadingLevel(false);
      return;
    }
    let cancelled = false;
    setLoadingLevel(true);
    void loadTopicsByLevel(selectedLevel)
      .then((topics) => {
        if (!cancelled) {
          setLevelTopics(topics);
          setLoadingLevel(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadingLevel(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedLevel, step]);

  const handleMarkCompleted = (topicId: string) => {
    setCompletedIds((prev) => {
      if (prev.has(topicId)) return prev;
      const next = new Set(prev);
      next.add(topicId);
      saveCompletedReadingIds(next);
      void loadTopicsByLevel(1).then((level1Topics) => {
        const level1Ids = level1Topics.map((t) => t.id);
        return import("@/utils/certificateMilestones").then(
          ({ checkAndTriggerReadingLevel1Certificate }) =>
            checkAndTriggerReadingLevel1Certificate(next, level1Ids, {
              childId: activeChild?.id,
              childName: activeChild?.nickname,
            }),
        );
      });
      return next;
    });
  };

  if (step === "levels") {
    return (
      <ReadingLevelSelector
        completedIds={completedIds}
        onSelectLevel={(lvl) => {
          setSelectedLevel(lvl);
          setCurrentIndex(0);
          const cached = getCachedTopicsByLevel(lvl);
          setLevelTopics(cached);
          setLoadingLevel(cached.length === 0);
          setStep("grid");
        }}
      />
    );
  }

  if (loadingLevel || levelTopics.length === 0) {
    return (
      <div className="flex min-h-[18rem] items-center justify-center rounded-3xl border-4 border-white/90 bg-white/80 p-8 text-center shadow-lg">
        <p className="text-lg font-extrabold text-slate-700">
          Loading Level {selectedLevel} picture stories...
        </p>
      </div>
    );
  }

  if (step === "grid") {
    return (
      <ReadingTopicGrid
        level={selectedLevel}
        topics={levelTopics}
        completedIds={completedIds}
        onBack={() => setStep("levels")}
        onSelectTopic={(idx) => {
          setCurrentIndex(idx);
          setStep("reader");
        }}
      />
    );
  }

  return (
    <PictureReader
      level={selectedLevel}
      topics={levelTopics}
      currentIndex={currentIndex}
      completedIds={completedIds}
      onChangeIndex={setCurrentIndex}
      onMarkCompleted={handleMarkCompleted}
      onBackToGrid={() => setStep("grid")}
      onBackToLevels={() => setStep("levels")}
    />
  );
}

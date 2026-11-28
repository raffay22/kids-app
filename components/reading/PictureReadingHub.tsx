"use client";

import { useEffect, useState } from "react";
import {
  getTopicsByLevel,
  loadCompletedReadingIds,
  saveCompletedReadingIds,
  type ReadingLevel,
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
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setCompletedIds(loadCompletedReadingIds());
  }, []);

  const handleMarkCompleted = (topicId: string) => {
    setCompletedIds((prev) => {
      if (prev.has(topicId)) return prev;
      const next = new Set(prev);
      next.add(topicId);
      saveCompletedReadingIds(next);
      const level1Ids = getTopicsByLevel(1).map((t) => t.id);
      void import("@/utils/certificateMilestones").then(
        ({ checkAndTriggerReadingLevel1Certificate }) =>
          checkAndTriggerReadingLevel1Certificate(next, level1Ids, {
            childId: activeChild?.id,
            childName: activeChild?.nickname,
          }),
      );
      return next;
    });
  };

  const levelTopics = getTopicsByLevel(selectedLevel);

  if (step === "levels") {
    return (
      <ReadingLevelSelector
        completedIds={completedIds}
        onSelectLevel={(lvl) => {
          setSelectedLevel(lvl);
          setCurrentIndex(0);
          setStep("grid");
        }}
      />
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

"use client";

import type { Task, TaskDependency } from "@task-tree/shared";
import type { ScoredItem, ScoringWeights } from "@task-tree/shared/src/lib/scoring";
import WeightSliders from "./WeightSliders";
import ScoringBreakdown from "./ScoringBreakdown";
import DeadlineTimeline from "./DeadlineTimeline";
import BlockedItems from "./BlockedItems";

interface DetailViewProps {
  items: ScoredItem[];
  blockedTasks: Task[];
  dependencies: Record<string, TaskDependency[]>;
  allTasks: Task[];
  onWeightsChange: (weights: ScoringWeights) => void;
}

export default function DetailView({
  items,
  blockedTasks,
  dependencies,
  allTasks,
  onWeightsChange,
}: DetailViewProps) {
  return (
    <div className="space-y-8">
      <WeightSliders onChange={onWeightsChange} />
      <ScoringBreakdown items={items} />
      <DeadlineTimeline items={items} />
      <BlockedItems
        blockedTasks={blockedTasks}
        dependencies={dependencies}
        allTasks={allTasks}
      />
    </div>
  );
}

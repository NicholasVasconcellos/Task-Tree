"use client";

import PriorityList from "./PriorityList";
import type { ScoredItem } from "@task-tree/shared/src/lib/scoring";

interface QuickViewProps {
  items: ScoredItem[];
}

export default function QuickView({ items }: QuickViewProps) {
  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">
        Your prioritized list of what to work on next.
      </p>
      <PriorityList items={items} />
    </div>
  );
}

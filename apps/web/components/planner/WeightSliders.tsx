"use client";

import { useState, useEffect, useCallback } from "react";
import type { ScoringWeights } from "@task-tree/shared";
import { DEFAULT_WEIGHTS } from "@task-tree/shared";

const STORAGE_KEY = "planner-weights";

interface WeightSlidersProps {
  onChange: (weights: ScoringWeights) => void;
}

function loadWeights(): ScoringWeights {
  if (typeof window === "undefined") return DEFAULT_WEIGHTS;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch (_e) {
    // ignore parse errors, fall back to defaults
  }
  return DEFAULT_WEIGHTS;
}

export default function WeightSliders({ onChange }: WeightSlidersProps) {
  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS);

  useEffect(() => {
    const loaded = loadWeights();
    setWeights(loaded);
    onChange(loaded);
  }, []);

  const handleChange = useCallback(
    (key: keyof ScoringWeights, value: number) => {
      setWeights((prev) => {
        const next = { ...prev, [key]: value };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        onChange(next);
        return next;
      });
    },
    [onChange],
  );

  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-3">
        Factor Weights
      </h3>
      <div className="space-y-4">
        {(["impact", "urgency", "effort"] as const).map((key) => (
          <div key={key} className="flex items-center gap-3">
            <label className="w-20 text-sm font-medium text-gray-700 capitalize">
              {key}
            </label>
            <input
              type="range"
              min="0.1"
              max="3"
              step="0.1"
              value={weights[key]}
              onChange={(e) => handleChange(key, parseFloat(e.target.value))}
              className="flex-1"
            />
            <span className="w-10 text-sm text-gray-600 text-right">
              {weights[key].toFixed(1)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

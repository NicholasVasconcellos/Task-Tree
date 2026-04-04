import type { UrgencyLevel } from "../types";

export interface ScoringWeights {
  impact: number;
  urgency: number;
  effort: number;
}

export interface ScoredItem {
  id: string;
  type: "task" | "project";
  title: string;
  impact_score: number;
  urgency: UrgencyLevel;
  urgencyFactor: number;
  effort: number;
  expected_hours: number | null;
  due_date: string | null;
  priority: number;
  tier: "high" | "medium" | "low";
}

export const DEFAULT_WEIGHTS: ScoringWeights = {
  impact: 1,
  urgency: 1,
  effort: 1,
};

const URGENCY_FACTOR_MAP: Record<UrgencyLevel, number> = {
  none: 0.5,
  low: 1,
  medium: 2,
  high: 3,
  critical: 5,
};

export function urgencyToFactor(level: UrgencyLevel): number {
  return URGENCY_FACTOR_MAP[level] ?? 1;
}

export function deadlineUrgency(dueDate: string | null): UrgencyLevel {
  if (!dueDate) return "none";
  const now = new Date();
  const due = new Date(dueDate);
  const daysUntil = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  if (daysUntil < 0) return "critical";
  if (daysUntil <= 1) return "critical";
  if (daysUntil <= 3) return "high";
  if (daysUntil <= 7) return "medium";
  if (daysUntil <= 14) return "low";
  return "none";
}

export function computePriority(
  impact: number,
  urgencyLevel: UrgencyLevel,
  expected_hours: number | null,
  weights: ScoringWeights = DEFAULT_WEIGHTS,
): number {
  const impactScore = impact || 5;
  const urgencyFac = urgencyToFactor(urgencyLevel);
  const effort = expected_hours && expected_hours > 0 ? expected_hours : 4;
  const effortFactor = Math.max(effort, 0.5);

  const priority =
    (impactScore * weights.impact * (urgencyFac * weights.urgency)) /
    (effortFactor * weights.effort);

  return Math.round(priority * 100) / 100;
}

export function getPriorityTier(score: number): "high" | "medium" | "low" {
  if (score >= 5) return "high";
  if (score >= 2) return "medium";
  return "low";
}

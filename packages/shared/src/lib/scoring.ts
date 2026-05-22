import type { UrgencyLevel, Project } from "../types";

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

// Project-level priority scoring — ported from the Flow prototype.

export interface ProjectScoringWeights {
  impact: number;
  urgency: number;
  effort: number;
  deadline: number;
}

export const DEFAULT_PROJECT_WEIGHTS: ProjectScoringWeights = {
  impact: 1,
  urgency: 1,
  effort: 1,
  deadline: 1,
};

// baseline deadline pressure — no date or far future
const BASELINE_PRESSURE = 0.6;

// Deadline pressure multiplier: ~0.6 (far/no date) to 3.0 (overdue).
export function deadlinePressure(iso: string | null): number {
  if (!iso) return BASELINE_PRESSURE;
  const days = (new Date(iso).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24);
  // unparseable date → baseline
  if (Number.isNaN(days)) return BASELINE_PRESSURE;
  if (days < 0) return 3.0;   // overdue
  if (days <= 7) return 2.5;  // this week
  if (days <= 30) return 1.6; // this month
  if (days <= 60) return 1.1;
  if (days <= 120) return 0.85;
  return BASELINE_PRESSURE;   // far future
}

// Composite project priority score; higher = more urgent to work on.
export function computeProjectPriority(
  p: Pick<Project, "impact" | "urgency_score" | "effort_score" | "target_date">,
  weights: ProjectScoringWeights = DEFAULT_PROJECT_WEIGHTS,
): number {
  const impact   = (p.impact        || 1) * weights.impact;
  const urgency  = (p.urgency_score || 1) * weights.urgency;
  const deadline = deadlinePressure(p.target_date) * weights.deadline;
  const effort   = Math.max(0.5, (p.effort_score || 1) * weights.effort);
  return Math.round((impact * urgency * deadline) / effort * 100) / 100;
}

// Maps a numeric project priority score to a tier label.
export function projectPriorityTier(score: number): "high" | "medium" | "low" {
  if (score >= 12) return "high";
  if (score >= 4) return "medium";
  return "low";
}

"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { getTasks, getTaskDependencies } from "@task-tree/shared/src/queries/tasks";
import { getProjects } from "@task-tree/shared/src/queries/projects";
import type { Task, TaskDependency, Project } from "@task-tree/shared";
import {
  computePriority,
  deadlineUrgency,
  urgencyToFactor,
  DEFAULT_WEIGHTS,
} from "@task-tree/shared/src/lib/scoring";
import type { ScoredItem, ScoringWeights } from "@task-tree/shared/src/lib/scoring";
import QuickView from "../../components/planner/QuickView";
import DetailView from "../../components/planner/DetailView";

type ViewMode = "quick" | "detail";

function PlannerContent() {
  const [viewMode, setViewMode] = useState<ViewMode>("quick");
  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [dependencies, setDependencies] = useState<
    Record<string, TaskDependency[]>
  >({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [fetchedTasks, fetchedProjects] = await Promise.all([
          getTasks(),
          getProjects(),
        ]);
        setTasks(fetchedTasks);
        setProjects(fetchedProjects);

        const blockedTasks = fetchedTasks.filter(
          (t) => t.status === "blocked",
        );
        const depsMap: Record<string, TaskDependency[]> = {};
        await Promise.all(
          blockedTasks.map(async (t) => {
            depsMap[t.id] = await getTaskDependencies(t.id);
          }),
        );
        setDependencies(depsMap);
      } catch (err) {
        console.error("Failed to load planner data:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleWeightsChange = useCallback((w: ScoringWeights) => {
    setWeights(w);
  }, []);

  const activeTasks = tasks.filter(
    (t) => t.status !== "archived" && t.status !== "complete",
  );
  const activeProjects = projects.filter(
    (p) => p.status !== "archived" && p.status !== "complete",
  );

  const scoredItems: ScoredItem[] = [
    ...activeTasks.map((t) => {
      const urg = t.urgency !== "none" ? t.urgency : deadlineUrgency(t.due_date);
      return {
        id: t.id,
        type: "task" as const,
        title: t.title,
        impact_score: 5,
        urgency: urg,
        urgencyFactor: urgencyToFactor(urg),
        effort: t.expected_hours ?? 4,
        expected_hours: t.expected_hours,
        due_date: t.due_date,
        priority: computePriority(5, urg, t.expected_hours, weights),
        tier: "medium" as const,
      };
    }),
    ...activeProjects.map((p) => {
      const urg = deadlineUrgency(p.target_date);
      return {
        id: p.id,
        type: "project" as const,
        title: p.name,
        impact_score: 5,
        urgency: urg,
        urgencyFactor: urgencyToFactor(urg),
        effort: p.expected_hours ?? 4,
        expected_hours: p.expected_hours,
        due_date: p.target_date,
        priority: computePriority(5, urg, p.expected_hours, weights),
        tier: "medium" as const,
      };
    }),
  ];

  const blockedTasks = tasks.filter((t) => t.status === "blocked");

  if (loading) {
    return <p className="text-gray-500">Loading planner...</p>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Planner</h1>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode("quick")}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
              viewMode === "quick"
                ? "bg-white shadow text-gray-900"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Quick View
          </button>
          <button
            onClick={() => setViewMode("detail")}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
              viewMode === "detail"
                ? "bg-white shadow text-gray-900"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Detail View
          </button>
        </div>
      </div>

      {viewMode === "quick" ? (
        <QuickView items={scoredItems} />
      ) : (
        <DetailView
          items={scoredItems}
          blockedTasks={blockedTasks}
          dependencies={dependencies}
          allTasks={tasks}
          onWeightsChange={handleWeightsChange}
        />
      )}
    </div>
  );
}

export default function PlannerPage() {
  return (
    <Suspense fallback={<p className="text-gray-500">Loading...</p>}>
      <PlannerContent />
    </Suspense>
  );
}

"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import {
  getTasks,
  getTaskDependencies,
  getProjects,
  computePriority,
  deadlineUrgency,
  urgencyToFactor,
  DEFAULT_WEIGHTS,
} from "@task-tree/shared";
import type {
  Task,
  TaskDependency,
  Project,
  ScoredItem,
  ScoringWeights,
} from "@task-tree/shared";
import QuickView from "../../components/planner/QuickView";
import DetailView from "../../components/planner/DetailView";
import ReplanButton from "../../components/planner/ReplanButton";
import AISuggestionCard from "../../components/planner/AISuggestionCard";
import PlanningSummary from "../../components/planner/PlanningSummary";

type ViewMode = "quick" | "detail";

interface Suggestion {
  type: string;
  title: string;
  description: string;
  targetId?: string;
  impact: "high" | "medium" | "low";
}

function PlannerContent() {
  const [viewMode, setViewMode] = useState<ViewMode>("quick");
  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [dependencies, setDependencies] = useState<
    Record<string, TaskDependency[]>
  >({});
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [planningSummary, setPlanningSummary] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Trigger prioritizer on page load
  useEffect(() => {
    async function load() {
      try {
        const [fetchedTasks, fetchedProjects] = await Promise.all([
          getTasks(),
          getProjects(),
        ]);
        setTasks(fetchedTasks);
        setProjects(fetchedProjects);

        const blockedTasks = fetchedTasks.filter((t) => t.status === "blocked");
        const depsMap: Record<string, TaskDependency[]> = {};
        await Promise.all(
          blockedTasks.map(async (t) => {
            depsMap[t.id] = await getTaskDependencies(t.id);
          }),
        );
        setDependencies(depsMap);

        // Trigger prioritizer on load
        try {
          await fetch("/api/ai/prioritize", { method: "POST" });
        } catch {
          // Prioritizer is best-effort on load
        }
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

  async function handleReplan() {
    setAiLoading(true);
    try {
      const [prioritizeRes, planRes] = await Promise.all([
        fetch("/api/ai/prioritize", { method: "POST" }),
        fetch("/api/ai/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }),
      ]);

      if (planRes.ok) {
        const planData = await planRes.json();
        setSuggestions(planData.suggestions || []);
        setPlanningSummary(planData.summary || "");
      }

      if (prioritizeRes.ok) {
        // Refresh data after prioritization
        const [fetchedTasks, fetchedProjects] = await Promise.all([
          getTasks(),
          getProjects(),
        ]);
        setTasks(fetchedTasks);
        setProjects(fetchedProjects);
      }
    } catch (err) {
      console.error("Re-plan failed:", err);
    } finally {
      setAiLoading(false);
    }
  }

  function handleAcceptSuggestion(suggestion: Suggestion) {
    setSuggestions((prev) =>
      prev.filter((s) => s.title !== suggestion.title),
    );
  }

  function handleDismissSuggestion(suggestion: Suggestion) {
    setSuggestions((prev) =>
      prev.filter((s) => s.title !== suggestion.title),
    );
  }

  const activeTasks = tasks.filter(
    (t) => t.status !== "archived" && t.status !== "complete",
  );
  const activeProjects = projects.filter(
    (p) => p.status !== "archived" && p.status !== "complete",
  );

  const scoredItems: ScoredItem[] = [
    ...activeTasks.map((t) => {
      const urg =
        t.urgency !== "none" ? t.urgency : deadlineUrgency(t.due_date);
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
        <div className="flex items-center gap-3">
          <ReplanButton onReplan={handleReplan} />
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
      </div>

      {planningSummary && <PlanningSummary summary={planningSummary} />}

      {suggestions.length > 0 && (
        <div className="space-y-3 my-6">
          <h3 className="text-sm font-semibold text-gray-700">
            AI Suggestions
          </h3>
          {suggestions.map((suggestion, i) => (
            <AISuggestionCard
              key={`${suggestion.title}-${i}`}
              suggestion={suggestion}
              onAccept={handleAcceptSuggestion}
              onDismiss={handleDismissSuggestion}
            />
          ))}
        </div>
      )}

      {aiLoading && (
        <p className="text-sm text-indigo-600 mb-4">
          AI is analyzing your work...
        </p>
      )}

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

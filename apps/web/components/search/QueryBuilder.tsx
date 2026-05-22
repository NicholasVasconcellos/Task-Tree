"use client";

import { useState } from "react";
import type {
  FilterCondition,
  FilterLogic,
  SearchResponse,
} from "@task-tree/shared";
import { executeFilter } from "@task-tree/shared";
import ConditionRow from "./ConditionRow";

interface QueryBuilderProps {
  onResults: (results: SearchResponse | null) => void;
  onLoading: (loading: boolean) => void;
  conditions: FilterCondition[];
  setConditions: (conditions: FilterCondition[]) => void;
  logic: FilterLogic;
  setLogic: (logic: FilterLogic) => void;
}

function makeEmptyCondition(): FilterCondition {
  return { field: "title", operator: "contains", value: "" };
}

export default function QueryBuilder({
  onResults,
  onLoading,
  conditions,
  setConditions,
  logic,
  setLogic,
}: QueryBuilderProps) {
  const [error, setError] = useState<string | null>(null);

  const addCondition = () => {
    setConditions([...conditions, makeEmptyCondition()]);
  };

  const removeCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  const updateCondition = (index: number, updated: FilterCondition) => {
    const next = [...conditions];
    next[index] = updated;
    setConditions(next);
  };

  const runQuery = async () => {
    if (conditions.length === 0) return;
    setError(null);
    onLoading(true);
    try {
      const results = await executeFilter(conditions, logic);
      onResults(results);
    } catch (err) {
      setError("Failed to execute query");
      onResults(null);
    } finally {
      onLoading(false);
    }
  };

  return (
    <div className="rounded-lg border border-rule bg-paper p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium text-ink">Query Builder</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-ink-mute">Combine with:</span>
          <select
            className="rounded border border-rule bg-paper text-ink px-2 py-1 text-xs"
            value={logic}
            onChange={(e) => setLogic(e.target.value as FilterLogic)}
          >
            <option value="AND">AND</option>
            <option value="OR">OR</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        {conditions.map((condition, index) => (
          <ConditionRow
            key={index}
            condition={condition}
            onChange={(updated) => updateCondition(index, updated)}
            onRemove={() => removeCondition(index)}
          />
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          onClick={addCondition}
          className="rounded bg-panel px-3 py-1.5 text-sm text-ink hover:opacity-80"
        >
          Add Condition
        </button>
        {conditions.length > 0 && (
          <button
            onClick={runQuery}
            className="rounded bg-accent px-3 py-1.5 text-sm text-white hover:opacity-90"
          >
            Run Query
          </button>
        )}
      </div>

      {error && <p className="mt-2 text-sm text-warn">{error}</p>}
    </div>
  );
}

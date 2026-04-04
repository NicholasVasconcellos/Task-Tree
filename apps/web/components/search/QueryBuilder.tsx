"use client";

import { useState } from "react";
import type {
  FilterCondition,
  FilterLogic,
  SearchResponse,
} from "@task-tree/shared/src/lib/search";
import { executeFilter } from "@task-tree/shared/src/lib/search";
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
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">Query Builder</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Combine with:</span>
          <select
            className="rounded border border-gray-300 px-2 py-1 text-xs"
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
          className="rounded bg-gray-100 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-200"
        >
          Add Condition
        </button>
        {conditions.length > 0 && (
          <button
            onClick={runQuery}
            className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
          >
            Run Query
          </button>
        )}
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}

"use client";

import type { FilterCondition, FilterOperator } from "@task-tree/shared";

const OPERATORS: { value: FilterOperator; label: string }[] = [
  { value: "equals", label: "Equals" },
  { value: "not_equals", label: "Not Equals" },
  { value: "contains", label: "Contains" },
  { value: "greater_than", label: "Greater Than" },
  { value: "less_than", label: "Less Than" },
  { value: "is_empty", label: "Is Empty" },
  { value: "is_not_empty", label: "Is Not Empty" },
  { value: "between", label: "Between" },
];

const FIELDS = [
  { value: "title", label: "Title" },
  { value: "name", label: "Name" },
  { value: "description", label: "Description" },
  { value: "status", label: "Status" },
  { value: "stage", label: "Stage" },
  { value: "urgency", label: "Urgency" },
  { value: "progress", label: "Progress" },
  { value: "created_at", label: "Created At" },
  { value: "updated_at", label: "Updated At" },
  { value: "due_date", label: "Due Date" },
  { value: "start_date", label: "Start Date" },
];

interface ConditionRowProps {
  condition: FilterCondition;
  onChange: (updated: FilterCondition) => void;
  onRemove: () => void;
}

export default function ConditionRow({
  condition,
  onChange,
  onRemove,
}: ConditionRowProps) {
  const needsValue =
    condition.operator !== "is_empty" && condition.operator !== "is_not_empty";

  return (
    <div className="flex items-center gap-2">
      {/* Field selector */}
      <select
        className="rounded border border-rule bg-paper text-ink px-2 py-1.5 text-sm"
        value={condition.field}
        onChange={(e) => onChange({ ...condition, field: e.target.value })}
      >
        {FIELDS.map((f) => (
          <option key={f.value} value={f.value}>
            {f.label}
          </option>
        ))}
      </select>

      {/* Operator selector */}
      <select
        className="rounded border border-rule bg-paper text-ink px-2 py-1.5 text-sm"
        value={condition.operator}
        onChange={(e) =>
          onChange({
            ...condition,
            operator: e.target.value as FilterOperator,
          })
        }
      >
        {OPERATORS.map((op) => (
          <option key={op.value} value={op.value}>
            {op.label}
          </option>
        ))}
      </select>

      {/* Value input */}
      {needsValue && (
        <input
          type="text"
          className="rounded border border-rule bg-paper text-ink px-2 py-1.5 text-sm"
          placeholder="Value"
          value={condition.value}
          onChange={(e) => onChange({ ...condition, value: e.target.value })}
        />
      )}

      {/* Between second value */}
      {condition.operator === "between" && (
        <input
          type="text"
          className="rounded border border-rule bg-paper text-ink px-2 py-1.5 text-sm"
          placeholder="To Value"
          value={condition.valueTo ?? ""}
          onChange={(e) => onChange({ ...condition, valueTo: e.target.value })}
        />
      )}

      {/* Remove button */}
      <button
        onClick={onRemove}
        className="rounded px-2 py-1 text-sm text-warn hover:opacity-80"
        title="Remove condition"
      >
        Remove
      </button>
    </div>
  );
}

"use client";

import type { ActorType, ObjectType } from "@task-tree/shared";

export interface ActivityFilterValues {
  actor?: ActorType;
  objectType?: ObjectType;
  actionType?: string;
  startDate?: string;
  endDate?: string;
}

interface ActivityFiltersProps {
  filters: ActivityFilterValues;
  onChange: (filters: ActivityFilterValues) => void;
}

const actorOptions: { label: string; value: ActorType | "" }[] = [
  { label: "All Actors", value: "" },
  { label: "User", value: "user" },
  { label: "AI", value: "ai" },
];

const objectTypeOptions: { label: string; value: ObjectType | "" }[] = [
  { label: "All Types", value: "" },
  { label: "Idea", value: "idea" },
  { label: "Project", value: "project" },
  { label: "Task", value: "task" },
  { label: "Milestone", value: "milestone" },
];

const actionTypeOptions = [
  { label: "All Actions", value: "" },
  { label: "Create", value: "create" },
  { label: "Update", value: "update" },
  { label: "Archive", value: "archive" },
  { label: "Delete", value: "delete" },
];

export default function ActivityFilters({
  filters,
  onChange,
}: ActivityFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-4">
      <select
        value={filters.actor ?? ""}
        onChange={(e) =>
          onChange({
            ...filters,
            actor: (e.target.value as ActorType) || undefined,
          })
        }
        className="border rounded px-2 py-1.5 text-sm text-gray-700"
      >
        {actorOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        value={filters.objectType ?? ""}
        onChange={(e) =>
          onChange({
            ...filters,
            objectType: (e.target.value as ObjectType) || undefined,
          })
        }
        className="border rounded px-2 py-1.5 text-sm text-gray-700"
      >
        {objectTypeOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        value={filters.actionType ?? ""}
        onChange={(e) =>
          onChange({
            ...filters,
            actionType: e.target.value || undefined,
          })
        }
        className="border rounded px-2 py-1.5 text-sm text-gray-700"
      >
        {actionTypeOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <input
        type="date"
        value={filters.startDate ?? ""}
        onChange={(e) =>
          onChange({
            ...filters,
            startDate: e.target.value || undefined,
          })
        }
        className="border rounded px-2 py-1.5 text-sm text-gray-700"
        placeholder="From date"
      />

      <input
        type="date"
        value={filters.endDate ?? ""}
        onChange={(e) =>
          onChange({
            ...filters,
            endDate: e.target.value || undefined,
          })
        }
        className="border rounded px-2 py-1.5 text-sm text-gray-700"
        placeholder="To date"
      />
    </div>
  );
}

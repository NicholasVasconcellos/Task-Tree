"use client";

import { useState, useEffect } from "react";
import type {
  FilterCondition,
  FilterLogic,
  SavedFilter,
} from "@task-tree/shared/src/lib/search";

const STORAGE_KEY = "task-tree-saved-filters";

interface SavedFiltersProps {
  currentConditions: FilterCondition[];
  currentLogic: FilterLogic;
  onLoad: (conditions: FilterCondition[], logic: FilterLogic) => void;
}

function loadFiltersFromStorage(): SavedFilter[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFiltersToStorage(filters: SavedFilter[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
}

export default function SavedFilters({
  currentConditions,
  currentLogic,
  onLoad,
}: SavedFiltersProps) {
  const [filters, setFilters] = useState<SavedFilter[]>([]);
  const [saveName, setSaveName] = useState("");
  const [showSave, setShowSave] = useState(false);

  useEffect(() => {
    setFilters(loadFiltersFromStorage());
  }, []);

  const handleSave = () => {
    if (!saveName.trim() || currentConditions.length === 0) return;
    const newFilter: SavedFilter = {
      id: Date.now().toString(),
      name: saveName.trim(),
      conditions: currentConditions,
      logic: currentLogic,
    };
    const updated = [...filters, newFilter];
    setFilters(updated);
    saveFiltersToStorage(updated);
    setSaveName("");
    setShowSave(false);
  };

  const handleSelect = (filter: SavedFilter) => {
    onLoad(filter.conditions, filter.logic);
  };

  const handleDelete = (id: string) => {
    const updated = filters.filter((f) => f.id !== id);
    setFilters(updated);
    saveFiltersToStorage(updated);
  };

  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700">Saved Filters</h3>
        {currentConditions.length > 0 && (
          <button
            onClick={() => setShowSave(!showSave)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Save Current
          </button>
        )}
      </div>

      {showSave && (
        <div className="mb-3 flex items-center gap-2">
          <input
            type="text"
            className="flex-1 rounded border border-gray-300 px-2 py-1.5 text-sm"
            placeholder="Filter name"
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
          />
          <button
            onClick={handleSave}
            className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      )}

      {filters.length === 0 ? (
        <p className="text-sm text-gray-400">No saved filters yet.</p>
      ) : (
        <div className="space-y-1">
          {filters.map((filter) => (
            <div
              key={filter.id}
              className="flex items-center justify-between rounded px-2 py-1.5 hover:bg-gray-50"
            >
              <button
                onClick={() => handleSelect(filter)}
                className="text-sm text-gray-700 hover:text-blue-600"
              >
                {filter.name}
              </button>
              <button
                onClick={() => handleDelete(filter.id)}
                className="text-xs text-red-500 hover:text-red-700"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

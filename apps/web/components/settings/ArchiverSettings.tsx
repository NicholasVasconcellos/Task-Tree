"use client";

import { useState } from "react";
import CleanUpButton from "@/components/ai/CleanUpButton";
import ArchiveSuggestions from "@/components/ai/ArchiveSuggestions";
import type { ArchiveSuggestion } from "@task-tree/shared/ai/archiver";

interface ArchiverConfig {
  completedThresholdDays: number;
  staleIdeaThresholdDays: number;
  staleTaskThresholdDays: number;
  weeklyScheduleEnabled: boolean;
}

const DEFAULT_CONFIG: ArchiverConfig = {
  completedThresholdDays: 30,
  staleIdeaThresholdDays: 90,
  staleTaskThresholdDays: 60,
  weeklyScheduleEnabled: false,
};

function loadConfig(): ArchiverConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const stored = localStorage.getItem("archiver_settings");
    if (stored) return { ...DEFAULT_CONFIG, ...JSON.parse(stored) };
  } catch {
    // ignore
  }
  return DEFAULT_CONFIG;
}

function saveConfig(config: ArchiverConfig) {
  if (typeof window === "undefined") return;
  localStorage.setItem("archiver_settings", JSON.stringify(config));
}

export default function ArchiverSettings() {
  const [config, setConfig] = useState<ArchiverConfig>(loadConfig);
  const [suggestions, setSuggestions] = useState<ArchiveSuggestion[]>([]);

  function updateConfig(partial: Partial<ArchiverConfig>) {
    setConfig((prev) => {
      const next = { ...prev, ...partial };
      saveConfig(next);
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-ink">
          Archiver Settings
        </h3>
        <p className="text-sm text-ink-dim mt-1">
          Configure thresholds for automatic archive suggestions.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink">
            Completed items threshold (days)
          </label>
          <input
            type="number"
            min={1}
            value={config.completedThresholdDays}
            onChange={(e) =>
              updateConfig({
                completedThresholdDays: parseInt(e.target.value) || 30,
              })
            }
            className="mt-1 block w-24 rounded-md border border-rule bg-paper text-ink px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-ink-mute">
            Suggest archiving completed projects/tasks after this many days.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink">
            Stale ideas threshold (days)
          </label>
          <input
            type="number"
            min={1}
            value={config.staleIdeaThresholdDays}
            onChange={(e) =>
              updateConfig({
                staleIdeaThresholdDays: parseInt(e.target.value) || 90,
              })
            }
            className="mt-1 block w-24 rounded-md border border-rule bg-paper text-ink px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-ink-mute">
            Suggest archiving unprocessed ideas after this many days.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink">
            Stale tasks threshold (days)
          </label>
          <input
            type="number"
            min={1}
            value={config.staleTaskThresholdDays}
            onChange={(e) =>
              updateConfig({
                staleTaskThresholdDays: parseInt(e.target.value) || 60,
              })
            }
            className="mt-1 block w-24 rounded-md border border-rule bg-paper text-ink px-3 py-2 text-sm"
          />
          <p className="mt-1 text-xs text-ink-mute">
            Suggest archiving tasks with no updates after this many days.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="weekly-schedule"
            checked={config.weeklyScheduleEnabled}
            onChange={(e) =>
              updateConfig({ weeklyScheduleEnabled: e.target.checked })
            }
            className="h-4 w-4 rounded border-rule"
          />
          <label
            htmlFor="weekly-schedule"
            className="text-sm font-medium text-ink"
          >
            Run weekly schedule automatically
          </label>
        </div>
      </div>

      <div className="border-t border-rule pt-4">
        <CleanUpButton onSuggestions={setSuggestions} />
      </div>

      {suggestions.length > 0 && (
        <div className="border-t border-rule pt-4">
          <ArchiveSuggestions suggestions={suggestions} />
        </div>
      )}
    </div>
  );
}

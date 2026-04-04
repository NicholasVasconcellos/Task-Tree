"use client";

import { useEffect, useState } from "react";
import {
  getNotificationSettings,
  upsertNotificationSettings,
} from "@task-tree/shared/src/queries/notifications";

const DEADLINE_DAY_OPTIONS = [1, 3, 7];

export default function NotificationSettings() {
  const [pushEnabled, setPushEnabled] = useState(true);
  const [inAppEnabled, setInAppEnabled] = useState(true);
  const [deadlineDays, setDeadlineDays] = useState<number[]>([1, 3, 7]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const settings = await getNotificationSettings();
        if (settings) {
          setPushEnabled(settings.push_enabled);
          setInAppEnabled(settings.inapp_enabled);
          setDeadlineDays(settings.deadline_days);
        }
      } catch {
        // use defaults
      }
    }
    loadSettings();
  }, []);

  const saveSettings = async (updates: Record<string, unknown>) => {
    setSaving(true);
    try {
      await upsertNotificationSettings(updates);
    } catch {
      // silently ignore
    } finally {
      setSaving(false);
    }
  };

  const togglePush = () => {
    const next = !pushEnabled;
    setPushEnabled(next);
    saveSettings({ push_enabled: next });
  };

  const toggleInApp = () => {
    const next = !inAppEnabled;
    setInAppEnabled(next);
    saveSettings({ inapp_enabled: next });
  };

  const toggleDeadlineDay = (day: number) => {
    const next = deadlineDays.includes(day)
      ? deadlineDays.filter((d) => d !== day)
      : [...deadlineDays, day];
    setDeadlineDays(next);
    saveSettings({ deadline_days: next });
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Notification Settings</h3>

      <div className="space-y-4">
        <label className="flex items-center justify-between">
          <span>Push notifications</span>
          <input
            type="checkbox"
            checked={pushEnabled}
            onChange={togglePush}
            className="toggle"
          />
        </label>

        <label className="flex items-center justify-between">
          <span>In-app notifications</span>
          <input
            type="checkbox"
            checked={inAppEnabled}
            onChange={toggleInApp}
            className="toggle"
          />
        </label>
      </div>

      <div>
        <p className="text-sm font-medium mb-2">
          Deadline warning days
        </p>
        <div className="flex gap-4">
          {DEADLINE_DAY_OPTIONS.map((day) => (
            <label key={day} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={deadlineDays.includes(day)}
                onChange={() => toggleDeadlineDay(day)}
              />
              <span>{day} day{day !== 1 ? "s" : ""}</span>
            </label>
          ))}
        </div>
      </div>

      {saving && (
        <p className="text-sm text-gray-500">Saving...</p>
      )}
    </div>
  );
}

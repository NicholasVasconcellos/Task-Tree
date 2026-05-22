"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";

// Maps OAuth callback error codes to user-facing text
const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  oauth_denied: "Google account access was denied. Please try again.",
  oauth_failed: "Couldn't connect your Google account. Please try again.",
};

interface CalendarSettingsState {
  connected: boolean;
  calendarId: string;
  workingHoursStart: number;
  workingHoursEnd: number;
  autoSchedule: boolean;
}

const STORAGE_KEY = "calendar-settings";

function loadSettings(): CalendarSettingsState {
  if (typeof window === "undefined") {
    return {
      connected: false,
      calendarId: "primary",
      workingHoursStart: 9,
      workingHoursEnd: 17,
      autoSchedule: false,
    };
  }
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    connected: false,
    calendarId: "primary",
    workingHoursStart: 9,
    workingHoursEnd: 17,
    autoSchedule: false,
  };
}

export default function CalendarSettings() {
  const [settings, setSettings] = useState<CalendarSettingsState>(loadSettings);
  const searchParams = useSearchParams();
  const [notice, setNotice] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  // Surface OAuth callback outcome passed back as redirect params
  useEffect(() => {
    const error = searchParams.get("error");
    if (error) {
      setNotice({
        kind: "error",
        text:
          OAUTH_ERROR_MESSAGES[error] ??
          "Something went wrong connecting Google.",
      });
    } else if (searchParams.get("connected") === "google") {
      setNotice({ kind: "success", text: "Google account connected." });
      setSettings((prev) => ({ ...prev, connected: true }));
    }
  }, [searchParams]);

  function handleConnect() {
    // Redirect to Google OAuth flow
    window.location.href = "/api/integrations/google/callback?action=connect";
  }

  function handleDisconnect() {
    setSettings((prev) => ({ ...prev, connected: false }));
    fetch("/api/integrations/google/calendar?action=disconnect", {
      method: "GET",
    });
  }

  function updateSetting<K extends keyof CalendarSettingsState>(
    key: K,
    value: CalendarSettingsState[K],
  ) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold">Google Calendar Integration</h2>

      {notice && (
        <div
          className={`rounded-md px-3 py-2 text-sm ${
            notice.kind === "error"
              ? "bg-warn/10 text-warn"
              : "bg-check/10 text-check"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Connect / Disconnect */}
      <div className="rounded border border-rule bg-panel p-4">
        <h3 className="font-medium">Google Account</h3>
        {settings.connected ? (
          <div className="mt-2 flex items-center gap-3">
            <span className="text-sm text-check">Connected</span>
            <button
              onClick={handleDisconnect}
              className="rounded bg-warn/10 px-3 py-1 text-sm text-warn hover:bg-warn/20"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button
            onClick={handleConnect}
            className="mt-2 rounded bg-accent px-4 py-2 text-white hover:opacity-90"
          >
            Connect Google Account
          </button>
        )}
      </div>

      {/* Calendar Selection */}
      <div className="rounded border border-rule bg-panel p-4">
        <h3 className="font-medium">Calendar Selection</h3>
        <p className="text-sm text-ink-dim">
          Select which calendar to use for scheduling
        </p>
        <select
          value={settings.calendarId}
          onChange={(e) => updateSetting("calendarId", e.target.value)}
          className="mt-2 rounded border border-rule bg-paper text-ink px-3 py-1"
        >
          <option value="primary">Primary Calendar</option>
          <option value="work">Work Calendar</option>
        </select>
      </div>

      {/* Working Hours */}
      <div className="rounded border border-rule bg-panel p-4">
        <h3 className="font-medium">Working Hours</h3>
        <p className="text-sm text-ink-dim">
          Schedule tasks only during these hours
        </p>
        <div className="mt-2 flex items-center gap-2">
          <label className="text-sm">From</label>
          <select
            value={settings.workingHoursStart}
            onChange={(e) =>
              updateSetting("workingHoursStart", Number(e.target.value))
            }
            className="rounded border border-rule bg-paper text-ink px-2 py-1"
          >
            {Array.from({ length: 24 }, (_, i) => (
              <option key={i} value={i}>
                {i.toString().padStart(2, "0")}:00
              </option>
            ))}
          </select>
          <label className="text-sm">to</label>
          <select
            value={settings.workingHoursEnd}
            onChange={(e) =>
              updateSetting("workingHoursEnd", Number(e.target.value))
            }
            className="rounded border border-rule bg-paper text-ink px-2 py-1"
          >
            {Array.from({ length: 24 }, (_, i) => (
              <option key={i} value={i}>
                {i.toString().padStart(2, "0")}:00
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Auto-Schedule Toggle */}
      <div className="rounded border border-rule bg-panel p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium">Auto-Schedule</h3>
            <p className="text-sm text-ink-dim">
              Automatically schedule high-priority tasks on your calendar
            </p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              checked={settings.autoSchedule}
              onChange={(e) => updateSetting("autoSchedule", e.target.checked)}
              className="peer sr-only"
            />
            <div className="peer h-6 w-11 rounded-full bg-ink-mute after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-rule after:bg-white after:transition-all after:content-[''] peer-checked:bg-accent peer-checked:after:translate-x-full peer-focus:outline-none"></div>
          </label>
        </div>
      </div>
    </div>
  );
}

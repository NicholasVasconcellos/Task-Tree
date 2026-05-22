import { Suspense } from "react";
import CalendarSettings from "@/components/settings/CalendarSettings";

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
      <Suspense>
        <CalendarSettings />
      </Suspense>
    </div>
  );
}

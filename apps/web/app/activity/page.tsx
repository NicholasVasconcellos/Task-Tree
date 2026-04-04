"use client";

import { Suspense } from "react";
import ActivityFeed from "@/components/activity/ActivityFeed";

function ActivityContent() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Activity</h1>
      </div>
      <ActivityFeed />
    </div>
  );
}

export default function ActivityPage() {
  return (
    <Suspense fallback={<p className="text-gray-500 text-sm">Loading...</p>}>
      <ActivityContent />
    </Suspense>
  );
}

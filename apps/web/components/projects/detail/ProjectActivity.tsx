"use client";

import ActivityFeed from "@/components/activity/ActivityFeed";

interface ProjectActivityProps {
  projectId: string;
}

export default function ProjectActivity({
  projectId,
}: ProjectActivityProps) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Activity</h2>
      <ActivityFeed objectId={projectId} objectType="project" />
    </div>
  );
}

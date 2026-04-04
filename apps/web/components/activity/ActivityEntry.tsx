"use client";

import Link from "next/link";
import type { ActivityLogEntry } from "@task-tree/shared";
import DiffViewer from "./DiffViewer";

interface ActivityEntryProps {
  entry: ActivityLogEntry;
}

function getObjectHref(objectType: string, objectId: string): string {
  switch (objectType) {
    case "project":
      return `/projects/${objectId}`;
    case "task":
      return `/tasks/${objectId}`;
    case "idea":
      return `/ideas/${objectId}`;
    case "milestone":
      return `/projects`;
    default:
      return "#";
  }
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString();
}

function ActorBadge({ actor, actorName }: { actor: string; actorName: string | null }) {
  const isAi = actor === "ai";
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
        isAi
          ? "bg-purple-100 text-purple-800"
          : "bg-blue-100 text-blue-800"
      }`}
    >
      {actorName ?? actor}
    </span>
  );
}

export default function ActivityEntry({ entry }: ActivityEntryProps) {
  const href = getObjectHref(entry.object_type, entry.object_id);

  return (
    <div className="border-b py-3">
      <div className="flex items-center gap-3 flex-wrap">
        <ActorBadge actor={entry.actor} actorName={entry.actor_name} />
        <span className="text-sm font-medium text-gray-900">
          {entry.action}
        </span>
        <span className="text-sm text-gray-500">{entry.object_type}</span>
        <Link
          href={href}
          className="text-sm text-blue-600 hover:underline truncate"
        >
          {entry.object_id}
        </Link>
        <span className="text-xs text-gray-400 ml-auto">
          {formatTimestamp(entry.created_at)}
        </span>
      </div>

      <DiffViewer
        diff={
          entry.diff as Record<
            string,
            { before: unknown; after: unknown }
          > | null
        }
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import type { Update, ObjectType } from "@task-tree/shared";
import { getUpdates, createUpdate } from "@task-tree/shared";
import { useEffect } from "react";

interface ProjectUpdatesProps {
  projectId: string;
}

export default function ProjectUpdates({ projectId }: ProjectUpdatesProps) {
  const [updates, setUpdates] = useState<Update[]>([]);
  const [body, setBody] = useState("");
  const parentType: ObjectType = "project";

  useEffect(() => {
    getUpdates(projectId, parentType)
      .then(setUpdates)
      .catch(() => setUpdates([]));
  }, [projectId]);

  async function handleAdd() {
    if (!body.trim()) return;
    try {
      const u = await createUpdate({
        body: body.trim(),
        parent_id: projectId,
        parent_type: parentType,
      });
      setUpdates((prev) => [u, ...prev]);
    } catch {
      const optimistic: Update = {
        id: crypto.randomUUID(),
        body: body.trim(),
        parent_id: projectId,
        parent_type: parentType,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setUpdates((prev) => [optimistic, ...prev]);
    }
    setBody("");
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">Updates</h2>

      <div className="flex gap-2">
        <input
          type="text"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Add an update…"
          className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAdd();
          }}
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!body.trim()}
          className="rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Add Update
        </button>
      </div>

      {updates.length > 0 ? (
        <ul className="space-y-2">
          {updates.map((u) => (
            <li key={u.id} className="rounded-md bg-gray-50 p-3 text-sm">
              <p className="text-gray-900">{u.body}</p>
              <p className="mt-1 text-xs text-gray-400">
                {new Date(u.created_at).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-400">No updates yet.</p>
      )}
    </div>
  );
}

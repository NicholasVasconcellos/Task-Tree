"use client";

import { useState, useEffect } from "react";
import type { Update, ObjectType } from "@task-tree/shared";
import { getUpdates, createUpdate } from "@task-tree/shared";

interface UpdatesListProps {
  parentId: string;
  parentType: ObjectType;
}

export default function UpdatesList({
  parentId,
  parentType,
}: UpdatesListProps) {
  const [updates, setUpdates] = useState<Update[]>([]);
  const [body, setBody] = useState("");

  useEffect(() => {
    getUpdates(parentId, parentType)
      .then(setUpdates)
      .catch(() => setUpdates([]));
  }, [parentId, parentType]);

  async function handleAdd() {
    if (!body.trim()) return;
    try {
      const u = await createUpdate({
        body: body.trim(),
        parent_id: parentId,
        parent_type: parentType,
      });
      setUpdates((prev) => [u, ...prev]);
    } catch {
      const optimistic: Update = {
        id: crypto.randomUUID(),
        body: body.trim(),
        parent_id: parentId,
        parent_type: parentType,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setUpdates((prev) => [optimistic, ...prev]);
    }
    setBody("");
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-gray-700">Updates</h3>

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

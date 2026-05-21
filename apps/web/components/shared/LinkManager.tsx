"use client";

import { useState, useEffect } from "react";
import type { Link, ObjectType } from "@task-tree/shared";
import { getLinks, createLink, deleteLink } from "@task-tree/shared";

interface LinkManagerProps {
  objectId: string;
  objectType: ObjectType;
}

export default function LinkManager({
  objectId,
  objectType,
}: LinkManagerProps) {
  const [links, setLinks] = useState<Link[]>([]);
  const [url, setUrl] = useState("");
  const [label, setLabel] = useState("");

  useEffect(() => {
    getLinks(objectId, objectType)
      .then(setLinks)
      .catch(() => setLinks([]));
  }, [objectId, objectType]);

  async function handleAdd() {
    if (!url.trim()) return;
    try {
      const link = await createLink({
        url: url.trim(),
        label: label.trim() || undefined,
        object_id: objectId,
        object_type: objectType,
      });
      setLinks((prev) => [link, ...prev]);
    } catch {
      // optimistic fallback
      const optimistic: Link = {
        id: crypto.randomUUID(),
        url: url.trim(),
        label: label.trim() || null,
        object_id: objectId,
        object_type: objectType,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setLinks((prev) => [optimistic, ...prev]);
    }
    setUrl("");
    setLabel("");
  }

  async function handleRemove(id: string) {
    await deleteLink(id).catch(() => {});
    setLinks((prev) => prev.filter((l) => l.id !== id));
  }

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium text-ink">Links</span>

      {/* Add link form */}
      <div className="flex items-center gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="URL"
          className="flex-1 rounded-md border border-rule bg-paper text-ink px-2 py-1 text-sm"
        />
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Label (optional)"
          className="rounded-md border border-rule bg-paper text-ink px-2 py-1 text-sm"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!url.trim()}
          className="rounded-md bg-accent px-3 py-1 text-sm text-white hover:opacity-90 disabled:opacity-50"
        >
          Add
        </button>
      </div>

      {/* Links list */}
      {links.length > 0 ? (
        <ul className="space-y-1">
          {links.map((link) => (
            <li key={link.id} className="flex items-center gap-2 text-sm">
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline truncate"
              >
                {link.label || link.url}
              </a>
              <button
                type="button"
                onClick={() => handleRemove(link.id)}
                className="text-xs text-ink-mute hover:text-warn"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-ink-mute">No links yet.</p>
      )}
    </div>
  );
}

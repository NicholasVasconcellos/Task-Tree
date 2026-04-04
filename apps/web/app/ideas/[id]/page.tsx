"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getIdea, updateIdea } from "@task-tree/shared";
import RichTextEditor from "@/components/editor/RichTextEditor";
import type { Idea } from "@task-tree/shared";
import type { RichTextContent } from "@task-tree/shared";

export default function IdeaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [idea, setIdea] = useState<Idea | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState<RichTextContent | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getIdea(id)
      .then((data) => {
        setIdea(data);
        setTitle(data.title);
        if (data.body) {
          try {
            setBody(JSON.parse(data.body));
          } catch {
            setBody(undefined);
          }
        }
      })
      .catch(() => {
        // handle missing idea
      });
  }, [id]);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await updateIdea(id, {
        title,
        body: body ? JSON.stringify(body) : null,
      });
      router.push("/ideas");
    } finally {
      setSaving(false);
    }
  };

  if (!idea) {
    return <p className="text-gray-500 text-sm">Loading...</p>;
  }

  return (
    <div className="max-w-3xl mx-auto">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full text-2xl font-bold text-gray-900 border-b pb-2 mb-4 focus:outline-none focus:border-blue-500"
        placeholder="Idea title"
      />

      <div className="mb-4">
        <RichTextEditor
          content={body}
          onChange={(content: RichTextContent) => setBody(content)}
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50"
        >
          Save
        </button>
        <button
          onClick={() => router.push("/ideas")}
          className="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300"
        >
          Cancel
        </button>
      </div>

      <div className="mt-6 flex gap-2">
        <button
          disabled
          className="px-3 py-1.5 text-xs border rounded text-gray-400 cursor-not-allowed"
        >
          Process with AI (Coming Soon)
        </button>
        <button
          disabled
          className="px-3 py-1.5 text-xs border rounded text-gray-400 cursor-not-allowed"
        >
          Refine with AI (Coming Soon)
        </button>
      </div>
    </div>
  );
}

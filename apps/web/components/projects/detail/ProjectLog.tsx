"use client";

import { useState } from "react";
import type { RichTextContent } from "@task-tree/shared";
import { updateProject } from "@task-tree/shared";
import RichTextEditor from "@/components/editor/RichTextEditor";

interface ProjectLogProps {
  projectId: string;
  content?: RichTextContent | null;
}

export default function ProjectLog({ projectId, content }: ProjectLogProps) {
  const [saving, setSaving] = useState(false);
  const [currentContent, setCurrentContent] = useState<
    RichTextContent | undefined
  >(content ?? undefined);

  async function handleChange(newContent: RichTextContent) {
    setCurrentContent(newContent);
    setSaving(true);
    try {
      await updateProject(projectId, {
        description: JSON.stringify(newContent),
      });
    } catch {}
    setSaving(false);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Log</h2>
        {saving && (
          <span className="text-xs text-gray-400">Saving...</span>
        )}
      </div>
      <RichTextEditor content={currentContent} onChange={handleChange} />
    </div>
  );
}

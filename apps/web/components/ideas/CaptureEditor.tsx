'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import RichTextEditor from '@/components/editor/RichTextEditor';
import { createIdea } from '@task-tree/shared';
import type { RichTextContent } from '@task-tree/shared';

function deriveTitleFromContent(content: RichTextContent): string {
  // Extract text from first paragraph/heading node
  const firstNode = content.content?.[0];
  if (!firstNode?.content) return 'Untitled Idea';

  const text = firstNode.content
    .map((n) => n.text ?? '')
    .join('')
    .trim();

  if (!text) return 'Untitled Idea';

  // Use the first line, truncated to 80 chars
  const firstLine = text.split('\n')[0];
  return firstLine.length > 80 ? firstLine.slice(0, 80) + '...' : firstLine;
}

export default function CaptureEditor() {
  const router = useRouter();
  const contentRef = useRef<RichTextContent | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (andClose: boolean) => {
    if (saving) return;
    setSaving(true);

    try {
      const body = contentRef.current;
      const title = body ? deriveTitleFromContent(body) : 'Untitled Idea';

      await createIdea({
        title,
        body: body ? JSON.stringify(body) : null,
      });

      if (andClose) {
        router.push('/ideas');
      } else {
        // Reset editor for next capture
        contentRef.current = null;
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-4">
        <RichTextEditor
          placeholder="Start typing your idea..."
          onChange={(content: RichTextContent) => {
            contentRef.current = content;
          }}
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => handleSave(false)}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50"
        >Save</button>
        <button
          onClick={() => handleSave(true)}
          disabled={saving}
          className="px-4 py-2 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 disabled:opacity-50"
        >Save &amp; Close</button>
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

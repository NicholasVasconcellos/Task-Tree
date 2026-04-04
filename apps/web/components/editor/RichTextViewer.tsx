'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import type { RichTextContent } from '@task-tree/shared';

interface RichTextViewerProps {
  content: RichTextContent;
}

export default function RichTextViewer({ content }: RichTextViewerProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Link.configure({ openOnClick: true }),
    ],
    content,
    editable: false,
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none p-3',
      },
    },
  });

  if (!editor) return null;

  return (
    <div className="rich-text-viewer">
      <EditorContent editor={editor} />
    </div>
  );
}

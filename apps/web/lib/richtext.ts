import type { RichTextContent, RichTextNode } from '@task-tree/shared';

// Block-level node types that should end with a line break when flattened.
const BLOCK_TYPES = new Set([
  'paragraph', 'heading', 'listItem', 'blockquote', 'codeBlock',
]);

// Concatenate a node tree's text, breaking lines between block nodes.
function nodeText(node: RichTextNode): string {
  if (node.type === 'text') return node.text ?? '';
  const inner = (node.content ?? []).map(nodeText).join('');
  return BLOCK_TYPES.has(node.type) ? inner + '\n' : inner;
}

// Idea/update bodies may be plain text OR a JSON-stringified TipTap doc
// (from the rich capture editor). Return readable plain text either way.
export function bodyToPlainText(body: string): string {
  const trimmed = body.trim();
  if (!trimmed.startsWith('{')) return body;
  try {
    const doc = JSON.parse(trimmed) as RichTextContent;
    if (doc?.type === 'doc' && Array.isArray(doc.content)) {
      return doc.content.map(nodeText).join('').trim();
    }
  } catch {
    // not a TipTap doc — fall through to the raw body
  }
  return body;
}

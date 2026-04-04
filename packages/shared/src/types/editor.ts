/**
 * Rich text content types for the Task Tree editor.
 * Content is stored as JSON (TipTap/ProseMirror format) for consistent
 * rendering across web and mobile.
 */

/** A single node in the rich text document tree. */
export interface RichTextNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichTextNode[];
  marks?: Array<{
    type: string;
    attrs?: Record<string, unknown>;
  }>;
  text?: string;
}

/**
 * Top-level rich text content object.
 * Compatible with TipTap/ProseMirror JSON document format.
 */
export interface RichTextContent {
  type: "doc";
  content: RichTextNode[];
}

/** Creates an empty rich text document. */
export function emptyRichTextContent(): RichTextContent {
  return {
    type: "doc",
    content: [{ type: "paragraph" }],
  };
}

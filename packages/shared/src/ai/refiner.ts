import { getAnthropicClient, DEFAULT_MODEL } from "./client";
import { REFINER_SYSTEM_PROMPT } from "./prompts/refiner-system";
import { logActivity } from "../lib/activity-logger";
import type { ObjectType } from "../types";

export const MAX_EXCHANGES = 10;

export interface RefineMessage {
  role: "user" | "assistant";
  content: string;
}

export interface SuggestedChange {
  field: string;
  from: string | null;
  to: string | null;
}

export interface RefineResult {
  reply: string;
  suggestedChanges: SuggestedChange[] | null;
  suggestions: string[] | null;
  exchangeCount: number;
  done: boolean;
}

export interface RefineInput {
  object_type: ObjectType;
  objectId: string;
  objectData: Record<string, unknown>;
  messages: RefineMessage[];
  exchangeCount: number;
}

function extractSuggestedChanges(
  text: string,
  currentData: Record<string, unknown>,
): SuggestedChange[] | null {
  const jsonMatch = text.match(
    /```json\s*\n?\s*(\{[\s\S]*?"suggested_changes"[\s\S]*?\})\s*\n?\s*```/,
  );
  if (!jsonMatch) return null;

  try {
    const parsed = JSON.parse(jsonMatch[1]);
    const changes = parsed.suggested_changes;
    if (!changes || typeof changes !== "object") return null;

    return Object.entries(changes)
      .filter(([key]) => key !== "summary")
      .map(([field, value]) => ({
        field,
        from: currentData[field] != null ? String(currentData[field]) : null,
        to: value != null ? String(value) : null,
      }));
  } catch {
    return null;
  }
}

function extractSuggestions(text: string): string[] | null {
  // Look for numbered options like "1. Option text" or "- Option text"
  const lines = text.split("\n");
  const suggestions: string[] = [];

  for (const line of lines) {
    const match = line.match(/^\s*(?:\d+[\.\)]\s*|[-•]\s+)\*?\*?(.+?)\*?\*?\s*$/);
    if (match && match[1].length > 2 && match[1].length < 200) {
      suggestions.push(match[1].trim());
    }
  }

  return suggestions.length >= 2 ? suggestions.slice(0, 4) : null;
}

export async function refine(input: RefineInput): Promise<RefineResult> {
  const { object_type, objectId, objectData, messages, exchangeCount } = input;

  if (exchangeCount >= MAX_EXCHANGES) {
    return {
      reply:
        "We've reached the maximum number of exchanges for this session. Let me summarize the changes based on our conversation.",
      suggestedChanges: null,
      suggestions: null,
      exchangeCount,
      done: true,
    };
  }

  const anthropic = getAnthropicClient();

  const contextMessage = `You are refining a ${object_type} with the following current data:\n${JSON.stringify(objectData, null, 2)}\n\nThis is exchange ${exchangeCount + 1} of ${MAX_EXCHANGES}. ${exchangeCount >= 7 ? "Please wrap up soon and propose your suggested changes." : ""}`;

  const apiMessages = [
    { role: "user" as const, content: contextMessage },
    ...messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  ];

  const response = await anthropic.messages.create({
    model: DEFAULT_MODEL,
    max_tokens: 1024,
    system: REFINER_SYSTEM_PROMPT,
    messages: apiMessages,
  });

  let reply = "";
  for (const block of response.content) {
    if (block.type === "text") {
      reply += block.text;
    }
  }

  const suggestedChanges = extractSuggestedChanges(reply, objectData);
  const suggestions = suggestedChanges ? null : extractSuggestions(reply);
  const done = suggestedChanges !== null || exchangeCount + 1 >= MAX_EXCHANGES;

  return {
    reply,
    suggestedChanges,
    suggestions,
    exchangeCount: exchangeCount + 1,
    done,
  };
}

export async function applyRefinerChanges(
  objectId: string,
  object_type: ObjectType,
  changes: SuggestedChange[],
  previousData: Record<string, unknown>,
): Promise<void> {
  const next: Record<string, unknown> = {};
  for (const change of changes) {
    next[change.field] = change.to;
  }

  await logActivity({
    actor: "ai",
    actor_name: "ai_refiner",
    action: "update",
    object_id: objectId,
    object_type,
    previous: previousData,
    next: { ...previousData, ...next },
  });
}

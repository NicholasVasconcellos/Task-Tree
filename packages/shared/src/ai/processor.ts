import { getAnthropicClient, DEFAULT_MODEL } from "./client";
import { PROCESSOR_SYSTEM_PROMPT } from "./prompts/processor-system";
import { processorTools } from "./tools";
import { getIdea, updateIdea } from "../queries/ideas";
import { getProjects, createProject } from "../queries/projects";
import { createTask } from "../queries/tasks";
import { createUpdate } from "../queries/updates";
import { createTag, getTags, addTagToObject } from "../queries/tags";
import { logActivity } from "../lib/activity-logger";
import type { ObjectType } from "../types";

export interface ProcessResult {
  success: boolean;
  summary: string;
  created: Array<{ type: string; id: string; title: string }>;
  options?: Array<{ label: string; description: string }>;
}

async function executeTool(
  name: string,
  input: Record<string, unknown>,
  created: ProcessResult["created"],
): Promise<unknown> {
  switch (name) {
    case "create_project": {
      const project = await createProject({
        name: input.name as string,
        description: (input.description as string) || undefined,
        stage: (input.stage as string) || undefined,
      } as Parameters<typeof createProject>[0]);
      created.push({ type: "project", id: project.id, title: project.name });
      await logActivity({
        actor: "ai",
        actor_name: "ai_processor",
        action: "create",
        object_id: project.id,
        object_type: "project",
        next: project as unknown as Record<string, unknown>,
      });
      return project;
    }
    case "create_task": {
      const task = await createTask({
        title: input.title as string,
        description: (input.description as string) || undefined,
        project_id: (input.project_id as string) || undefined,
        parent_id: (input.parent_id as string) || undefined,
        urgency: (input.urgency as string) || undefined,
      } as Parameters<typeof createTask>[0]);
      created.push({ type: "task", id: task.id, title: task.title });
      await logActivity({
        actor: "ai",
        actor_name: "ai_processor",
        action: "create",
        object_id: task.id,
        object_type: "task",
        next: task as unknown as Record<string, unknown>,
      });
      return task;
    }
    case "create_update": {
      const update = await createUpdate({
        body: input.body as string,
        parent_id: input.parent_id as string,
        parent_type: input.parent_type as ObjectType,
      });
      created.push({ type: "update", id: update.id, title: "Update" });
      return update;
    }
    case "add_tag": {
      const tagName = input.tag_name as string;
      const objectId = input.object_id as string;
      const objectType = input.object_type as ObjectType;
      const existing = await getTags();
      let tag = existing.find(
        (t) => t.name.toLowerCase() === tagName.toLowerCase(),
      );
      if (!tag) {
        tag = await createTag({ name: tagName });
      }
      await addTagToObject(tag.id, objectId, objectType);
      return { tag, objectId, objectType };
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

export async function processIdea(ideaId: string): Promise<ProcessResult> {
  const anthropic = getAnthropicClient();
  const idea = await getIdea(ideaId);

  if (idea.status === "processed") {
    return {
      success: false,
      summary: "This idea has already been processed.",
      created: [],
    };
  }

  // Mark as processing
  await updateIdea(ideaId, { status: "processing" });

  // Build context with existing projects
  const projects = await getProjects();
  const projectContext =
    projects.length > 0
      ? `\n\nExisting projects:\n${projects.map((p) => `- ${p.name} (id: ${p.id}, stage: ${p.stage}, status: ${p.status})`).join("\n")}`
      : "";

  const userMessage = `Process this idea and create the appropriate objects:

Title: ${idea.title}
${idea.body ? `Body: ${idea.body}` : ""}
${projectContext}`;

  const created: ProcessResult["created"] = [];
  const messages: Array<{ role: "user" | "assistant"; content: unknown }> = [
    { role: "user", content: userMessage },
  ];

  try {
    let continueLoop = true;
    let summary = "";

    while (continueLoop) {
      const response = await anthropic.messages.create({
        model: DEFAULT_MODEL,
        max_tokens: 1024,
        system: PROCESSOR_SYSTEM_PROMPT,
        tools: processorTools as Parameters<
          typeof anthropic.messages.create
        >[0]["tools"],
        messages: messages as Parameters<
          typeof anthropic.messages.create
        >[0]["messages"],
      });

      const toolResults: Array<{
        type: "tool_result";
        tool_use_id: string;
        content: string;
      }> = [];

      for (const block of response.content) {
        if (block.type === "text") {
          summary += block.text;
        } else if (block.type === "tool_use") {
          if (block.name === "present_options") {
            const opts = block.input as {
              message: string;
              options: Array<{ label: string; description: string }>;
            };
            await updateIdea(ideaId, { status: "new" });
            return {
              success: false,
              summary: opts.message,
              created: [],
              options: opts.options,
            };
          }

          const result = await executeTool(
            block.name,
            block.input as Record<string, unknown>,
            created,
          );
          toolResults.push({
            type: "tool_result",
            tool_use_id: block.id,
            content: JSON.stringify(result),
          });
        }
      }

      if (response.stop_reason === "tool_use" && toolResults.length > 0) {
        messages.push({ role: "assistant", content: response.content });
        messages.push({ role: "user", content: toolResults });
      } else {
        continueLoop = false;
      }
    }

    // Mark idea as processed
    await updateIdea(ideaId, { status: "processed" });

    await logActivity({
      actor: "ai",
      actor_name: "ai_processor",
      action: "update",
      object_id: ideaId,
      object_type: "idea",
      previous: { status: idea.status },
      next: { status: "processed" },
    });

    if (!summary && created.length > 0) {
      summary = `Created ${created.map((c) => `${c.type} "${c.title}"`).join(", ")}`;
    }

    return { success: true, summary, created };
  } catch (error) {
    await updateIdea(ideaId, { status: idea.status as "new" | "processing" });
    throw error;
  }
}

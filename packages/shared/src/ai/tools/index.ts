export const processorTools = [
  {
    name: "create_project",
    description: "Create a new project in the system",
    input_schema: {
      type: "object" as const,
      properties: {
        name: { type: "string", description: "Project name" },
        description: { type: "string", description: "Project description" },
        stage: {
          type: "string",
          enum: ["idea", "refinement", "planning", "execution"],
          description: "Project stage (default: idea)",
        },
      },
      required: ["name"],
    },
  },
  {
    name: "create_task",
    description:
      "Create a new task, optionally assigned to a project or as a subtask of another task",
    input_schema: {
      type: "object" as const,
      properties: {
        title: { type: "string", description: "Task title" },
        description: { type: "string", description: "Task description" },
        project_id: {
          type: "string",
          description: "ID of project to assign to (optional)",
        },
        parent_id: {
          type: "string",
          description: "ID of parent task for subtasks (optional)",
        },
        urgency: {
          type: "string",
          enum: ["none", "low", "medium", "high", "critical"],
          description: "Urgency level (default: medium)",
        },
      },
      required: ["title"],
    },
  },
  {
    name: "create_update",
    description: "Add an update note to an existing project or task",
    input_schema: {
      type: "object" as const,
      properties: {
        body: { type: "string", description: "Update content" },
        parent_id: {
          type: "string",
          description: "ID of the project or task",
        },
        parent_type: {
          type: "string",
          enum: ["project", "task"],
          description: "Type of parent object",
        },
      },
      required: ["body", "parent_id", "parent_type"],
    },
  },
  {
    name: "add_tag",
    description:
      "Add a tag to a created object (creates tag if it does not exist)",
    input_schema: {
      type: "object" as const,
      properties: {
        tag_name: { type: "string", description: "Tag name" },
        object_id: {
          type: "string",
          description: "ID of the object to tag",
        },
        object_type: {
          type: "string",
          enum: ["project", "task", "idea"],
          description: "Type of object",
        },
      },
      required: ["tag_name", "object_id", "object_type"],
    },
  },
  {
    name: "present_options",
    description:
      "Present options to the user when uncertain about what to create or how to classify the idea",
    input_schema: {
      type: "object" as const,
      properties: {
        message: {
          type: "string",
          description: "Explanation of the uncertainty",
        },
        options: {
          type: "array",
          items: {
            type: "object",
            properties: {
              label: { type: "string", description: "Option label" },
              description: {
                type: "string",
                description: "What this option would do",
              },
            },
            required: ["label", "description"],
          },
          description: "List of possible actions",
        },
      },
      required: ["message", "options"],
    },
  },
];

export type ProcessorTool = (typeof processorTools)[number];

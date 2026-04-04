export type IdeaStatus = "new" | "processing" | "processed" | "archived";
export type ProjectStatus =
  | "not_started"
  | "active"
  | "on_hold"
  | "complete"
  | "archived";
export type ProjectStage =
  | "idea"
  | "refinement"
  | "planning"
  | "execution"
  | "complete";
export type TaskStatus =
  | "not_started"
  | "in_progress"
  | "blocked"
  | "complete"
  | "archived";
export type UrgencyLevel = "none" | "low" | "medium" | "high" | "critical";
export type ExecutionMode = "sequential" | "parallel";
export type ObjectType = "idea" | "project" | "task" | "milestone";
export type ActorType = "user" | "ai";

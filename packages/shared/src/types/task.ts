import { TaskStatus, UrgencyLevel } from "./common";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  urgency: UrgencyLevel;
  progress: number | null;
  expected_hours: number | null;
  actual_hours: number | null;
  start_date: string | null;
  due_date: string | null;
  completed_at: string | null;
  project_id: string | null;
  milestone_id: string | null;
  parent_id: string | null;
  position: number | null;
  created_at: string;
  updated_at: string;
}

export interface TaskDependency {
  id: string;
  task_id: string;
  blocked_by_task_id: string;
  created_at: string;
}

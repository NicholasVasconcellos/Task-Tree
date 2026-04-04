import { ExecutionMode } from "./common";

export interface Milestone {
  id: string;
  title: string;
  description: string | null;
  project_id: string;
  execution_mode: ExecutionMode;
  position: number | null;
  created_at: string;
  updated_at: string;
}

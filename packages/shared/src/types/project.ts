import { ProjectStatus, ProjectStage } from "./common";

export interface Project {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  stage: ProjectStage;
  progress: number | null;
  expected_hours: number | null;
  actual_hours: number | null;
  start_date: string | null;
  target_date: string | null;
  created_at: string;
  updated_at: string;
}

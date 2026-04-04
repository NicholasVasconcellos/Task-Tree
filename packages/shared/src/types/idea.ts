import { IdeaStatus } from "./common";

export interface Idea {
  id: string;
  title: string;
  body: string | null;
  status: IdeaStatus;
  source: string | null;
  created_at: string;
  updated_at: string;
}

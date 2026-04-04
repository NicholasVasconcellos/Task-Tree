import { ObjectType } from "./common";

export interface Link {
  id: string;
  url: string;
  label: string | null;
  object_id: string;
  object_type: ObjectType;
  created_at: string;
  updated_at: string;
}

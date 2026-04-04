import { ObjectType } from "./common";

export interface Tag {
  id: string;
  name: string;
  color: string | null;
  created_at: string;
  updated_at: string;
}

export interface ObjectTag {
  id: string;
  tag_id: string;
  object_id: string;
  object_type: ObjectType;
  created_at: string;
}

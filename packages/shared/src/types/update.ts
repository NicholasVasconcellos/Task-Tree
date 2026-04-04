import { ObjectType } from "./common";

export interface Update {
  id: string;
  body: string;
  parent_id: string;
  parent_type: ObjectType;
  created_at: string;
  updated_at: string;
}

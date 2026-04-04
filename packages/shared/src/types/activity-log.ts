import { ActorType, ObjectType } from "./common";

export interface ActivityLogEntry {
  id: string;
  actor: ActorType;
  actor_name: string | null;
  action: string;
  object_id: string;
  object_type: ObjectType;
  diff: Record<string, unknown> | null;
  created_at: string;
}

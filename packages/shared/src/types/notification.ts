import { ObjectType } from "./common";

export type NotificationType =
  | "deadline_approaching"
  | "task_unblocked"
  | "ai_processing_complete"
  | "planner_attention";

export type NotificationTrigger =
  | "deadline"
  | "unblocked"
  | "ai_complete"
  | "planner";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string | null;
  object_type: ObjectType | null;
  object_id: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface PushToken {
  id: string;
  expo_push_token: string;
  device_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationSettings {
  id: string;
  push_enabled: boolean;
  inapp_enabled: boolean;
  deadline_days: number[];
  trigger_deadline: boolean;
  trigger_unblocked: boolean;
  trigger_ai_complete: boolean;
  trigger_planner: boolean;
  created_at: string;
  updated_at: string;
}

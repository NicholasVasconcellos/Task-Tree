import { getSupabase } from "../lib/supabase";
import type {
  Notification,
  NotificationSettings,
  PushToken,
} from "../types/notification";

export async function getNotifications() {
  const { data, error } = await getSupabase()
    .from("notifications")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Notification[];
}

export async function getUnreadCount() {
  const { count, error } = await getSupabase()
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("is_read", false);
  if (error) throw error;
  return count ?? 0;
}

export async function markAsRead(id: string) {
  const { data, error } = await getSupabase()
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data as Notification;
}

export async function markAllAsRead() {
  const { error } = await getSupabase()
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("is_read", false);
  if (error) throw error;
}

export async function createNotification(input: {
  type: Notification["type"];
  title: string;
  message?: string;
  object_type?: Notification["object_type"];
  object_id?: string;
}) {
  // Check for existing duplicate notification to prevent duplicates
  const { data: existing } = await getSupabase()
    .from("notifications")
    .select("id")
    .eq("type", input.type)
    .eq("title", input.title)
    .eq("object_type", input.object_type ?? "")
    .eq("object_id", input.object_id ?? "")
    .eq("is_read", false)
    .maybeSingle();

  if (existing) {
    // Already exists — skip duplicate
    return existing as Notification;
  }

  const { data, error } = await getSupabase()
    .from("notifications")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Notification;
}

export async function deleteNotification(id: string) {
  const { error } = await getSupabase()
    .from("notifications")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

// --- Push token management ---

export async function savePushToken(token: string, deviceName?: string) {
  const { data, error } = await getSupabase()
    .from("push_tokens")
    .upsert(
      { expo_push_token: token, device_name: deviceName },
      { onConflict: "expo_push_token" },
    )
    .select()
    .single();
  if (error) throw error;
  return data as PushToken;
}

// --- Notification settings ---

export async function getNotificationSettings() {
  const { data, error } = await getSupabase()
    .from("notification_settings")
    .select("*")
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as NotificationSettings | null;
}

export async function upsertNotificationSettings(input: {
  push_enabled?: boolean;
  inapp_enabled?: boolean;
  deadline_days?: number[];
  trigger_deadline?: boolean;
  trigger_unblocked?: boolean;
  trigger_ai_complete?: boolean;
  trigger_planner?: boolean;
}) {
  const existing = await getNotificationSettings();
  if (existing) {
    const { data, error } = await getSupabase()
      .from("notification_settings")
      .update(input)
      .eq("id", existing.id)
      .select()
      .single();
    if (error) throw error;
    return data as NotificationSettings;
  } else {
    const { data, error } = await getSupabase()
      .from("notification_settings")
      .insert(input)
      .select()
      .single();
    if (error) throw error;
    return data as NotificationSettings;
  }
}

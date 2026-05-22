import { getSupabase, query, queryCount } from "../lib/supabase";
import type {
  Notification,
  NotificationSettings,
  PushToken,
} from "../types/notification";

export async function getNotifications() {
  return query<Notification[]>(
    getSupabase()
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false }),
  );
}

export async function getUnreadCount() {
  return queryCount(
    getSupabase()
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("is_read", false),
  );
}

export async function markAsRead(id: string) {
  return query<Notification>(
    getSupabase()
      .from("notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single(),
  );
}

export async function markAllAsRead() {
  await query(
    getSupabase()
      .from("notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("is_read", false),
  );
}

export async function createNotification(input: {
  type: Notification["type"];
  title: string;
  message?: string;
  object_type?: Notification["object_type"];
  object_id?: string;
}) {
  // Skip if an identical unread notification already exists
  const existing = await query<Pick<Notification, "id"> | null>(
    getSupabase()
      .from("notifications")
      .select("id")
      .eq("type", input.type)
      .eq("title", input.title)
      .eq("object_type", input.object_type ?? "")
      .eq("object_id", input.object_id ?? "")
      .eq("is_read", false)
      .maybeSingle(),
  );

  if (existing) return existing as Notification;

  return query<Notification>(
    getSupabase().from("notifications").insert(input).select().single(),
  );
}

export async function deleteNotification(id: string) {
  await query(getSupabase().from("notifications").delete().eq("id", id));
}

// --- Push token management ---

export async function savePushToken(token: string, deviceName?: string) {
  return query<PushToken>(
    getSupabase()
      .from("push_tokens")
      .upsert(
        { expo_push_token: token, device_name: deviceName },
        { onConflict: "expo_push_token" },
      )
      .select()
      .single(),
  );
}

// --- Notification settings ---

export async function getNotificationSettings() {
  return query<NotificationSettings | null>(
    getSupabase()
      .from("notification_settings")
      .select("*")
      .limit(1)
      .maybeSingle(),
  );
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
  const builder = existing
    ? getSupabase()
        .from("notification_settings")
        .update(input)
        .eq("id", existing.id)
        .select()
        .single()
    : getSupabase()
        .from("notification_settings")
        .insert(input)
        .select()
        .single();
  return query<NotificationSettings>(builder);
}

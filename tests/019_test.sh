#!/bin/bash
set -e
PASS=0; FAIL=0; ERRORS=""

assert() {
  local desc="$1"; shift
  if eval "$@" >/dev/null 2>&1; then
    PASS=$((PASS + 1)); echo "  ✓ $desc"
  else
    FAIL=$((FAIL + 1))
    ERRORS="$ERRORS\n  ✗ $desc\n    cmd: $*"
    echo "  ✗ $desc"
  fi
}

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo ""
echo "=== Task 019: Notifications System ==="
echo ""

# --- File existence ---
echo "-- Required files exist --"
assert "SQL migration: 002_notifications.sql" \
  "test -f '$ROOT/supabase/migrations/002_notifications.sql'"
assert "shared: types/notification.ts" \
  "test -f '$ROOT/packages/shared/src/types/notification.ts'"
assert "shared: queries/notifications.ts" \
  "test -f '$ROOT/packages/shared/src/queries/notifications.ts'"
assert "shared: lib/notification-triggers.ts" \
  "test -f '$ROOT/packages/shared/src/lib/notification-triggers.ts'"
assert "web: NotificationBadge.tsx" \
  "test -f '$ROOT/apps/web/components/notifications/NotificationBadge.tsx'"
assert "web: NotificationBanner.tsx" \
  "test -f '$ROOT/apps/web/components/notifications/NotificationBanner.tsx'"
assert "web: NotificationCenter.tsx" \
  "test -f '$ROOT/apps/web/components/notifications/NotificationCenter.tsx'"
assert "web: NotificationSettings.tsx" \
  "test -f '$ROOT/apps/web/components/settings/NotificationSettings.tsx'"
assert "mobile: NotificationBadge.tsx" \
  "test -f '$ROOT/apps/mobile/components/notifications/NotificationBadge.tsx'"
assert "mobile: NotificationCenter.tsx" \
  "test -f '$ROOT/apps/mobile/components/notifications/NotificationCenter.tsx'"
assert "mobile: push-notifications.ts" \
  "test -f '$ROOT/apps/mobile/lib/push-notifications.ts'"

echo ""
echo "-- SQL migration: notifications table schema --"
assert "notifications table defined" \
  "grep -qi 'CREATE TABLE.*notifications' '$ROOT/supabase/migrations/002_notifications.sql'"
assert "is_read or read_at column (unread state)" \
  "grep -qiE 'is_read|read_at' '$ROOT/supabase/migrations/002_notifications.sql'"
assert "object_type column (for navigation)" \
  "grep -qi 'object_type' '$ROOT/supabase/migrations/002_notifications.sql'"
assert "object_id column (for navigation)" \
  "grep -qi 'object_id' '$ROOT/supabase/migrations/002_notifications.sql'"
assert "type or trigger_type column (notification kind)" \
  "grep -qiE '\btype\b|\btrigger_type\b' '$ROOT/supabase/migrations/002_notifications.sql'"
assert "created_at column (chronological ordering)" \
  "grep -qi 'created_at' '$ROOT/supabase/migrations/002_notifications.sql'"
assert "unique constraint to prevent duplicate notifications" \
  "grep -qiE 'UNIQUE|unique' '$ROOT/supabase/migrations/002_notifications.sql'"

echo ""
echo "-- SQL migration: push tokens storage --"
assert "push_tokens table or push_token column exists" \
  "grep -qiE 'push_token|expo_push_token' '$ROOT/supabase/migrations/002_notifications.sql'"

echo ""
echo "-- Notification type definitions --"
assert "Notification type exported" \
  "grep -qE 'export (type|interface) Notification' '$ROOT/packages/shared/src/types/notification.ts'"
assert "is_read field in Notification type" \
  "grep -qi 'is_read' '$ROOT/packages/shared/src/types/notification.ts'"
assert "object_type field in Notification type" \
  "grep -qi 'object_type' '$ROOT/packages/shared/src/types/notification.ts'"
assert "object_id field in Notification type" \
  "grep -qi 'object_id' '$ROOT/packages/shared/src/types/notification.ts'"
assert "NotificationTrigger or notification type enum/union exported" \
  "grep -qE 'export.*NotificationTrigger|export.*NotificationType|export type.*=.*deadline|export.*trigger' '$ROOT/packages/shared/src/types/notification.ts'"
assert "deadline trigger type referenced" \
  "grep -qi 'deadline' '$ROOT/packages/shared/src/types/notification.ts'"
assert "unblocked trigger type referenced" \
  "grep -qiE 'unblock|dependency' '$ROOT/packages/shared/src/types/notification.ts'"

echo ""
echo "-- Notification queries --"
assert "getNotifications query exported" \
  "grep -qE 'export.*getNotifications|export.*fetchNotifications' '$ROOT/packages/shared/src/queries/notifications.ts'"
assert "markAsRead or markNotificationRead exported" \
  "grep -qiE 'export.*markAsRead|export.*markRead|export.*markNotification' '$ROOT/packages/shared/src/queries/notifications.ts'"
assert "markAllAsRead exported" \
  "grep -qiE 'export.*markAllAsRead|export.*markAllRead' '$ROOT/packages/shared/src/queries/notifications.ts'"
assert "unread count query exported" \
  "grep -qiE 'export.*unread|export.*getUnread|export.*countUnread' '$ROOT/packages/shared/src/queries/notifications.ts'"
assert "notifications ordered by created_at" \
  "grep -qi 'created_at' '$ROOT/packages/shared/src/queries/notifications.ts'"
assert "createNotification exported" \
  "grep -qiE 'export.*createNotification|export.*insertNotification' '$ROOT/packages/shared/src/queries/notifications.ts'"
assert "duplicate prevention check in createNotification" \
  "grep -qiE 'UNIQUE|onConflict|on_conflict|duplicate|existing|already' '$ROOT/packages/shared/src/queries/notifications.ts'"

echo ""
echo "-- Notification triggers logic --"
assert "deadline trigger function exported" \
  "grep -qiE 'export.*deadline|export.*Deadline' '$ROOT/packages/shared/src/lib/notification-triggers.ts'"
assert "days configuration used (1, 3, 7)" \
  "grep -qE '[137]' '$ROOT/packages/shared/src/lib/notification-triggers.ts'"
assert "blocked → unblocked trigger present" \
  "grep -qiE 'unblock|dependency.*complete|blocked.*complete' '$ROOT/packages/shared/src/lib/notification-triggers.ts'"
assert "AI agent completed trigger present" \
  "grep -qiE 'ai.*complet|agent.*complet|complet.*ai|complet.*agent|processing.*done' '$ROOT/packages/shared/src/lib/notification-triggers.ts'"
assert "settings/toggle respected (checks enabled flag)" \
  "grep -qiE 'enabled|push_enabled|inapp_enabled|notifications_enabled|push_notifications' '$ROOT/packages/shared/src/lib/notification-triggers.ts'"

echo ""
echo "-- Web NotificationBadge: shows unread count --"
assert "'use client' directive" \
  "grep -q 'use client' '$ROOT/apps/web/components/notifications/NotificationBadge.tsx'"
assert "renders unread count" \
  "grep -qiE 'unread|count|badge' '$ROOT/apps/web/components/notifications/NotificationBadge.tsx'"

echo ""
echo "-- Web NotificationBanner: appears on trigger --"
assert "'use client' directive" \
  "grep -q 'use client' '$ROOT/apps/web/components/notifications/NotificationBanner.tsx'"
assert "show/hide or visible/toast state" \
  "grep -qiE 'show|visible|toast|open|dismiss|auto.*hide|setTimeout' '$ROOT/apps/web/components/notifications/NotificationBanner.tsx'"
assert "banner auto-dismisses or has close action" \
  "grep -qiE 'setTimeout|dismiss|close|onClose|hide' '$ROOT/apps/web/components/notifications/NotificationBanner.tsx'"

echo ""
echo "-- Web NotificationCenter: list + read + navigate --"
assert "'use client' directive" \
  "grep -q 'use client' '$ROOT/apps/web/components/notifications/NotificationCenter.tsx'"
assert "lists notifications (map/render loop)" \
  "grep -qiE '\.map\(|notifications\.map|list' '$ROOT/apps/web/components/notifications/NotificationCenter.tsx'"
assert "mark as read action" \
  "grep -qiE 'markAsRead|markRead|mark.*read' '$ROOT/apps/web/components/notifications/NotificationCenter.tsx'"
assert "mark all as read action" \
  "grep -qiE 'markAllAsRead|markAllRead|all.*read|read.*all' '$ROOT/apps/web/components/notifications/NotificationCenter.tsx'"
assert "navigation on click (router or href)" \
  "grep -qiE 'router\.|href|Link|navigate|push\(' '$ROOT/apps/web/components/notifications/NotificationCenter.tsx'"
assert "unread styling differentiation" \
  "grep -qiE 'is_read|unread|read.*false|!.*read' '$ROOT/apps/web/components/notifications/NotificationCenter.tsx'"

echo ""
echo "-- Web NotificationSettings: toggles + deadline days --"
assert "'use client' directive" \
  "grep -q 'use client' '$ROOT/apps/web/components/settings/NotificationSettings.tsx'"
assert "push notifications toggle" \
  "grep -qiE 'push.*notif|push.*toggle|toggle.*push' '$ROOT/apps/web/components/settings/NotificationSettings.tsx'"
assert "in-app notifications toggle" \
  "grep -qiE 'in.?app|inapp|in_app' '$ROOT/apps/web/components/settings/NotificationSettings.tsx'"
assert "deadline warning day checkboxes (1, 3, 7)" \
  "grep -qE '1|3|7' '$ROOT/apps/web/components/settings/NotificationSettings.tsx'"
assert "settings persisted (supabase or storage call)" \
  "grep -qiE 'supabase|localStorage|update.*setting|save.*setting|upsert' '$ROOT/apps/web/components/settings/NotificationSettings.tsx'"

echo ""
echo "-- Mobile NotificationBadge: shows unread count --"
assert "renders unread count" \
  "grep -qiE 'unread|count|badge' '$ROOT/apps/mobile/components/notifications/NotificationBadge.tsx'"

echo ""
echo "-- Mobile NotificationCenter: list + read + navigate --"
assert "lists notifications" \
  "grep -qiE '\.map\(|FlatList|ScrollView|notifications' '$ROOT/apps/mobile/components/notifications/NotificationCenter.tsx'"
assert "mark as read action" \
  "grep -qiE 'markAsRead|markRead|mark.*read' '$ROOT/apps/mobile/components/notifications/NotificationCenter.tsx'"
assert "navigation on press (router or navigation)" \
  "grep -qiE 'router\.|navigate|push\(|href|useRouter' '$ROOT/apps/mobile/components/notifications/NotificationCenter.tsx'"

echo ""
echo "-- Mobile push notifications: Expo Push setup --"
assert "Expo push token registration" \
  "grep -qiE 'getExpoPushTokenAsync|registerForPushNotificationsAsync|ExpoPushToken' '$ROOT/apps/mobile/lib/push-notifications.ts'"
assert "permission request for notifications" \
  "grep -qiE 'requestPermission|getPermission|Notifications.requestPermission|PermissionStatus' '$ROOT/apps/mobile/lib/push-notifications.ts'"
assert "push token saved to Supabase" \
  "grep -qiE 'supabase|upsert.*token|insert.*token|push_token' '$ROOT/apps/mobile/lib/push-notifications.ts'"
assert "EAS project ID referenced or Expo config referenced" \
  "grep -qiE 'projectId|eas|expo\.constants|Constants\.expoConfig' '$ROOT/apps/mobile/lib/push-notifications.ts'"

echo ""
echo "-- TypeScript compilation --"
assert "packages/shared compiles" \
  "cd '$ROOT/packages/shared' && npx tsc --noEmit 2>&1 | grep -v '^$' | wc -l | xargs | grep -q '^0$'"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi

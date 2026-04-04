-- ============================================================
-- Task Tree: Notifications Schema Migration
-- ============================================================

-- ======================== ENUMS ========================

CREATE TYPE notification_type AS ENUM (
  'deadline_approaching',
  'task_unblocked',
  'ai_processing_complete',
  'planner_attention'
);

-- ======================== TABLES ========================

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  object_type object_type_enum,
  object_id UUID,
  is_read BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Unique constraint to prevent duplicate notifications for the same event
  UNIQUE (type, object_type, object_id, title)
);

-- Push tokens for Expo Push Notifications
CREATE TABLE push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expo_push_token TEXT NOT NULL UNIQUE,
  device_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Notification settings
CREATE TABLE notification_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  push_enabled BOOLEAN NOT NULL DEFAULT true,
  inapp_enabled BOOLEAN NOT NULL DEFAULT true,
  deadline_days INTEGER[] NOT NULL DEFAULT '{1, 3, 7}',
  trigger_deadline BOOLEAN NOT NULL DEFAULT true,
  trigger_unblocked BOOLEAN NOT NULL DEFAULT true,
  trigger_ai_complete BOOLEAN NOT NULL DEFAULT true,
  trigger_planner BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ======================== INDEXES ========================

CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notifications_object ON notifications(object_type, object_id);

-- ======================== TRIGGERS ========================

CREATE TRIGGER update_push_tokens_updated_at
  BEFORE UPDATE ON push_tokens
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_notification_settings_updated_at
  BEFORE UPDATE ON notification_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ======================== RLS ========================

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all on notifications" ON notifications FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on push_tokens" ON push_tokens FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on notification_settings" ON notification_settings FOR ALL USING (true) WITH CHECK (true);

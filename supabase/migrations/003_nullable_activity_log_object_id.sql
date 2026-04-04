-- Allow activity log entries that are not tied to a specific object (e.g. AI actions)
ALTER TABLE activity_log ALTER COLUMN object_id DROP NOT NULL;

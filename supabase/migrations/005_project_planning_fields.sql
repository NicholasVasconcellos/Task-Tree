-- Planning-only fields for the project-centric planner

ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS goal           TEXT,
  ADD COLUMN IF NOT EXISTS impact         INTEGER CHECK (impact        BETWEEN 1 AND 10),
  ADD COLUMN IF NOT EXISTS impact_notes   TEXT,
  ADD COLUMN IF NOT EXISTS urgency_score  INTEGER CHECK (urgency_score BETWEEN 1 AND 10),
  ADD COLUMN IF NOT EXISTS effort_score   INTEGER CHECK (effort_score  BETWEEN 1 AND 10),
  ADD COLUMN IF NOT EXISTS plan_position  INTEGER,
  ADD COLUMN IF NOT EXISTS pinned         BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS category       TEXT;

CREATE INDEX IF NOT EXISTS idx_projects_plan_position ON projects (plan_position);

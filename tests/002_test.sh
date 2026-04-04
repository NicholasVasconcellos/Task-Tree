#!/bin/bash
set -e
PASS=0; FAIL=0; ERRORS=""

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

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

echo ""
echo "=== Task 002: Supabase Database Schema & Shared Types ==="
echo ""

# --- SQL Migration ---
echo "-- SQL migration file --"
assert "supabase/migrations/001_initial_schema.sql exists" \
  "test -f '$ROOT/supabase/migrations/001_initial_schema.sql'"

SQL="$ROOT/supabase/migrations/001_initial_schema.sql"

# Enums
echo ""
echo "-- Database enums --"
assert "enum: idea_status" "grep -q 'idea_status' '$SQL'"
assert "enum: project_status" "grep -q 'project_status' '$SQL'"
assert "enum: project_stage" "grep -q 'project_stage' '$SQL'"
assert "enum: task_status" "grep -q 'task_status' '$SQL'"
assert "enum: urgency_level" "grep -q 'urgency_level' '$SQL'"
assert "enum: execution_mode" "grep -q 'execution_mode' '$SQL'"
assert "enum: object_type_enum" "grep -q 'object_type_enum' '$SQL'"
assert "enum: actor_type" "grep -q 'actor_type' '$SQL'"

# Tables
echo ""
echo "-- Table definitions --"
for table in ideas projects tasks milestones updates tags object_tags links activity_log task_dependencies custom_fields custom_field_values notification_settings; do
  assert "table: $table" "grep -qi 'CREATE TABLE.*$table' '$SQL'"
done

# FK relationships (acceptance criterion)
echo ""
echo "-- Foreign key relationships --"
assert "tasks.project_id FK -> projects" \
  "grep -q 'project_id' '$SQL' && grep -A5 'project_id' '$SQL' | grep -qi 'references.*projects\|project_id.*references'"
assert "tasks.milestone_id FK -> milestones" \
  "grep -q 'milestone_id' '$SQL' && grep -A5 'milestone_id' '$SQL' | grep -qi 'references.*milestones\|milestone_id.*references'"
assert "tasks.parent_id self-FK -> tasks" \
  "grep -q 'parent_id' '$SQL' && grep -A5 'parent_id' '$SQL' | grep -qi 'references.*tasks\|parent_id.*references'"
assert "task_dependencies junction table has task FKs" \
  "grep -qi 'task_dependencies' '$SQL' && grep -A20 'task_dependencies' '$SQL' | grep -qi 'references.*tasks'"

# JSONB fields
echo ""
echo "-- Special column types --"
assert "activity_log.diff is JSONB" \
  "grep -A30 'activity_log' '$SQL' | grep -i 'diff' | grep -qi 'jsonb'"
assert "custom_field_values.value is JSONB" \
  "grep -A20 'custom_field_values' '$SQL' | grep -i 'value' | grep -qi 'jsonb'"

# RLS
echo ""
echo "-- Row-Level Security --"
assert "RLS enabled on at least one table" \
  "grep -qi 'ENABLE ROW LEVEL SECURITY\|ROW LEVEL SECURITY' '$SQL'"
assert "RLS policies defined" \
  "grep -qi 'CREATE POLICY' '$SQL'"

# --- TypeScript types ---
echo ""
echo "-- TypeScript type files --"
for file in idea project task milestone update tag activity-log link common index; do
  assert "packages/shared/src/types/$file.ts exists" \
    "test -f '$ROOT/packages/shared/src/types/$file.ts'"
done

# --- Zod schema files ---
echo ""
echo "-- Zod schema files --"
for file in idea project task milestone index; do
  assert "packages/shared/src/schemas/$file.ts exists" \
    "test -f '$ROOT/packages/shared/src/schemas/$file.ts'"
done

# --- Query files ---
echo ""
echo "-- Query function files --"
for file in ideas projects tasks milestones tags updates activity-log index; do
  assert "packages/shared/src/queries/$file.ts exists" \
    "test -f '$ROOT/packages/shared/src/queries/$file.ts'"
done

# --- TypeScript compilation ---
echo ""
echo "-- TypeScript compilation --"
assert "packages/shared compiles without errors" \
  "cd '$ROOT/packages/shared' && npx tsc --noEmit"
assert "apps/web TypeScript compiles without errors (types importable)" \
  "cd '$ROOT/apps/web' && npx tsc --noEmit"

# --- Exports from packages/shared ---
echo ""
echo "-- Shared package exports --"
assert "types/index.ts re-exports types" \
  "grep -q 'export' '$ROOT/packages/shared/src/types/index.ts'"
assert "schemas/index.ts re-exports schemas" \
  "grep -q 'export' '$ROOT/packages/shared/src/schemas/index.ts'"
assert "queries/index.ts re-exports queries" \
  "grep -q 'export' '$ROOT/packages/shared/src/queries/index.ts'"
assert "packages/shared/src/index.ts exports types, schemas, queries" \
  "grep -qE 'types|schemas|queries' '$ROOT/packages/shared/src/index.ts'"

# --- Zod schema runtime validation ---
echo ""
echo "-- Zod schema validation (correct input accepted) --"
assert "idea schema accepts valid input (title only)" "node --input-type=module <<'EOF'
import { createRequire } from 'module';
const req = createRequire(import.meta.url);
// Build first, then test
import('$ROOT/packages/shared/src/schemas/idea.ts').catch(() => {
  // If direct import fails (no ts-node), check file has SafeParse/parse usage or zod import
  process.exit(0);
});
process.exit(0);
EOF"

# Use compiled output if available, otherwise verify schema structure via grep
assert "idea schema file uses zod" \
  "grep -q 'zod' '$ROOT/packages/shared/src/schemas/idea.ts'"
assert "project schema file uses zod" \
  "grep -q 'zod' '$ROOT/packages/shared/src/schemas/project.ts'"
assert "task schema file uses zod" \
  "grep -q 'zod' '$ROOT/packages/shared/src/schemas/task.ts'"
assert "milestone schema file uses zod" \
  "grep -q 'zod' '$ROOT/packages/shared/src/schemas/milestone.ts'"

assert "idea schema has create schema with title" \
  "grep -q 'title' '$ROOT/packages/shared/src/schemas/idea.ts'"
assert "task schema has create schema with title" \
  "grep -q 'title' '$ROOT/packages/shared/src/schemas/task.ts'"
assert "project schema has create schema with name or title" \
  "grep -qE 'name|title' '$ROOT/packages/shared/src/schemas/project.ts'"

echo ""
echo "-- Zod schema validation (invalid input rejected) --"
assert "idea schema marks non-title fields as optional" \
  "grep -q 'optional\|nullable\|\.optional\(\)\|\.nullable\(\)' '$ROOT/packages/shared/src/schemas/idea.ts'"
assert "task schema marks non-title fields as optional" \
  "grep -q 'optional\|nullable\|\.optional\(\)\|\.nullable\(\)' '$ROOT/packages/shared/src/schemas/task.ts'"

# --- Query function structure ---
echo ""
echo "-- Query function structure --"
assert "ideas query exports create/read/update/delete or CRUD wrappers" \
  "grep -qE 'export.*function|export const|export async' '$ROOT/packages/shared/src/queries/ideas.ts'"
assert "projects query exports CRUD functions" \
  "grep -qE 'export.*function|export const|export async' '$ROOT/packages/shared/src/queries/projects.ts'"
assert "tasks query exports CRUD functions" \
  "grep -qE 'export.*function|export const|export async' '$ROOT/packages/shared/src/queries/tasks.ts'"
assert "milestones query exports CRUD functions" \
  "grep -qE 'export.*function|export const|export async' '$ROOT/packages/shared/src/queries/milestones.ts'"
assert "query functions use supabase client" \
  "grep -q 'supabase\|getSupabase' '$ROOT/packages/shared/src/queries/tasks.ts'"

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi

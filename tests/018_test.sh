#!/bin/bash
set -e
PASS=0; FAIL=0; ERRORS=""

assert() {
  local desc="$1"; shift
  if ("$@") >/dev/null 2>&1; then
    PASS=$((PASS + 1)); echo "  ✓ $desc"
  else
    FAIL=$((FAIL + 1))
    ERRORS="$ERRORS\n  ✗ $desc\n    cmd: $*"
    echo "  ✗ $desc"
  fi
}

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo ""
echo "=== Task 018: Google Calendar Integration & Scheduler Agent ==="
echo ""

# ── File existence ─────────────────────────────────────────────────────────────
echo "--- Required files ---"
assert "google-calendar.ts exists"          test -f "$ROOT/packages/shared/src/integrations/google-calendar.ts"
assert "scheduler.ts exists"                test -f "$ROOT/packages/shared/src/ai/scheduler.ts"
assert "scheduler-system.ts exists"         test -f "$ROOT/packages/shared/src/ai/prompts/scheduler-system.ts"
assert "google/callback route exists"       test -f "$ROOT/apps/web/app/api/integrations/google/callback/route.ts"
assert "google/calendar route exists"       test -f "$ROOT/apps/web/app/api/integrations/google/calendar/route.ts"
assert "ai/schedule route exists"           test -f "$ROOT/apps/web/app/api/ai/schedule/route.ts"
assert "ScheduleButton.tsx exists"          test -f "$ROOT/apps/web/components/tasks/ScheduleButton.tsx"
assert "CalendarSettings.tsx exists"        test -f "$ROOT/apps/web/components/settings/CalendarSettings.tsx"

# ── Google Calendar integration lib ──────────────────────────────────────────
echo ""
echo "--- Google Calendar integration ---"
assert "google-calendar uses Google Calendar API v3" \
  grep -qE "googleapis|google-auth|calendar/v3|calendar\.events|oauth2" \
    "$ROOT/packages/shared/src/integrations/google-calendar.ts"

assert "google-calendar exports OAuth URL function" \
  grep -qE "export.*function.*[Aa]uth|export.*[Oo]auth[Uu]rl|export.*[Aa]uth[Uu]rl|getAuthUrl|generateAuthUrl|oauth" \
    "$ROOT/packages/shared/src/integrations/google-calendar.ts"

assert "google-calendar exports token exchange function" \
  grep -qE "export.*function.*[Tt]oken|exchangeCode|getToken|exchangeToken|callback" \
    "$ROOT/packages/shared/src/integrations/google-calendar.ts"

assert "google-calendar exports function to fetch events" \
  grep -qE "export.*function.*[Ee]vent|listEvents|getEvents|fetchEvents" \
    "$ROOT/packages/shared/src/integrations/google-calendar.ts"

assert "google-calendar exports availability check function" \
  grep -qE "export.*function.*[Aa]vail|checkAvailability|isAvailable|freebusy|freeBusy" \
    "$ROOT/packages/shared/src/integrations/google-calendar.ts"

assert "google-calendar exports event creation function" \
  grep -qE "export.*function.*[Cc]reate.*[Ee]vent|createEvent|insertEvent" \
    "$ROOT/packages/shared/src/integrations/google-calendar.ts"

assert "google-calendar checks availability before creating event" \
  grep -qE "avail|freebusy|freeBusy|busy|conflict|double.book" \
    "$ROOT/packages/shared/src/integrations/google-calendar.ts"

assert "google-calendar includes task link in event description" \
  grep -qE "description|task.*link|link.*task|taskId|task_id" \
    "$ROOT/packages/shared/src/integrations/google-calendar.ts"

assert "google-calendar handles two-way sync (webhooks or polling)" \
  grep -qE "webhook|watch|sync|channel|push.notification|delete.*task|update.*task" \
    "$ROOT/packages/shared/src/integrations/google-calendar.ts"

# ── AI Scheduler agent ─────────────────────────────────────────────────────────
echo ""
echo "--- Scheduler agent ---"
assert "scheduler exports a function" \
  grep -qE "^export (async )?function|^export const" \
    "$ROOT/packages/shared/src/ai/scheduler.ts"

assert "scheduler uses Anthropic client" \
  grep -qE "getAnthropicClient|Anthropic|anthropic" \
    "$ROOT/packages/shared/src/ai/scheduler.ts"

assert "scheduler uses scheduler system prompt" \
  grep -qE "schedulerSystem|scheduler.system|prompts/scheduler" \
    "$ROOT/packages/shared/src/ai/scheduler.ts"

assert "scheduler reads Google Calendar for availability" \
  grep -qE "google.calendar|checkAvailability|isAvailable|calendar|listEvents|getEvents" \
    "$ROOT/packages/shared/src/ai/scheduler.ts"

assert "scheduler creates calendar events for high-priority tasks" \
  grep -qE "createEvent|high.priority|priority|scheduleTask" \
    "$ROOT/packages/shared/src/ai/scheduler.ts"

assert "scheduler respects working hours" \
  grep -qE "working.hours|workingHours|work_hours|workHours|startHour|endHour|9.*5|business.hours" \
    "$ROOT/packages/shared/src/ai/scheduler.ts"

assert "scheduler uses task expected_hours for duration" \
  grep -qE "expected_hours|duration|hours" \
    "$ROOT/packages/shared/src/ai/scheduler.ts"

assert "scheduler does not double-book" \
  grep -qE "avail|conflict|double.book|busy|freebusy|freeBusy" \
    "$ROOT/packages/shared/src/ai/scheduler.ts"

assert "scheduler logs activity (ai_scheduler actor)" \
  grep -qE "ai_scheduler|logActivity|activity" \
    "$ROOT/packages/shared/src/ai/scheduler.ts"

# ── Scheduler system prompt ───────────────────────────────────────────────────
echo ""
echo "--- Scheduler system prompt ---"
assert "scheduler-system exports a string/const" \
  grep -qE "^export (const|default)" \
    "$ROOT/packages/shared/src/ai/prompts/scheduler-system.ts"

assert "scheduler-system mentions calendar/scheduling" \
  grep -qiE "calendar|schedul|availab" \
    "$ROOT/packages/shared/src/ai/prompts/scheduler-system.ts"

assert "scheduler-system mentions working hours" \
  grep -qiE "working hours|work hours|business hours|9.*5|monday.*friday" \
    "$ROOT/packages/shared/src/ai/prompts/scheduler-system.ts"

assert "scheduler-system mentions high-priority tasks" \
  grep -qiE "priority|high.priority|urgent|impact" \
    "$ROOT/packages/shared/src/ai/prompts/scheduler-system.ts"

assert "scheduler-system mentions double-booking / availability" \
  grep -qiE "double.book|availab|conflict|busy|free" \
    "$ROOT/packages/shared/src/ai/prompts/scheduler-system.ts"

# ── OAuth callback route ──────────────────────────────────────────────────────
echo ""
echo "--- Google OAuth callback route ---"
assert "callback route exports GET handler" \
  grep -qE "export.*GET|export async function GET" \
    "$ROOT/apps/web/app/api/integrations/google/callback/route.ts"

assert "callback route handles OAuth code parameter" \
  grep -qE "code|searchParams|query" \
    "$ROOT/apps/web/app/api/integrations/google/callback/route.ts"

assert "callback route exchanges code for tokens" \
  grep -qE "exchangeCode|getToken|token|exchange" \
    "$ROOT/apps/web/app/api/integrations/google/callback/route.ts"

assert "callback route has error handling" \
  grep -qE "catch|try|status.*500|500|error" \
    "$ROOT/apps/web/app/api/integrations/google/callback/route.ts"

# ── Calendar API route ────────────────────────────────────────────────────────
echo ""
echo "--- Calendar API route ---"
assert "calendar route exports GET handler" \
  grep -qE "export.*GET|export async function GET" \
    "$ROOT/apps/web/app/api/integrations/google/calendar/route.ts"

assert "calendar route fetches events or availability" \
  grep -qE "event|avail|listEvents|getEvents|calendar" \
    "$ROOT/apps/web/app/api/integrations/google/calendar/route.ts"

assert "calendar route has error handling" \
  grep -qE "catch|try|status.*500|500|error" \
    "$ROOT/apps/web/app/api/integrations/google/calendar/route.ts"

# ── AI schedule route ─────────────────────────────────────────────────────────
echo ""
echo "--- AI schedule route ---"
assert "schedule route exports POST handler" \
  grep -qE "export.*POST|export async function POST" \
    "$ROOT/apps/web/app/api/ai/schedule/route.ts"

assert "schedule route calls scheduler" \
  grep -qE "scheduler|schedule|runScheduler" \
    "$ROOT/apps/web/app/api/ai/schedule/route.ts"

assert "schedule route has error handling" \
  grep -qE "catch|try|status.*500|500|error" \
    "$ROOT/apps/web/app/api/ai/schedule/route.ts"

# ── ScheduleButton component ──────────────────────────────────────────────────
echo ""
echo "--- ScheduleButton component ---"
assert "ScheduleButton is a client component" \
  grep -q "use client" \
    "$ROOT/apps/web/components/tasks/ScheduleButton.tsx"

assert "ScheduleButton renders a button" \
  grep -qiE "<button|<Button" \
    "$ROOT/apps/web/components/tasks/ScheduleButton.tsx"

assert "ScheduleButton has loading state" \
  grep -qE "loading|isLoading|pending|disabled" \
    "$ROOT/apps/web/components/tasks/ScheduleButton.tsx"

assert "ScheduleButton calls schedule API" \
  grep -qE "fetch|api/ai/schedule|api/integrations/google|schedule" \
    "$ROOT/apps/web/components/tasks/ScheduleButton.tsx"

assert "ScheduleButton has Schedule label" \
  grep -qiE "Schedule|schedule" \
    "$ROOT/apps/web/components/tasks/ScheduleButton.tsx"

assert "ScheduleButton shows scheduled date/time when scheduled" \
  grep -qE "scheduled|date|time|calendar" \
    "$ROOT/apps/web/components/tasks/ScheduleButton.tsx"

# ── CalendarSettings component ────────────────────────────────────────────────
echo ""
echo "--- CalendarSettings component ---"
assert "CalendarSettings is a client component" \
  grep -q "use client" \
    "$ROOT/apps/web/components/settings/CalendarSettings.tsx"

assert "CalendarSettings has Google account connect action" \
  grep -qiE "connect|oauth|auth|google|sign.in|link" \
    "$ROOT/apps/web/components/settings/CalendarSettings.tsx"

assert "CalendarSettings has disconnect/unlink action" \
  grep -qiE "disconnect|unlink|remove|revoke" \
    "$ROOT/apps/web/components/settings/CalendarSettings.tsx"

assert "CalendarSettings has working hours configuration" \
  grep -qiE "working.hours|work.hours|workingHours|start.*hour|end.*hour|from.*to|schedule.hours" \
    "$ROOT/apps/web/components/settings/CalendarSettings.tsx"

assert "CalendarSettings has auto-schedule toggle" \
  grep -qiE "auto.schedul|autoSchedule|auto_schedule|toggle|checkbox|switch" \
    "$ROOT/apps/web/components/settings/CalendarSettings.tsx"

assert "CalendarSettings has calendar selection" \
  grep -qiE "calendar.*select|select.*calendar|calendarId|calendar_id|which calendar" \
    "$ROOT/apps/web/components/settings/CalendarSettings.tsx"

# ── Settings page integration ─────────────────────────────────────────────────
echo ""
echo "--- Settings page integration ---"
assert "settings page renders CalendarSettings" \
  grep -qrE "CalendarSettings|calendar.settings" \
    "$ROOT/apps/web/app/settings"

# ── Task scheduling visual indicator ─────────────────────────────────────────
echo ""
echo "--- Scheduled task visual indicator ---"
assert "ScheduleButton or scheduling indicator wired to task detail or list" \
  grep -qrE "ScheduleButton|scheduleButton|scheduled_at|schedule.*indicator|calendar.*indicator" \
    "$ROOT/apps/web/components/tasks" \
    "$ROOT/apps/web/app"

# ── TypeScript compilation ────────────────────────────────────────────────────
echo ""
echo "--- TypeScript compilation ---"
assert "shared package compiles without errors" \
  bash -c 'cd "'"$ROOT"'/packages/shared" && ERRS=$(npx tsc --noEmit 2>&1 | grep "error TS" | grep -v "TS2307\|Cannot find module.*expo" || true); [ -z "$ERRS" ]'

assert "web app compiles without errors" \
  bash -c 'cd "'"$ROOT"'/apps/web" && ERRS=$(npx tsc --noEmit 2>&1 | grep "error TS" | grep -v "TS2307\|TS7006\|Cannot find module.*expo" || true); [ -z "$ERRS" ]'

echo ""
if [ $FAIL -gt 0 ]; then
  echo "FAILED: $PASS passed, $FAIL failed"
  echo -e "$ERRORS"
  exit 1
else
  echo "PASSED: $PASS passed"
fi

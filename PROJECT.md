# Task Tree

## Goal

A personal project management system with AI-powered organization, quick capture, and intelligent planning — featuring an object-oriented hierarchy inspired by Workfront, visual DAG/tree task views, and multi-agent AI assistants for triaging, refining, planning, and prioritizing work.

## Tech Stack

| Layer           | Technology                                              |
| --------------- | ------------------------------------------------------- |
| Web Frontend    | Next.js (TypeScript), App Router                        |
| Mobile Frontend | React Native + Expo (TypeScript), Expo Router           |
| Backend / DB    | Supabase (Postgres + Auth + Realtime + RLS)             |
| Shared Logic    | Monorepo `packages/shared` — types, queries, validation |
| AI              | Claude API via Anthropic SDK (`@anthropic-ai/sdk`)      |
| Integrations    | Google Calendar API, Google Docs API (future)           |
| Notifications   | Expo Push (mobile) + in-app badge/banner                |

Both frontends use the Supabase client SDK directly but import shared TypeScript types, query functions, and validation schemas from `packages/shared`.

## Project Structure

```
apps/
  web/              # Next.js app (App Router)
  mobile/           # React Native + Expo app (Expo Router)
packages/
  shared/           # Shared types, Supabase queries, Zod schemas
supabase/
  migrations/       # SQL migration files
  seed.sql          # Seed data (optional)
```

## Conventions

- Monorepo managed with npm/pnpm workspaces
- All types defined in `packages/shared/src/types/`
- All Supabase query functions in `packages/shared/src/queries/`
- All Zod validation schemas in `packages/shared/src/schemas/`
- Supabase client initialized in `packages/shared/src/lib/supabase.ts`
- Web pages use Next.js App Router (`app/` directory)
- Mobile screens use Expo Router (`app/` directory)
- Single-user first — auth and multi-tenancy added later
- Archive, not delete — items are hidden but preserved
- Rich text stored as JSON (e.g., TipTap/ProseMirror JSON format)
- Activity logging on all CRUD operations (user + AI actions)
- All objects have only `title`/`name` as required field (beyond auto fields)

## Architecture Notes

### Object Model

Seven core objects: **Idea**, **Project**, **Task**, **Milestone**, **Update**, **Tag**, **Activity Log Entry**.

- **Idea** — freeform capture object, lives in inbox until processed by AI or user
- **Project** — container for tasks/milestones, has stage (`idea` → `refinement` → `planning` → `execution` → `complete`) and status (`not_started`, `active`, `on_hold`, `complete`, `archived`)
- **Task** — core work unit; belongs to a project (optional), has subtasks via self-referencing `parent_id` (unlimited nesting), dependencies via `blocked_by` junction table
- **Milestone** — groups tasks within a project; `sequential` or `parallel` execution mode
- **Update** — timestamped note attached to a Project or Task
- **Tag** — cross-object label (Ideas, Projects, Tasks) with color
- **Activity Log** — every action logged with actor (user/AI agent), action, diff

### Key Relationships

- Tasks ↔ Projects: `tasks.project_id` (nullable FK)
- Tasks ↔ Milestones: `tasks.milestone_id` (nullable FK)
- Tasks ↔ Tasks (subtasks): `tasks.parent_id` (nullable self-FK)
- Tasks ↔ Tasks (dependencies): `task_dependencies` junction table
- Tags ↔ Objects: `object_tags` junction table (polymorphic)
- Links ↔ Objects: `links` table (polymorphic)
- Updates ↔ Objects: `updates` table (`parent_type` + `parent_id`)

### Computed Fields

- `project.progress` = rolled up from task completion within the project
- `project.expected_hours` = sum of task `expected_hours`
- `project.actual_hours` = sum of task `actual_hours`
- `task.progress` = manual or auto-computed from subtask completion
- `task.urgency` = manual or derived from deadline proximity

### AI Agent Architecture

Six modular agents, each with its own skill/instruction set:

1. **Processor** — parses ideas, creates structured objects, files into hierarchy
2. **Refiner** — interview mode with guided prompts to clarify and structure objects
3. **Planner** — analyzes all work, applies scoring framework, generates prioritized list
4. **Prioritizer** — scores tasks/projects on impact × urgency ÷ effort
5. **Archiver** — identifies and suggests archiving completed/stale items
6. **Scheduler** — reads Google Calendar, auto-schedules work blocks

### Scoring Framework (Planner)

Priority = (impact_score × urgency_factor) ÷ effort_factor
- Impact: manual 1-10 score
- Urgency: manual enum or derived from deadline proximity
- Effort: from expected_hours (lower effort + high impact = higher priority)

### Navigation

- **Web**: Top nav bar + left sidebar per page + settings (top-left) + grid modal (top-right)
- **Mobile**: Bottom tabs + grid modal (top-right) + no sidebar (full-width)
- **Default landing**: Projects list

### API Contracts

All data access goes through Supabase client SDK (no custom API layer). Shared query functions in `packages/shared` wrap Supabase calls with proper typing and error handling. Realtime subscriptions used for live updates.

### Google Calendar Integration

- OAuth-based auth
- Read: view events, check availability
- Write: create events from tasks, block focused work time
- Two-way sync: calendar changes reflect in app and vice versa

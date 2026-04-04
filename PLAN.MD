# Task Tree — Product Specification

## Overview

**Task Tree** is a personal project management system with AI-powered organization, quick capture, and intelligent planning. It features an object-oriented hierarchy inspired by Workfront, a visual DAG/tree task view, and multi-agent AI assistants for triaging, refining, planning, and prioritizing work.

**Target:** Single-user first (personal use), with auth + multi-tenancy added later.

---

## Tech Stack

| Layer           | Technology                                               |
| --------------- | -------------------------------------------------------- |
| Web Frontend    | Next.js (TypeScript)                                     |
| Mobile Frontend | React Native + Expo                                      |
| Backend / DB    | Supabase (Postgres + Auth + Realtime)                    |
| Shared Logic    | Monorepo `packages/shared` — types, queries, validation  |
| AI              | Claude API (via Anthropic SDK)                           |
| Integrations    | Google Calendar API, Google Docs API                     |
| Notifications   | Push (mobile) + in-app badge/banner (toggle in settings) |

Both frontends use the Supabase client SDK directly but import shared TypeScript types, query functions, and validation schemas from `packages/shared`.

---

## Object Model

All objects are built in an abstracted, decoupled way. Each has a default field set that can be extended with custom fields later. No fields are mandatory except the object name/title.

### 1. Idea

The quick-capture object. A freeform text dump that lives in an inbox until processed by the AI or the user.

| Field        | Type      | Required       | Notes                                     |
| ------------ | --------- | -------------- | ----------------------------------------- |
| `id`         | UUID      | auto           |                                           |
| `title`      | string    | auto-generated | AI generates from content if not provided |
| `content`    | rich text | yes            | The brain dump — freeform text            |
| `status`     | enum      | auto           | `unprocessed`, `processed`, `archived`    |
| `tags`       | tag[]     | no             | Cross-object tagging                      |
| `deadline`   | datetime  | no             | Triggers notifications if set             |
| `created_at` | datetime  | auto           |                                           |
| `updated_at` | datetime  | auto           |                                           |

**Behaviors:**

- Created via the **Quick Capture** button — opens a rich text editor, no required fields
- User can save and start a new one (multiple capture sessions)
- **"Process" button** — AI parses the idea, determines what it is (task, project, note), and files it into the structure. Logged in activity feed.
- **"Refine" button** — enters interview mode with the AI, which asks guided questions + allows freeform input to clarify and structure the idea

---

### 2. Project

A container for organized work with milestones, tasks, and a planning structure.

| Field                | Type           | Required | Notes                                                     |
| -------------------- | -------------- | -------- | --------------------------------------------------------- |
| `id`                 | UUID           | auto     |                                                           |
| `title`              | string         | yes      | Only required field                                       |
| `description`        | rich text      | no       |                                                           |
| `log`                | rich text      | no       | Built-in rich text document (like a personal Google Doc)  |
| `updates`            | update[]       | no       | Timestamped notes (simple list, not threaded)             |
| `goals`              | rich text      | no       | What this project aims to achieve                         |
| `status`             | enum           | auto     | See status values below                                   |
| `stage`              | enum           | no       | `idea`, `refinement`, `planning`, `execution`, `complete` |
| `progress`           | number (0-100) | computed | Rolled up from task completion within the project         |
| `impact_description` | rich text      | no       | Freeform text explaining the impact                       |
| `impact_score`       | number (1-10)  | no       | Quantified impact — feeds into planning framework         |
| `expected_hours`     | number         | computed | Sum of all task `expected_hours` within the project       |
| `actual_hours`       | number         | computed | Sum of all task `actual_hours` within the project         |
| `deadline`           | datetime       | no       | Triggers notifications if set                             |
| `tags`               | tag[]          | no       | Cross-object tagging                                      |
| `links`              | link[]         | no       | External resources, Claude session links, etc.            |
| `created_at`         | datetime       | auto     |                                                           |
| `updated_at`         | datetime       | auto     |                                                           |

**Status values (project):** `not_started`, `active`, `on_hold`, `complete`, `archived`

**Stage values:** `idea` → `refinement` → `planning` → `execution` → `complete`

- Stage tells you _what kind of work_ is needed next
- Status tells you _whether work is happening_

---

### 3. Task

The core work unit. Tasks can belong to a project or exist standalone. Tasks can have subtasks (unlimited nesting — same Task object with a `parent_id`).

| Field            | Type           | Required | Notes                                                            |
| ---------------- | -------------- | -------- | ---------------------------------------------------------------- |
| `id`             | UUID           | auto     |                                                                  |
| `title`          | string         | yes      | Only required field. If no goal is set, title = goal             |
| `description`    | rich text      | no       | What needs to be done                                            |
| `goal`           | rich text      | no       | Defaults to title if empty                                       |
| `log`            | rich text      | no       | Built-in rich text document for on-the-go notes                  |
| `updates`        | update[]       | no       | Timestamped notes                                                |
| `status`         | enum           | auto     | See status values below                                          |
| `progress`       | number (0-100) | no       | Manual or computed from subtasks                                 |
| `order`          | number         | auto     | Position within parent (project or parent task)                  |
| `expected_hours` | number         | no       | How long you thought it would take                               |
| `actual_hours`   | number         | no       | How long it actually took                                        |
| `deadline`       | datetime       | no       | Triggers notifications if approaching                            |
| `impact_score`   | number (1-10)  | no       | Feeds into planning framework                                    |
| `urgency`        | enum           | no       | `low`, `medium`, `high`, `critical` — manual or deadline-derived |
| `tags`           | tag[]          | no       | Cross-object tagging                                             |
| `links`          | link[]         | no       | External resources, Claude sessions, etc.                        |
| `blocked_by`     | task[]         | no       | Chain of prerequisite tasks blocking this one                    |
| `project_id`     | UUID           | no       | Null = standalone task                                           |
| `milestone_id`   | UUID           | no       | Which milestone this task belongs to (if any)                    |
| `parent_id`      | UUID           | no       | Null = top-level task. Set = subtask of that task                |
| `created_at`     | datetime       | auto     |                                                                  |
| `updated_at`     | datetime       | auto     |                                                                  |

**Status values (task — default set, extendable with custom statuses):**

- `ready` — Ready to be worked on
- `in_progress` — Actively being worked on (progress % shown)
- `blocked` — Blocked by another task (shows blocked-by chain)
- `done` — Completed
- Custom statuses can be added per-project or globally

**Subtask behavior:**

- A subtask is a Task with `parent_id` set to another Task's `id`
- Unlimited nesting depth
- Parent task progress can auto-compute from subtask completion
- In tree view, clicking a task node shows the subtree of its subtasks

---

### 4. Milestone

A grouping mechanism for tasks within a project. Defines phases or parallel tracks.

| Field            | Type     | Required | Notes                                 |
| ---------------- | -------- | -------- | ------------------------------------- |
| `id`             | UUID     | auto     |                                       |
| `title`          | string   | yes      |                                       |
| `description`    | string   | no       |                                       |
| `order`          | number   | auto     | Position within the project           |
| `execution_mode` | enum     | auto     | `sequential` or `parallel`            |
| `project_id`     | UUID     | yes      | Milestones only exist inside projects |
| `created_at`     | datetime | auto     |                                       |

**Behaviors:**

- Tasks within a milestone can be sequential or parallel (set per milestone)
- Milestones themselves are ordered sequentially within a project
- Users can multi-select tasks and group them into a milestone
- AI planning agent can create/assign milestones automatically

---

### 5. Update (embedded object)

A simple timestamped note attached to any Project or Task.

| Field         | Type      | Notes                        |
| ------------- | --------- | ---------------------------- |
| `id`          | UUID      |                              |
| `content`     | rich text | The note content             |
| `parent_type` | enum      | `project` or `task`          |
| `parent_id`   | UUID      | Which object this belongs to |
| `created_at`  | datetime  | Timestamp shown in the list  |

---

### 6. Tag

Cross-object labels for filtering and grouping.

| Field   | Type   | Notes                           |
| ------- | ------ | ------------------------------- |
| `id`    | UUID   |                                 |
| `name`  | string | e.g., "career", "dev", "health" |
| `color` | string | Hex color for display           |

Tags can be applied to Ideas, Projects, and Tasks. Enables cross-project filtering (e.g., show all "career" items across everything).

---

### 7. Activity Log Entry

Every action in the system is logged — both user and AI actions.

| Field         | Type     | Notes                                                                           |
| ------------- | -------- | ------------------------------------------------------------------------------- |
| `id`          | UUID     |                                                                                 |
| `actor`       | enum     | `user` or `ai_agent_name`                                                       |
| `action`      | string   | What happened (e.g., "created task", "moved idea to project", "auto-scheduled") |
| `object_type` | enum     | `idea`, `project`, `task`, `milestone`                                          |
| `object_id`   | UUID     | Which object was affected                                                       |
| `diff`        | JSON     | Before/after snapshot of changed fields                                         |
| `created_at`  | datetime |                                                                                 |

**Two views:**

- **Global activity feed** — all activity across the entire system
- **Per-object log** — filtered to a specific project or task (shown on its detail page)

Clicking an activity entry shows what changed (the diff).

---

## Pages & Navigation

### Navigation Structure

**Desktop:**

- **Top nav bar** — switches between main pages (Projects, Ideas, Planner, Activity, Search)
- **Settings icon** — top left
- **Grid icon** — top right, opens a modal with icons for all pages
- **Left sidebar** — within each page, navigates to sections/sub-views on that page

**Mobile:**

- **Bottom tabs** — same pages as top nav, supports swipe to switch
- **Grid icon** — top right, same modal
- **No left sidebar** — content is full-width
- **Settings** — accessible from grid modal or tab

**Default landing page:** Projects list

---

### Page 1: Projects List (Home)

The default view. Shows all projects in a list.

**Each row shows:**

- Project title
- Stage badge (`idea`, `refinement`, `planning`, `execution`, `complete`)
- Status indicator
- Progress bar (rolled up from tasks)
- Impact score
- Deadline (if set)
- Tag chips

**Left sidebar sections (desktop):**

- All Projects
- By Stage (filtered views)
- By Tag
- Archived

**Actions:**

- Click project → opens Project Detail page
- "+ New Project" button
- Filter / sort controls
- Search bar

---

### Page 2: Project Detail

Dedicated page for a single project. Shows all project fields + task views.

**Header area:**

- Title, stage badge, status, progress bar
- Impact score + description
- Hours summary (expected vs actual, rolled up)
- Deadline
- Tags, Links

**Tabs / view switcher for tasks:**

1. **List View (table)** — ordered task list with columns for status, progress, deadline, hours, tags. Sortable and filterable.

2. **Tree View (DAG)** — visual tree flowing top to bottom. Each task is a node. Branches represent subtasks. Clicking a node navigates into that subtask's subtree. The UI should look like an actual tree structure.

3. **Kanban Board** — columns by status (Ready, In Progress, Blocked, Done + custom). Drag and drop to change status.

4. **Gantt Timeline** — horizontal timeline with task bars. Shows dependencies as lines between bars. Milestones as diamond markers.

5. **Dependency Graph** — shows dependency lines between tasks (which tasks block which).

**Additional sections (in left sidebar on desktop):**

- Overview (project fields)
- Tasks (the view switcher above)
- Log (rich text editor)
- Updates (timestamped notes list)
- Activity (per-object activity log)
- Settings (project-specific custom statuses, etc.)

**Task interaction:**

- **Hover** over a task → shows preview tooltip (title, status, progress, deadline)
- **Click** a task → opens Task Detail page (new page)

---

### Page 3: Task Detail

Dedicated page for a single task.

**Shows all task fields:**

- Title, status, progress
- Goal, description
- Expected hours vs actual hours
- Deadline, urgency
- Blocked-by chain (visual — shows prerequisite tasks with links)
- Tags, links
- Parent task breadcrumb (if subtask)
- Project breadcrumb (if in a project)

**Sections:**

- Details (all fields above)
- Subtasks (if any — same view options: list, tree, kanban)
- Log (rich text editor)
- Updates (timestamped notes — add via button or three-dot menu on mobile)
- Activity (per-object log)

---

### Page 4: Ideas (Inbox)

The quick-capture hub.

**Main area:** List of all ideas, sorted by newest first.

**Each row shows:**

- Auto-generated title (or first line of content)
- Status badge (`unprocessed`, `processed`, `archived`)
- Created date
- Tags, deadline (if set)

**Quick Capture flow:**

- Big "+ Capture" button (always visible, also accessible globally from any page)
- Opens a full rich text editor — no required fields, just start typing
- "Save" saves and stays on the editor (for another dump)
- "Save & Close" saves and returns to inbox
- Each save creates a separate Idea object

**Per-idea actions:**

- **"Process"** — AI parses, files into structure, logged in activity
- **"Refine"** — AI interview mode (guided prompts + freeform input)
- **Archive**
- Edit, delete

---

### Page 5: Planner

The AI-powered prioritization dashboard. Two views:

**Quick View (ranked list):**

- Single prioritized list of "what to work on next"
- Shows task/project title, impact score, urgency, deadline proximity, effort estimate
- Color-coded by priority tier

**Detail View (dashboard):**

- Scoring breakdown visible per item
- Factor weights (impact, urgency, effort) shown with sliders to adjust
- Timeline view of upcoming deadlines
- Blocked items section (what's stuck and why)

**Planning framework scoring factors:**

- Impact score (manual 1-10)
- Urgency (manual or derived from deadline proximity)
- Effort estimate (from expected hours — lower effort + high impact = prioritize)

---

### Page 6: Activity Feed

Global activity log. Every action in the system.

**Shows:**

- Timestamp
- Actor (you or which AI agent)
- Action description
- Object link (click to go to the affected item)
- Diff preview (expandable — shows what changed)

**Filters:**

- By actor (user, specific AI agent)
- By object type (idea, project, task)
- By action type (created, updated, moved, archived, AI-processed)
- Date range

---

### Page 7: Search & Filters

**Search bar** — global, searches across all object types (ideas, projects, tasks, updates, logs).

**Saved filters** — create and save filter presets for quick access.

**Query builder** — full field + operator + value builder (like Workfront's):

- Field: any field on any object (status, tag, deadline, impact_score, etc.)
- Operator: equals, contains, greater than, less than, is empty, is not empty, etc.
- Value: typed or selected from dropdowns
- Combine with AND / OR logic
- Save as named filter

---

## AI Agent System

Each AI behavior is a dedicated agent with its own skill/instruction set stored in a skills directory. This keeps behaviors modular, testable, and independently improvable.

### Agent: Processor

**Trigger:** User clicks "Process" on an Idea.

**Behavior:**

- Reads the idea content
- Determines what it is (new project, new task, subtask of existing task, update to existing project, etc.)
- Creates the appropriate object(s) in the system
- Files them in the right place (assigns to project, sets parent task, etc.)
- Logs all actions to the activity feed

### Agent: Refiner

**Trigger:** User clicks "Refine" on an Idea, Project, or Task.

**Behavior:**

- Enters interview mode — presents guided prompts relevant to the object type
- Each prompt has a suggested answer / multiple-choice options AND a freeform text input
- Asks about: clarity of goals, scope, dependencies, timeline, effort, impact
- Ensures the object is well-defined and actionable
- Updates the object fields based on the conversation
- Can suggest splitting into subtasks, creating milestones, etc.

### Agent: Planner

**Trigger:** User opens the Planner page, or manually triggers "Plan" on a project.

**Behavior:**

- Analyzes all active projects and tasks
- Applies the scoring framework (impact × urgency ÷ effort)
- Generates the prioritized list
- Can suggest task ordering, milestone grouping, deadline adjustments
- Can auto-schedule time blocks on Google Calendar

### Agent: Prioritizer

**Trigger:** Runs as part of the Planner, or when new tasks are added.

**Behavior:**

- Scores each task/project based on the planning framework factors
- Derives urgency from deadline proximity if not manually set
- Flags items that need attention (approaching deadlines, high-impact blocked items)
- Updates priority rankings

### Agent: Archiver

**Trigger:** Periodic or manual — cleans up completed/stale items.

**Behavior:**

- Identifies completed projects/tasks past a threshold
- Suggests archiving stale ideas
- Moves items to archived status
- Logs all actions

### Agent: Scheduler

**Trigger:** User requests auto-scheduling, or Planner suggests it.

**Behavior:**

- Reads Google Calendar for availability
- Creates calendar events for high-priority tasks
- Blocks focused work time based on effort estimates
- Two-way sync — if calendar event is moved, updates the task
- Respects working hours and existing commitments

---

## Integrations

### Google Calendar

- **Read:** View calendar events, check availability
- **Write:** Create events from tasks, block time for focused work
- **Auto-schedule:** AI Scheduler agent blocks time based on priorities and effort estimates
- **Two-way sync:** Changes in calendar reflect in the app and vice versa

### Google Docs (Future / Optional)

- Each project can optionally link to a Google Doc
- The built-in rich text log is the primary experience
- Google Docs integration is a secondary option for users who prefer it

---

## Notifications

**Toggle in settings:** Push (mobile) + in-app badge/banner, independently.

**Triggers:**

- Deadline approaching (configurable: 1 day, 3 days, 1 week before)
- AI agent completed a processing action (idea filed, schedule created)
- Blocked task becomes unblocked (dependency completed)
- Items requiring attention flagged by Planner

---

## Data Model Summary (Supabase Tables)

```
ideas
  id, title, content, status, deadline, created_at, updated_at

projects
  id, title, description, log, goals, status, stage, impact_description,
  impact_score, deadline, created_at, updated_at

tasks
  id, title, description, goal, log, status, progress, order,
  expected_hours, actual_hours, deadline, urgency, impact_score,
  project_id (FK → projects, nullable),
  milestone_id (FK → milestones, nullable),
  parent_id (FK → tasks, nullable, self-referencing),
  created_at, updated_at

milestones
  id, title, description, order, execution_mode, project_id (FK → projects),
  created_at

updates
  id, content, parent_type, parent_id, created_at

tags
  id, name, color

object_tags (junction table)
  id, tag_id (FK → tags), object_type, object_id

links
  id, url, label, object_type, object_id

activity_log
  id, actor, action, object_type, object_id, diff (JSONB), created_at

task_dependencies (junction table)
  id, task_id (FK → tasks), blocked_by_task_id (FK → tasks)

custom_fields (future extensibility)
  id, name, field_type, object_type, created_at

custom_field_values
  id, custom_field_id (FK → custom_fields), object_id, value (JSONB)

notification_settings
  id, push_enabled, in_app_enabled, deadline_warning_days (int[])
```

---

## Key UX Behaviors

1. **Quick Capture is always accessible** — global button from any page, opens rich text editor with zero required fields
2. **Hover preview on tasks** — shows title, status, progress, deadline without leaving the page
3. **Click opens dedicated page** — every object has its own full page
4. **Three-dot menu (mobile)** — access to add updates, edit log, change status, process/refine
5. **Multi-select tasks** — to bulk-assign to a milestone, change status, add tags
6. **Drag-and-drop** — in kanban view, in task ordering, in milestone assignment
7. **Archive, not delete** — items are hidden but preserved. No soft-delete/trash.
8. **Rich text editor** — used for idea capture, project/task logs, updates. Built-in, not Google Docs.
9. **Breadcrumb navigation** — on task detail pages, shows Project > Milestone > Parent Task > Current Task

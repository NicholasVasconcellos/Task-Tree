// Enum-value -> human-readable label maps. Ported from the Flow prototype.

export type LabelMap = Record<string, string>;

export const LABELS: {
  status: LabelMap;
  stage: LabelMap;
  urgency: LabelMap;
  action: LabelMap;
  object_type: LabelMap;
} = {
  status: {
    not_started: 'Ready',
    in_progress: 'In progress',
    blocked: 'Blocked',
    complete: 'Complete',
    archived: 'Archived',
    on_hold: 'On hold',
    active: 'Active',
    new: 'New',
    processing: 'Processing',
    processed: 'Processed',
  },
  stage: {
    idea: 'Idea',
    refinement: 'Refinement',
    planning: 'Planning',
    execution: 'Execution',
    complete: 'Complete',
  },
  urgency: {
    none: '—',
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    critical: 'Critical',
  },
  action: {
    create: 'created',
    update: 'updated',
    delete: 'deleted',
    plan: 'ran planner on',
    prioritize: 'prioritized',
    process: 'processed',
  },
  object_type: {
    idea: 'Idea',
    project: 'Project',
    task: 'Task',
    milestone: 'Milestone',
  },
};

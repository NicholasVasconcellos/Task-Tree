import type { TaskStatus } from '@task-tree/shared';

// Maps task status to a CSS token dot color; all tokens defined in themes.css
export function statusDotColor(status: TaskStatus): string {
  if (status === 'not_started') return 'var(--ready)';
  if (status === 'in_progress') return 'var(--accent)';
  if (status === 'blocked')     return 'var(--warn)';
  if (status === 'complete')    return 'var(--check)';
  return 'var(--ink-mute)'; // archived
}

// Pure date/display helpers — ported from the Flow prototype. Computes against
// the real current date (the prototype's fixed "NOW" anchor is removed).

// Whole days between now and an ISO date; null when no date.
export function daysFromNow(iso: string | null | undefined): number | null {
  if (!iso) return null;
  return Math.round((new Date(iso).getTime() - Date.now()) / 86400000);
}

// "May 19" / "May 19, 2026" — short omits the year.
export function formatDate(
  iso: string | null | undefined,
  opts: { short?: boolean } = {}
): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (opts.short) {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// "May 19, 2026, 10:00 AM".
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// "5m ago" / "3h ago" / "2d ago"; falls back to a short date past 30 days.
export function relativeTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const ms = Date.now() - new Date(iso).getTime();
  const sec = Math.round(ms / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.round(hr / 24);
  if (day < 30) return `${day}d ago`;
  return formatDate(iso, { short: true });
}

// Due-date tone — drives badge color.
export type DueTone = 'warn' | 'soon' | 'ok';

export type DueLabel = { label: string; tone: DueTone };

// Human due-date label + tone; null when no date.
export function dueLabel(iso: string | null | undefined): DueLabel | null {
  if (!iso) return null;
  const d = daysFromNow(iso);
  if (d === null) return null;
  if (d < 0) return { label: `${Math.abs(d)}d overdue`, tone: 'warn' };
  if (d === 0) return { label: 'Due today', tone: 'warn' };
  if (d === 1) return { label: 'Due tomorrow', tone: 'warn' };
  if (d <= 7) return { label: `Due in ${d}d`, tone: 'soon' };
  return { label: `Due ${formatDate(iso, { short: true })}`, tone: 'ok' };
}

'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { getActivityFeed } from '@task-tree/shared';
import type { ActivityLogEntry } from '@task-tree/shared';
import { Icons } from '@/components/shell/Icons';
import { LABELS } from '@/lib/labels';
import { relativeTime } from '@/lib/format';
import { toDisplayDiff } from '@/lib/activity-diff';
import type { DisplayDiff } from '@/lib/activity-diff';

const FEED_LOAD_LIMIT = 200;
const MS_PER_DAY = 86_400_000;

// ---- Summarize diff for collapsed hint ----
function summarizeDiff(diff: DisplayDiff): string {
  if (diff.prev && diff.next) {
    const keys = Object.keys(diff.next);
    if (keys.length === 1) {
      const k = keys[0];
      return `${k}: ${JSON.stringify(diff.prev[k])} → ${JSON.stringify(diff.next[k])}`;
    }
    return `${keys.length} fields changed`;
  }
  if (diff.next) {
    const keys = Object.keys(diff.next);
    return keys.map(k => `${k}: ${JSON.stringify(diff.next![k])}`).slice(0, 2).join(' · ');
  }
  if (diff.prev) {
    return Object.keys(diff.prev).map(k => `${k}: ${JSON.stringify(diff.prev![k])}`).slice(0, 2).join(' · ');
  }
  return '';
}

// ---- Expanded diff panel ----
function DiffRender({ diff }: { diff: DisplayDiff }) {
  return (
    <div className="pm-log-diff">
      {diff.prev && (
        <div className="diff-prev">
          <div className="diff-label">Before</div>
          {Object.entries(diff.prev).map(([k, v]) => (
            <span key={k} className="diff-kv">
              <span className="k">{k}:</span> {JSON.stringify(v)}
            </span>
          ))}
        </div>
      )}
      {diff.next && (
        <div className="diff-next" style={!diff.prev ? { gridColumn: '1 / 3' } : {}}>
          <div className="diff-label">{diff.prev ? 'After' : 'Value'}</div>
          {Object.entries(diff.next).map(([k, v]) => (
            <span key={k} className="diff-kv">
              <span className="k">{k}:</span> {JSON.stringify(v)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- One log row ----
function LogEntry({ entry }: { entry: ActivityLogEntry }) {
  const [expanded, setExpanded] = useState(false);

  const isAI = entry.actor === 'ai';
  const verb = LABELS.action[entry.action] || entry.action;
  const typeLabel = entry.object_type ? LABELS.object_type[entry.object_type] || entry.object_type : '';
  const diff = toDisplayDiff(entry.diff);
  const hasDiff = !!(diff && (diff.prev || diff.next));

  return (
    <div
      className={['pm-log-row', isAI ? 'is-ai' : '', hasDiff ? 'is-expandable' : ''].filter(Boolean).join(' ')}
      onClick={() => hasDiff && setExpanded(v => !v)}
    >
      <div className="pm-log-avatar">
        {isAI ? <Icons.Spark size={15} /> : <Icons.User size={15} />}
      </div>
      <div className="pm-log-body">
        <div className="pm-log-headline">
          <span className="actor">{entry.actor_name || entry.actor}</span>{' '}
          <span className="verb">{verb}</span>{' '}
          {typeLabel && <span className="verb type">{typeLabel.toLowerCase()}</span>}{' '}
          {entry.object_id && <span className="target">{entry.object_id}</span>}
        </div>
        {hasDiff && expanded && <DiffRender diff={diff!} />}
        {hasDiff && !expanded && (
          <div style={{ marginTop: 4, fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink-mute)' }}>
            {summarizeDiff(diff!)}
          </div>
        )}
      </div>
      <div className="pm-log-time">
        {relativeTime(entry.created_at)}
        {hasDiff && (
          <div style={{ marginTop: 4 }}>
            <span style={{ fontFamily: 'var(--sans)', fontSize: 10, color: 'var(--ink-mute)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {expanded ? 'hide' : 'show'} diff
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ---- Human date-group label for an ISO timestamp ----
function dateGroupLabel(iso: string): string {
  const d = new Date(iso);
  const days = Math.round((Date.now() - d.getTime()) / MS_PER_DAY);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days <= 7) return `${days} days ago`;
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

// ---- Main page content ----
function LogPageContent() {
  const [entries, setEntries] = useState<ActivityLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [actorFilter, setActorFilter] = useState<'all' | 'user' | 'ai'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'task' | 'project' | 'idea' | 'milestone'>('all');
  const [actionFilter, setActionFilter] = useState('all');

  // Load with stale-guard
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data } = await getActivityFeed({}, FEED_LOAD_LIMIT, 0);
        if (!active) return;
        setEntries(data);
      } catch (err) {
        if (!active) return;
        console.error('Failed to load activity log:', err);
        setLoadError('Failed to load activity. Please refresh.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => entries.filter(e => {
    if (actorFilter !== 'all' && e.actor !== actorFilter) return false;
    if (typeFilter !== 'all' && e.object_type !== typeFilter) return false;
    if (actionFilter !== 'all' && e.action !== actionFilter) return false;
    return true;
  }), [entries, actorFilter, typeFilter, actionFilter]);

  // sorted newest-first
  const sorted = useMemo(() =>
    [...filtered].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    [filtered],
  );

  // Group entries by date label into [{label, entries[]}]
  const dateGroups = useMemo(() => {
    const groups: { label: string; entries: ActivityLogEntry[] }[] = [];
    sorted.forEach(e => {
      const label = dateGroupLabel(e.created_at);
      const last = groups[groups.length - 1];
      if (last && last.label === label) {
        last.entries.push(e);
      } else {
        groups.push({ label, entries: [e] });
      }
    });
    return groups;
  }, [sorted]);

  const counts = useMemo(() => ({
    total: entries.length,
    user: entries.filter(e => e.actor === 'user').length,
    ai: entries.filter(e => e.actor === 'ai').length,
  }), [entries]);

  if (loading) return <div className="pm-empty">Loading activity…</div>;
  if (loadError) return <div className="pm-empty" style={{ color: 'var(--warn)' }}>{loadError}</div>;

  return (
    <>
      <div className="pm-page-head" data-screen-label="Log">
        <div>
          <h1>Activity Log</h1>
          <p className="pm-page-lede">Every change, by everyone — including the agents.</p>
        </div>
      </div>

      <div className="pm-page-subhead">
        <span>{counts.total} entries</span>
        <span className="sep">·</span>
        <span>{counts.user} by you</span>
        <span className="sep">·</span>
        <span>{counts.ai} by AI</span>
      </div>

      <div className="pm-toolbar">
        <span className="pm-log-filter-label">Actor</span>
        {([
          { id: 'all' as const, label: 'All' },
          { id: 'user' as const, label: 'You', icon: 'User' as const },
          { id: 'ai' as const, label: 'AI', icon: 'Spark' as const },
        ]).map(o => {
          const Ic = o.icon ? Icons[o.icon] : null;
          return (
            <button key={o.id} className="pm-chip" aria-pressed={actorFilter === o.id} onClick={() => setActorFilter(o.id)}>
              {Ic && <Ic size={11} />}
              {o.label}
            </button>
          );
        })}

        <span style={{ width: 1, height: 18, background: 'var(--rule)', margin: '0 6px' }} />

        <span className="pm-log-filter-label">Type</span>
        {([
          { id: 'all' as const, label: 'Any' },
          { id: 'task' as const, label: 'Tasks' },
          { id: 'project' as const, label: 'Projects' },
          { id: 'idea' as const, label: 'Ideas' },
          { id: 'milestone' as const, label: 'Milestones' },
        ]).map(o => (
          <button key={o.id} className="pm-chip" aria-pressed={typeFilter === o.id} onClick={() => setTypeFilter(o.id)}>
            {o.label}
          </button>
        ))}

        <div className="spacer" />

        <select className="pm-select" value={actionFilter} onChange={e => setActionFilter(e.target.value)}>
          <option value="all">All actions</option>
          <option value="create">Created</option>
          <option value="update">Updated</option>
          <option value="delete">Deleted</option>
          <option value="plan">Planned</option>
          <option value="prioritize">Prioritized</option>
          <option value="archive">Archived</option>
        </select>
      </div>

      {sorted.length === 0 ? (
        <div className="pm-empty" style={{ background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: 'var(--rad-lg)' }}>
          <div className="pm-empty-glyph">·</div>
          No activity matches these filters.
        </div>
      ) : (
        <div>
          {dateGroups.map(group => (
            <div key={group.label}>
              <div style={{
                fontFamily: 'var(--sans)', fontSize: 10, textTransform: 'uppercase',
                letterSpacing: '0.16em', color: 'var(--ink-mute)', fontWeight: 600,
                margin: '22px 0 8px', paddingLeft: 4,
              }}>{group.label}</div>
              <div className="pm-log-list">
                {group.entries.map(e => <LogEntry key={e.id} entry={e} />)}
              </div>
            </div>
          ))}
          <div style={{ paddingTop: 18, textAlign: 'center', fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink-mute)' }}>
            · End of feed · {sorted.length} {sorted.length === 1 ? 'entry' : 'entries'} loaded ·
          </div>
        </div>
      )}
    </>
  );
}

export default function ActivityPage() {
  return (
    <Suspense fallback={<div className="pm-empty">Loading…</div>}>
      <LogPageContent />
    </Suspense>
  );
}

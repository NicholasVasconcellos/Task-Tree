'use client';

import { useState, useEffect, useMemo, useRef, useCallback, Suspense } from 'react';
import { getIdeas, createIdea, updateIdea } from '@task-tree/shared';
import type { Idea, IdeaStatus, UpdateIdeaInput } from '@task-tree/shared';
import { Icons } from '@/components/shell/Icons';
import { StatusPill } from '@/components/shell/StatusPill';
import { LABELS } from '@/lib/labels';
import { INSIGHTS_ENABLED } from '@/lib/insights';

const SOURCE_OPTIONS = ['shower', 'walk', 'meeting', 'reading', 'dream', 'other'] as const;

// ---- Relative time helper ----
function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ---- Capture composer (Option A — single composer with textarea + meta row) ----
function CaptureCompose({ onAdd }: { onAdd: (title: string, body: string, source: string) => void }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [source, setSource] = useState<string>('shower');
  const titleRef = useRef<HTMLTextAreaElement>(null);

  function submit() {
    if (!title.trim()) return;
    onAdd(title.trim(), body.trim(), source);
    setTitle('');
    setBody('');
    if (titleRef.current) titleRef.current.focus();
  }

  function onKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); }
  }

  return (
    <div className="pm-ideas-capture">
      <textarea
        ref={titleRef}
        rows={1}
        placeholder="Capture an idea…"
        value={title}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={onKey}
        style={{ fontSize: 20, fontFamily: 'var(--display)', fontWeight: 500 }}
      />
      <textarea
        rows={2}
        placeholder="A few sentences of context (optional)…"
        value={body}
        onChange={e => setBody(e.target.value)}
        onKeyDown={onKey}
        style={{ marginTop: 8 }}
      />
      <div className="pm-ideas-capture-foot">
        <span style={{ fontFamily: 'var(--sans)', fontSize: 11, color: 'var(--ink-mute)' }}>Source</span>
        <select className="pm-select" value={source} onChange={e => setSource(e.target.value)}>
          {SOURCE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className="spacer" />
        <span><span className="kbd">⌘</span> + <span className="kbd">↵</span> to save</span>
        <button className="btn" onClick={submit} disabled={!title.trim()}>
          <Icons.Plus size={13} /> Capture
        </button>
      </div>
    </div>
  );
}

// ---- Single idea card ----
function IdeaCard({ idea, onStatusChange }: { idea: Idea; onStatusChange: (id: string, status: IdeaStatus) => void }) {
  return (
    <div className="pm-idea">
      <div className="pm-idea-head">
        <StatusPill value={idea.status} />
        <span className="pm-idea-id">{idea.id.slice(0, 8)}</span>
      </div>
      <div className="pm-idea-title">{idea.title}</div>
      {idea.body && <div className="pm-idea-body">{idea.body}</div>}
      <div className="pm-idea-foot">
        <span className="pm-idea-source">
          {idea.source ? `via ${idea.source}, ` : ''}{relativeTime(idea.created_at)}
        </span>
        {idea.status === 'new' && (
          <button
            className="btn ghost"
            onClick={() => onStatusChange(idea.id, 'processing')}
            style={{ padding: '4px 10px', fontSize: 11.5 }}
          >
            <Icons.Spark size={11} /> Process
          </button>
        )}
        {idea.status === 'processing' && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: 'var(--mono)', fontSize: 10.5, color: 'var(--accent)' }}>
            <Icons.Refresh size={11} /> Reading…
          </span>
        )}
        {idea.status === 'processed' && (
          <span style={{ fontFamily: 'var(--sans)', fontSize: 11, color: 'var(--accent)' }}>
            Processed
          </span>
        )}
        {idea.status === 'archived' && (
          <span style={{ fontFamily: 'var(--sans)', fontSize: 11, color: 'var(--ink-mute)' }}>
            Archived
          </span>
        )}
      </div>
    </div>
  );
}

// ---- Group of ideas under a heading ----
function IdeaGroup({ heading, subtitle, ideas, onStatusChange }: {
  heading: string;
  subtitle?: string;
  ideas: Idea[];
  onStatusChange: (id: string, status: IdeaStatus) => void;
}) {
  if (ideas.length === 0) return null;
  return (
    <>
      <div className="pm-section-head">
        <h2>
          {heading}
          {subtitle && (
            <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontWeight: 400, fontSize: 14, color: 'var(--ink-dim)', marginLeft: 8 }}>
              · {subtitle}
            </span>
          )}
        </h2>
        <span className="index">{ideas.length} {ideas.length === 1 ? 'idea' : 'ideas'}</span>
      </div>
      <div className="pm-ideas-grid pm-ideas-ticket">
        {ideas.map(i => <IdeaCard key={i.id} idea={i} onStatusChange={onStatusChange} />)}
      </div>
    </>
  );
}

// ---- Main ideas page content ----
function IdeasPageContent() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [filter, setFilter] = useState<IdeaStatus | 'all'>('all');
  // Insights toggle — flagged off until INSIGHTS_ENABLED; no AI route matches ideas view well
  const [insightsOn, setInsightsOn] = useState(false);

  // Load with stale-guard
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await getIdeas();
        if (!active) return;
        setIdeas(data);
      } catch (err) {
        if (!active) return;
        console.error('Failed to load ideas:', err);
        setLoadError('Failed to load ideas. Please refresh.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  // Optimistic idea create
  const handleAdd = useCallback(async (title: string, body: string, source: string) => {
    // Optimistic: insert temp idea at top
    const tempId = 'tmp_' + Date.now();
    const now = new Date().toISOString();
    const optimistic: Idea = { id: tempId, title, body: body || null, status: 'new', source, created_at: now, updated_at: now };
    setIdeas(prev => [optimistic, ...prev]);
    try {
      const created = await createIdea({ title, body: body || null, source, status: 'new' });
      // Replace temp with real record
      setIdeas(prev => prev.map(i => i.id === tempId ? created : i));
    } catch (err) {
      console.error('Failed to create idea:', err);
      setMutationError('Failed to save idea. Please try again.');
      setIdeas(prev => prev.filter(i => i.id !== tempId));
    }
  }, []);

  // Optimistic status update with rollback — persistUpdate pattern
  const handleStatusChange = useCallback(async (id: string, status: IdeaStatus) => {
    let prev: Idea | undefined;
    setIdeas(ps => {
      prev = ps.find(i => i.id === id);
      return ps.map(i => i.id === id ? { ...i, status } : i);
    });
    try {
      await updateIdea(id, { status } as UpdateIdeaInput);
    } catch (err) {
      console.error('Failed to update idea:', err);
      setIdeas(ps => ps.map(i => (i.id === id && prev) ? prev : i));
      setMutationError('Failed to update status. Please try again.');
    }
  }, []);

  const filtered = useMemo(
    () => filter === 'all' ? ideas : ideas.filter(i => i.status === filter),
    [ideas, filter],
  );

  const grouped = useMemo(() => {
    const g: Record<IdeaStatus, Idea[]> = { new: [], processing: [], processed: [], archived: [] };
    filtered.forEach(i => { g[i.status].push(i); });
    return g;
  }, [filtered]);

  if (loading) return <div className="pm-empty">Loading ideas…</div>;
  if (loadError) return <div className="pm-empty" style={{ color: 'var(--warn)' }}>{loadError}</div>;

  return (
    <>
      <div className="pm-page-head" data-screen-label="Ideas">
        <div>
          <h1>Ideas</h1>
          <p className="pm-page-lede">A net for things you&apos;d otherwise lose. The Processor turns the good ones into real plans.</p>
        </div>
        <div className="pm-page-actions">
          {INSIGHTS_ENABLED && (
            <button
              className={'pm-toolbtn' + (insightsOn ? ' is-active' : '')}
              onClick={() => setInsightsOn((o) => !o)}
              title="Toggle AI insights"
            >
              <Icons.Spark size={13} />
              <span>Insights</span>
            </button>
          )}
        </div>
      </div>

      <div className="pm-page-subhead">
        <span>{ideas.length} total</span>
        <span className="sep">·</span>
        <span>{ideas.filter(i => i.status === 'new').length} new</span>
        <span className="sep">·</span>
        <span>{ideas.filter(i => i.status === 'processed').length} processed</span>
      </div>

      {/* Insights strip — flagged off; no AI route cleanly matches ideas insights */}
      {INSIGHTS_ENABLED && insightsOn && (
        <div className="pm-flagged" style={{ marginBottom: 16, position: 'relative' }}>
          <div className="pm-flagged-icon"><Icons.Spark size={16} /></div>
          <div className="pm-flagged-body">
            <h4>Ideas insights</h4>
            <p>AI insights for ideas are coming soon.</p>
          </div>
        </div>
      )}

      {/* Inline capture composer */}
      <CaptureCompose onAdd={handleAdd} />

      {/* Inline mutation error banner — stays visible alongside ideas */}
      {mutationError && (
        <div className="pm-mutation-error">
          {mutationError}
          <button className="pm-mutation-error-dismiss" onClick={() => setMutationError(null)}>✕</button>
        </div>
      )}

      {/* Filter chips */}
      <div className="pm-toolbar pm-toolbar--filter">
        <span style={{ fontFamily: 'var(--sans)', fontSize: 11, color: 'var(--ink-mute)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>Filter</span>
        {(['all', 'new', 'processing', 'processed', 'archived'] as const).map(f => (
          <button
            key={f}
            className="pm-chip"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All' : LABELS.status[f]}
          </button>
        ))}
      </div>

      {/* Status-grouped lists */}
      {filter === 'all' ? (
        <>
          <IdeaGroup heading="New" subtitle="Captured and waiting" ideas={grouped.new} onStatusChange={handleStatusChange} />
          {grouped.processing.length > 0 && (
            <IdeaGroup heading="Processing" subtitle="Being reviewed" ideas={grouped.processing} onStatusChange={handleStatusChange} />
          )}
          <IdeaGroup heading="Processed" subtitle="Turned into a project or tasks" ideas={grouped.processed} onStatusChange={handleStatusChange} />
          {grouped.archived.length > 0 && (
            <IdeaGroup heading="Archived" ideas={grouped.archived} onStatusChange={handleStatusChange} />
          )}
        </>
      ) : (
        <IdeaGroup
          heading={LABELS.status[filter as IdeaStatus]}
          ideas={grouped[filter as IdeaStatus]}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Empty states */}
      {ideas.length === 0 && (
        <div className="pm-empty" style={{ background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: 'var(--rad-lg)' }}>
          <div className="pm-empty-glyph">·</div>
          No ideas yet — capture one above.
        </div>
      )}
      {ideas.length > 0 && filtered.length === 0 && (
        <div className="pm-empty" style={{ background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: 'var(--rad-lg)' }}>
          <div className="pm-empty-glyph">·</div>
          No ideas with this status.
        </div>
      )}
    </>
  );
}

export default function IdeasPage() {
  return (
    <Suspense fallback={<div className="pm-empty">Loading…</div>}>
      <IdeasPageContent />
    </Suspense>
  );
}

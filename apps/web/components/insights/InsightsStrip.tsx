'use client';

import { useState, useEffect, useRef } from 'react';
import { Icons } from '@/components/shell/Icons';

interface FlaggedItem {
  id: string;
  reason: string;
  suggestedAction: string;
}

interface TaskInsightsStripProps {
  /** Dismissed state is persisted per-key so it survives reload */
  storageKey: string;
}

type State =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'error'; message: string }
  | { phase: 'done'; insights: string; flaggedItems: FlaggedItem[] };

/**
 * InsightsStrip — tasks view.
 * Fetches /api/ai/prioritize once on mount, surfaces the top flagged item
 * (if any) plus the AI's free-text insight blob. Dismissible per-session.
 */
export function InsightsStrip({ storageKey }: TaskInsightsStripProps) {
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try { return localStorage.getItem(storageKey) === '1'; } catch { return false; }
  });

  const [state, setState] = useState<State>({ phase: 'idle' });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (dismissed) return;
    // Abort any in-flight request
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setState({ phase: 'loading' });

    fetch('/api/ai/prioritize', { method: 'POST', signal: ctrl.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (ctrl.signal.aborted) return;
        setState({
          phase: 'done',
          insights: data.insights ?? '',
          flaggedItems: data.flaggedItems ?? [],
        });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setState({ phase: 'error', message: 'Could not load insights.' });
      });

    return () => { ctrl.abort(); };
  }, [dismissed, storageKey]);

  function dismiss() {
    setDismissed(true);
    try { localStorage.setItem(storageKey, '1'); } catch { void 0; }
  }

  if (dismissed) return null;
  if (state.phase === 'idle') return null;

  if (state.phase === 'loading') {
    return (
      <div className="pm-flagged" style={{ marginBottom: 16, position: 'relative' }}>
        <div className="pm-flagged-icon"><Icons.Spark size={16} /></div>
        <div className="pm-flagged-body">
          <p style={{ fontStyle: 'normal', color: 'var(--ink-mute)' }}>Analysing your tasks…</p>
        </div>
        <button
          type="button"
          className="pm-flagged-dismiss"
          aria-label="Hide insight"
          onClick={dismiss}
        >
          <Icons.Minus size={14} />
        </button>
      </div>
    );
  }

  if (state.phase === 'error') {
    return (
      <div className="pm-flagged" style={{ marginBottom: 16, position: 'relative' }}>
        <div className="pm-flagged-icon"><Icons.Spark size={16} /></div>
        <div className="pm-flagged-body">
          <p style={{ color: 'var(--warn)' }}>{state.message}</p>
        </div>
        <button
          type="button"
          className="pm-flagged-dismiss"
          aria-label="Hide insight"
          onClick={dismiss}
        >
          <Icons.Minus size={14} />
        </button>
      </div>
    );
  }

  // done — show top flagged item if present, else insights text
  const top = state.flaggedItems[0];
  const hasContent = top || state.insights;
  if (!hasContent) return null;

  return (
    <div className="pm-flagged" style={{ marginBottom: 16, position: 'relative' }}>
      <div className="pm-flagged-icon"><Icons.Spark size={16} /></div>
      <div className="pm-flagged-body">
        {top && <h4>{top.reason}</h4>}
        {top && <p>{top.suggestedAction}</p>}
        {state.insights && (
          <p>{state.insights}</p>
        )}
      </div>
      <button
        type="button"
        className="pm-flagged-dismiss"
        aria-label="Hide insight"
        title="Hide insight"
        onClick={dismiss}
      >
        <Icons.Minus size={14} />
      </button>
    </div>
  );
}

// ---- Planner rail section — AI summary + focus items via /api/ai/plan ----

interface PlanInsightsProps {
  /** If no projectId, runs for all projects */
  projectId?: string;
}

type PlanState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'error'; message: string }
  | { phase: 'done'; summary: string; focusItems: string[] };

/**
 * PlanInsights — renders inside the planner AIRail.
 * Fetches /api/ai/plan once on mount; shows summary + focus items.
 */
export function PlanInsights({ projectId }: PlanInsightsProps) {
  const [state, setState] = useState<PlanState>({ phase: 'idle' });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setState({ phase: 'loading' });

    fetch('/api/ai/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId }),
      signal: ctrl.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        if (ctrl.signal.aborted) return;
        setState({
          phase: 'done',
          summary: data.summary ?? '',
          focusItems: data.focusItems ?? [],
        });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setState({ phase: 'error', message: 'Could not load plan insights.' });
      });

    return () => { ctrl.abort(); };
  }, [projectId]);

  if (state.phase === 'idle') return null;

  if (state.phase === 'loading') {
    return (
      <p className="pm-plan-rail-prose" style={{ color: 'var(--ink-mute)' }}>
        Analysing your plan…
      </p>
    );
  }

  if (state.phase === 'error') {
    return (
      <p className="pm-plan-rail-prose" style={{ color: 'var(--warn)' }}>
        {state.message}
      </p>
    );
  }

  return (
    <>
      {state.summary && (
        <p className="pm-plan-rail-prose">{state.summary}</p>
      )}
      {state.focusItems.length > 0 && (
        <ul className="pm-plan-rail-focus">
          {state.focusItems.map((item, i) => (
            <li key={i} className="pm-plan-rail-focus-item">{item}</li>
          ))}
        </ul>
      )}
    </>
  );
}

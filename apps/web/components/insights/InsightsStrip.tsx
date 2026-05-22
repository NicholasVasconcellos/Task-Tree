'use client';

import { useState, useEffect, useRef } from 'react';
import { Icons } from '@/components/shell/Icons';

// ---- Shared hook: fetch + module-level cache to avoid re-billing on every toggle ----

type AiPhase = 'idle' | 'loading' | 'error' | 'done';

interface AiState<T> {
  phase: AiPhase;
  data?: T;
  error?: string;
}

// Module-level cache — survives panel toggle/remount, cleared on full page refresh
const cache = new Map<string, unknown>();

function useAiInsights<T>(
  url: string,
  body: Record<string, unknown> | null,
  cacheKey: string,
): AiState<T> {
  const [state, setState] = useState<AiState<T>>(() => {
    const hit = cache.get(cacheKey) as T | undefined;
    return hit ? { phase: 'done', data: hit } : { phase: 'idle' };
  });

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // Already cached — no fetch needed
    if (cache.has(cacheKey)) return;

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setState({ phase: 'loading' });

    fetch(url, {
      method: 'POST',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = (await res.json()) as T;
        if (ctrl.signal.aborted) return;
        cache.set(cacheKey, data);
        setState({ phase: 'done', data });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setState({ phase: 'error', error: 'Could not load insights.' });
      });

    return () => { ctrl.abort(); };
  }, [url, cacheKey]); // body excluded — stable at call site

  return state;
}

// ---- Types ----

interface FlaggedItem {
  id: string;
  reason: string;
  suggestedAction: string;
}

interface PrioritizeResult {
  insights: string;
  flaggedItems: FlaggedItem[];
}

interface InsightsStripProps {
  onClose: () => void;
}

/**
 * InsightsStrip — tasks view.
 * Fetches /api/ai/prioritize once; result cached for the session.
 * X button calls onClose (parent controls visibility — no localStorage).
 */
export function InsightsStrip({ onClose }: InsightsStripProps) {
  const state = useAiInsights<PrioritizeResult>(
    '/api/ai/prioritize',
    null,
    'tt:insights:prioritize',
  );

  if (state.phase === 'idle') return null;

  const dismiss = (
    <button
      type="button"
      className="pm-flagged-dismiss"
      aria-label="Hide insight"
      title="Hide insight"
      onClick={onClose}
    >
      <Icons.Minus size={14} />
    </button>
  );

  if (state.phase === 'loading') {
    return (
      <div className="pm-flagged">
        <div className="pm-flagged-icon"><Icons.Spark size={16} /></div>
        <div className="pm-flagged-body">
          <p style={{ fontStyle: 'normal', color: 'var(--ink-mute)' }}>Analysing your tasks…</p>
        </div>
        {dismiss}
      </div>
    );
  }

  if (state.phase === 'error') {
    return (
      <div className="pm-flagged">
        <div className="pm-flagged-icon"><Icons.Spark size={16} /></div>
        <div className="pm-flagged-body">
          <p style={{ color: 'var(--warn)' }}>{state.error}</p>
        </div>
        {dismiss}
      </div>
    );
  }

  // done
  const top = state.data!.flaggedItems[0];
  const hasContent = top || state.data!.insights;

  return (
    <div className="pm-flagged">
      <div className="pm-flagged-icon"><Icons.Spark size={16} /></div>
      <div className="pm-flagged-body">
        {hasContent ? (
          <>
            {top && <h4>{top.reason}</h4>}
            {top && <p>{top.suggestedAction}</p>}
            {state.data!.insights && <p>{state.data!.insights}</p>}
          </>
        ) : (
          <p>No priority issues found right now.</p>
        )}
      </div>
      {dismiss}
    </div>
  );
}

// ---- Planner rail section — AI summary + focus items via /api/ai/plan ----

interface PlanResult {
  summary: string;
  focusItems: string[];
}

interface PlanInsightsProps {
  /** If no projectId, runs for all projects */
  projectId?: string;
}

/**
 * PlanInsights — renders inside the planner AIRail.
 * Fetches /api/ai/plan once; result cached per projectId for the session.
 */
export function PlanInsights({ projectId }: PlanInsightsProps) {
  const cacheKey = 'tt:insights:plan:' + (projectId ?? '_all');
  const body = projectId ? { projectId } : {};
  const state = useAiInsights<PlanResult>('/api/ai/plan', body, cacheKey);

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
        {state.error}
      </p>
    );
  }

  return (
    <>
      {state.data!.summary && (
        <p className="pm-plan-rail-prose">{state.data!.summary}</p>
      )}
      {state.data!.focusItems.length > 0 && (
        <ul className="pm-plan-rail-focus">
          {state.data!.focusItems.map((item) => (
            <li key={item} className="pm-plan-rail-focus-item">{item}</li>
          ))}
        </ul>
      )}
    </>
  );
}

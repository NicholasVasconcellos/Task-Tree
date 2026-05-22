'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import {
  getProjects,
  createProject,
  updateProject,
  getTasks,
} from '@task-tree/shared';
import type { Project, Task, ProjectStatus, ProjectStage } from '@task-tree/shared';
import type { CreateProjectInput } from '@task-tree/shared';
import { dueLabel, formatDate } from '@/lib/format';
import { LABELS } from '@/lib/labels';
import { Icons } from '@/components/shell/Icons';
import { StatusPill } from '@/components/shell/StatusPill';
import { projectColor } from '@/components/shell/project-color';
import { Modal } from '@/components/system/Modal';
import { useFab } from '@/components/shell/FabContext';

// Status filter options for the in-page subhead filter
const STATUS_FILTERS: { label: string; value: ProjectStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'On hold', value: 'on_hold' },
  { label: 'Not started', value: 'not_started' },
  { label: 'Complete', value: 'complete' },
  { label: 'Archived', value: 'archived' },
];

function ProjectsPageContent() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [stageFilter, setStageFilter] = useState<ProjectStage | 'all'>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [p, t] = await Promise.all([getProjects(), getTasks()]);
        setProjects(p);
        setTasks(t);
      } catch (err) {
        console.error('Failed to load projects:', err);
        setError('Failed to load projects. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleCreate = useCallback(async (name: string) => {
    const title = name.trim();
    if (!title) { setCreateError('Name is required.'); return; }
    setCreating(true);
    setCreateError('');
    try {
      const input: CreateProjectInput = { name: title, status: 'not_started', stage: 'idea' };
      const newProject = await createProject(input);
      setProjects((prev) => [newProject, ...prev]);
      setCreateOpen(false);
      setCreateName('');
      router.push(`/projects/${newProject.id}`);
    } catch (err) {
      console.error('Failed to create project:', err);
      setCreateError('Failed to create project. Please try again.');
    } finally {
      setCreating(false);
    }
  }, [router]);

  // Filtered projects
  const filtered = projects.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (stageFilter !== 'all' && p.stage !== stageFilter) return false;
    return true;
  });

  // Summary counts
  const activeCount = projects.filter((p) => p.status === 'active').length;
  const onHoldCount = projects.filter((p) => p.status === 'on_hold').length;

  // Global FAB → new-project modal.
  useFab('New project', () => setCreateOpen(true), []);

  if (loading) {
    return <div className="pm-empty">Loading projects…</div>;
  }

  if (error) {
    return <div className="pm-empty" style={{ color: 'var(--warn)' }}>{error}</div>;
  }

  return (
    <>
      <div className="pm-page-head" data-screen-label="Projects">
        <div>
          <h1>Projects</h1>
          <p className="pm-page-lede">Ambitions in flight. Click any to drill in.</p>
        </div>
        <div className="pm-page-actions">
          <button className="btn ghost" onClick={() => setCreateOpen(true)}>
            <Icons.Plus size={14} /> New project
          </button>
        </div>
      </div>

      <div className="pm-page-subhead">
        <span>{projects.length} total</span>
        <span className="sep">·</span>
        <span>{activeCount} active</span>
        <span className="sep">·</span>
        <span>{onHoldCount} on hold</span>
      </div>

      {/* Stage filter chips */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 18 }}>
        {(['all', 'idea', 'refinement', 'planning', 'execution', 'complete'] as (ProjectStage | 'all')[]).map((s) => (
          <button
            key={s}
            className="pm-chip"
            aria-pressed={stageFilter === s}
            onClick={() => setStageFilter(s)}
          >
            {s === 'all' ? 'All stages' : LABELS.stage[s]}
          </button>
        ))}
        <span style={{ width: 1, background: 'var(--rule)', alignSelf: 'stretch', margin: '0 4px' }} />
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            className="pm-chip"
            aria-pressed={statusFilter === f.value}
            onClick={() => setStatusFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="pm-empty" style={{ background: 'var(--paper)', border: '1px solid var(--rule)', borderRadius: 'var(--rad-lg)' }}>
          <div className="pm-empty-glyph">·</div>
          No projects match these filters.
        </div>
      ) : (
        <div className="pm-projects-grid">
          {filtered.map((p) => {
            const pTasks = tasks.filter((t) => t.project_id === p.id);
            const pComplete = pTasks.filter((t) => t.status === 'complete').length;
            const dl = dueLabel(p.target_date);
            const progress = p.progress ?? (pTasks.length ? Math.round((pComplete / pTasks.length) * 100) : 0);
            return (
              <div
                key={p.id}
                className={'pm-pcard' + (p.status === 'on_hold' ? ' is-on-hold' : '')}
                onClick={() => router.push(`/projects/${p.id}`)}
              >
                <div className="pm-pcard-head">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: projectColor(p.id) }} />
                    <StatusPill value={p.status} />
                    <span className="pm-pill" style={{ background: 'var(--panel)', color: 'var(--ink-dim)' }}>
                      <span className="pm-pill-dot" />
                      {LABELS.stage[p.stage]}
                    </span>
                  </span>
                  <span className="pm-pcard-id">{p.id.slice(0, 8)}</span>
                </div>
                <h3>{p.name}</h3>
                {p.description && <p>{p.description}</p>}
                <div className="pm-pcard-foot">
                  <span style={{ fontFamily: 'var(--mono)' }}>{pComplete}/{pTasks.length} tasks</span>
                  <span className="sep" style={{ opacity: 0.4 }}>·</span>
                  {dl && (
                    <span className={'pm-due ' + dl.tone}>
                      <Icons.Calendar size={11} /> {dl.label}
                    </span>
                  )}
                  <span className="progress-track">
                    <span className="progress-fill" style={{ transform: `scaleX(${progress / 100})` }} />
                  </span>
                  <span className="progress-num">{progress}%</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {createOpen && (
        <Modal
          title="New project"
          intro="Give it a name. You can fill in the details after."
          value={createName}
          onChange={(v) => { setCreateName(v); setCreateError(''); }}
          onClose={() => { setCreateOpen(false); setCreateName(''); setCreateError(''); }}
          onConfirm={() => handleCreate(createName)}
          confirmLabel={creating ? 'Creating…' : 'Create'}
          error={createError}
          placeholder="Project name…"
        />
      )}
    </>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense fallback={<div className="pm-empty">Loading…</div>}>
      <ProjectsPageContent />
    </Suspense>
  );
}

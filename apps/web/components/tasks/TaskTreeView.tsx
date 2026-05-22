'use client';

import { useState, useMemo, Fragment } from 'react';
import type { Task, Project, Milestone } from '@task-tree/shared';
import { Icons } from '@/components/shell/Icons';
import { StatusPill } from '@/components/shell/StatusPill';
import { UrgencyPill } from '@/components/shell/UrgencyPill';
import { DueIndicator } from '@/components/shell/DueIndicator';
import { projectColor } from '@/components/shell/project-color';

export interface TaskTreeViewProps {
  tasks: Task[];          // filtered (view builds its own hierarchy)
  projects: Project[];
  milestones: Milestone[];
  onOpenDetail: (id: string) => void;
  onToggleStatus: (task: Task) => void;
}

interface TreeTaskRowProps {
  t: Task;
  tasks: Task[];
  filteredIds: Set<string>;
  level: number;
  collapsed: Set<string>;
  toggleNode: (key: string) => void;
  onOpenDetail: (id: string) => void;
  onToggleStatus: (task: Task) => void;
}

function TreeTaskRow({ t, tasks, filteredIds, level, collapsed, toggleNode, onOpenDetail, onToggleStatus }: TreeTaskRowProps) {
  if (!filteredIds.has(t.id)) return null;
  const children = tasks.filter((x) => x.parent_id === t.id);
  const tKey = 't:' + t.id;
  const isOpen = !collapsed.has(tKey);
  const isComplete = t.status === 'complete';

  return (
    <Fragment>
      <div
        className={'pm-tree-row level-' + level + (isComplete ? ' is-complete' : '')}
        onClick={() => onOpenDetail(t.id)}
      >
        <div className="pm-tree-name-cell">
          <span
            className={'pm-tree-toggle ' + (children.length === 0 ? 'is-leaf' : isOpen ? 'is-open' : '')}
            onClick={(e) => { e.stopPropagation(); toggleNode(tKey); }}
          >
            <Icons.Chevron size={12} />
          </span>
          <input
            type="checkbox"
            className="pm-check"
            checked={isComplete}
            onChange={(e) => { e.stopPropagation(); onToggleStatus(t); }}
            onClick={(e) => e.stopPropagation()}
          />
          <span
            className="pm-task-title"
            style={isComplete ? { textDecoration: 'line-through', opacity: 0.55 } : {}}
          >
            {t.title}
          </span>
        </div>
        <span><StatusPill value={t.status} /></span>
        <span><UrgencyPill value={t.urgency} /></span>
        <span style={{ minWidth: 80 }}><DueIndicator iso={t.due_date ?? null} withIcon={false} /></span>
      </div>
      {isOpen && children.map((c) => (
        <TreeTaskRow
          key={c.id}
          t={c}
          tasks={tasks}
          filteredIds={filteredIds}
          level={level + 1}
          collapsed={collapsed}
          toggleNode={toggleNode}
          onOpenDetail={onOpenDetail}
          onToggleStatus={onToggleStatus}
        />
      ))}
    </Fragment>
  );
}

export default function TaskTreeView({ tasks, projects, milestones, onOpenDetail, onToggleStatus }: TaskTreeViewProps) {
  const filteredIds = useMemo(() => new Set(tasks.map((t) => t.id)), [tasks]);
  const [collapsed, setCollapsed] = useState(new Set<string>());

  function toggleNode(key: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }

  if (tasks.length === 0) {
    return <div className="pm-empty">No tasks match these filters.</div>;
  }

  return (
    <div className="pm-tree">
      {projects.map((project) => {
        const projectKey = 'p:' + project.id;
        const projectCollapsed = collapsed.has(projectKey);
        const projectMilestones = milestones.filter((m) => m.project_id === project.id);
        const projectTasks = tasks.filter((t) => t.project_id === project.id);
        const visibleCount = projectTasks.filter((t) => filteredIds.has(t.id)).length;
        if (visibleCount === 0) return null;

        return (
          <div key={project.id} className="pm-tree-group">
            <div
              className="pm-tree-row is-project"
              onClick={() => toggleNode(projectKey)}
              role="button"
              tabIndex={0}
            >
              <div className="pm-tree-name-cell">
                <span className={'pm-tree-toggle ' + (projectCollapsed ? '' : 'is-open')}>
                  <Icons.Chevron size={12} />
                </span>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: projectColor(project.id), flexShrink: 0 }} />
                <span className="pm-tree-name">{project.name}</span>
              </div>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink-mute)' }}>
                {visibleCount} {visibleCount === 1 ? 'task' : 'tasks'}
              </span>
              <StatusPill value={project.status} />
              <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink-mute)', minWidth: 40, textAlign: 'right' }}>
                {project.progress ?? 0}%
              </span>
            </div>

            {!projectCollapsed && (
              <>
                {/* Tasks under milestones */}
                {projectMilestones.map((ms) => {
                  const msKey = 'm:' + ms.id;
                  const msCollapsed = collapsed.has(msKey);
                  const msTasks = projectTasks.filter((t) => t.milestone_id === ms.id && !t.parent_id);
                  return (
                    <Fragment key={ms.id}>
                      <div
                        className="pm-tree-row is-milestone level-1"
                        onClick={() => toggleNode(msKey)}
                        role="button"
                        tabIndex={0}
                      >
                        <div className="pm-tree-name-cell">
                          <span className={'pm-tree-toggle ' + (msCollapsed ? '' : 'is-open')}>
                            <Icons.Chevron size={12} />
                          </span>
                          <Icons.Flag size={12} style={{ color: 'var(--ink-mute)' }} />
                          <span className="pm-tree-name">{ms.title}</span>
                          <span style={{ fontFamily: 'var(--mono)', fontSize: 9.5, color: 'var(--ink-mute)', padding: '2px 6px', border: '1px solid var(--rule)', borderRadius: 4 }}>
                            {ms.execution_mode}
                          </span>
                        </div>
                        <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--ink-mute)' }}>{msTasks.length}</span>
                        <span /><span />
                      </div>
                      {!msCollapsed && msTasks.map((t) => (
                        <TreeTaskRow
                          key={t.id}
                          t={t}
                          tasks={tasks}
                          filteredIds={filteredIds}
                          level={2}
                          collapsed={collapsed}
                          toggleNode={toggleNode}
                          onOpenDetail={onOpenDetail}
                          onToggleStatus={onToggleStatus}
                        />
                      ))}
                    </Fragment>
                  );
                })}
                {/* Loose tasks (no milestone) */}
                {projectTasks.filter((t) => !t.milestone_id && !t.parent_id).map((t) => (
                  <TreeTaskRow
                    key={t.id}
                    t={t}
                    tasks={tasks}
                    filteredIds={filteredIds}
                    level={1}
                    collapsed={collapsed}
                    toggleNode={toggleNode}
                    onOpenDetail={onOpenDetail}
                    onToggleStatus={onToggleStatus}
                  />
                ))}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

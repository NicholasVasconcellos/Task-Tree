import React from 'react';
import { projectColor } from './project-color';

type Project = { id: string; name: string };

export function ProjectChip({ projectId, projects }: { projectId: string; projects: Project[] }) {
  const p = projects.find((pp) => pp.id === projectId);
  if (!p) return <span className="pm-chip" style={{ cursor: 'default' }}>—</span>;
  return (
    <span className="pm-chip" style={{ cursor: 'default' }}>
      <span className="pm-chip-dot" style={{ background: projectColor(p.id) }} />
      {p.name}
    </span>
  );
}

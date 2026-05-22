import React from 'react';
import { LABELS } from '@/lib/labels';

export function StatusPill({ value }: { value: string }) {
  return (
    <span className={'pm-pill status-' + value}>
      <span className="pm-pill-dot" />
      {LABELS.status[value] || value}
    </span>
  );
}

import React from 'react';
import { LABELS } from '@/lib/labels';

export function UrgencyPill({ value }: { value: string }) {
  if (!value || value === 'none') return null;
  return (
    <span className={'pm-pill urgency-' + value}>
      <span className="pm-pill-dot" />
      {LABELS.urgency[value] || value}
    </span>
  );
}

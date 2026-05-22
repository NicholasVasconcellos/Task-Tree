import React from 'react';
import { dueLabel } from '@/lib/format';
import { Icons } from './Icons';

export function DueIndicator({ iso, withIcon = true }: { iso: string | null; withIcon?: boolean }) {
  const d = dueLabel(iso);
  if (!d) return null;
  return (
    <span className={'pm-due ' + d.tone}>
      {withIcon && <Icons.Clock size={11} />}
      {d.label}
    </span>
  );
}

import React from 'react';

export function ProgressMini({ value }: { value: number }) {
  // Clamp to 0–1
  const v = Math.max(0, Math.min(1, value));
  return (
    <span className="pm-progress-mini">
      <span className="pm-prog-track">
        <span className="pm-prog-fill" style={{ transform: `scaleX(${v})` }} />
      </span>
      <span>{Math.round(v * 100)}%</span>
    </span>
  );
}

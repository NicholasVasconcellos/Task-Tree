import React from 'react';

export function TierPill({ tier }: { tier: string }) {
  return (
    <span className={'pm-pill tier-' + tier}>
      <span className="pm-pill-dot" />
      {tier}
    </span>
  );
}

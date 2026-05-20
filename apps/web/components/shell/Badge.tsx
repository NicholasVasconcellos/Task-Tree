import React from 'react';

// Thin wrapper for the .badge CSS class
export function Badge({ className = '', children, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  const cls = ['badge', className].filter(Boolean).join(' ');
  return (
    <span className={cls} {...props}>
      {children}
    </span>
  );
}

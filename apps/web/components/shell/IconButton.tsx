import React from 'react';

// Thin wrapper for the .icon-btn CSS class
export function IconButton({ className = '', children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = ['icon-btn', className].filter(Boolean).join(' ');
  return (
    <button className={cls} {...props}>
      {children}
    </button>
  );
}

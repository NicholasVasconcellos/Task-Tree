import React from 'react';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'ghost';
};

// Thin wrapper for the .btn CSS class; ghost variant appends the ghost modifier
export function Button({ variant = 'default', className = '', children, ...props }: ButtonProps) {
  const cls = ['btn', variant === 'ghost' ? 'ghost' : '', className].filter(Boolean).join(' ');
  return (
    <button className={cls} {...props}>
      {children}
    </button>
  );
}

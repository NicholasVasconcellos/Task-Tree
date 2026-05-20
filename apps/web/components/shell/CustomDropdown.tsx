'use client';

import React, { useState, useEffect, useRef } from 'react';

type DropdownOption = { value: string; label: string; dot?: string };

type CustomDropdownProps = {
  value: string;
  onChange: (v: string) => void;
  options: DropdownOption[];
  ariaLabel?: string;
  align?: 'left' | 'right';
  placeholder?: string;
};

export function CustomDropdown({
  value,
  onChange,
  options,
  ariaLabel,
  align = 'left',
  placeholder = 'Select…',
}: CustomDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (ref.current && ref.current.contains(e.target as Node)) return;
      setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="pm-dd" ref={ref}>
      <button
        type="button"
        className="pm-dd-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="pm-dd-label">
          {current && current.dot && <span className="pm-dd-dot" style={{ background: current.dot }} />}
          <span>{current ? current.label : placeholder}</span>
        </span>
      </button>
      {open && (
        <div
          className="pm-dd-pop"
          role="listbox"
          style={align === 'right' ? { left: 'auto', right: 0 } : undefined}
        >
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="option"
              className="pm-dd-option"
              aria-pressed={o.value === value}
              aria-selected={o.value === value}
              onClick={() => { onChange(o.value); setOpen(false); }}
            >
              {o.dot && <span className="pm-dd-dot" style={{ background: o.dot }} />}
              <span>{o.label}</span>
              <span className="pm-dd-check">✓</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

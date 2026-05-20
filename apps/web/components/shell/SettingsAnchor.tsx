'use client';

import { useEffect, useRef, useState } from 'react';
import { usePrefs } from '@/components/system/PrefsProvider';
import { PreferencesPanel } from '@/components/system/PreferencesPanel';
import { Icons } from './Icons';

// Gear button anchored in the topbar — opens PreferencesPanel on click
export function SettingsAnchor() {
  const { prefs, setPrefs } = usePrefs();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') setOpen(false); }
    function onMouseDown(e: MouseEvent) {
      if (wrapRef.current && wrapRef.current.contains(e.target as Node)) return;
      setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onMouseDown);
    };
  }, [open]);

  return (
    <div className="pm-settings-anchor" ref={wrapRef}>
      <button
        type="button"
        className="pm-settings-btn"
        aria-pressed={open}
        aria-label="Settings"
        title="Settings — theme, font, sizing"
        onClick={() => setOpen((o) => !o)}
      >
        <Icons.Settings size={15} />
      </button>
      {open && <PreferencesPanel prefs={prefs} setPrefs={setPrefs} />}
    </div>
  );
}

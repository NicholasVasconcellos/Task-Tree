'use client';

import { useState, useEffect, useRef } from 'react';
import { Icons } from '@/components/shell/Icons';
import { COLUMN_REGISTRY, DEFAULT_COLUMNS } from './task-columns';

interface ColumnsModalProps {
  columns: string[];
  setColumns: React.Dispatch<React.SetStateAction<string[]>>;
  onClose: () => void;
}

// Group rendering order matches the prototype
const GROUP_ORDER = ['Content', 'Workflow', 'Dates', 'Relations', 'Effort', 'Meta', 'Other'];

export default function ColumnsModal({ columns, setColumns, onClose }: ColumnsModalProps) {
  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  // Ref keeps onClose current without triggering re-subscription on every render
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Focus search on mount; close on Escape — stable [] dep avoids churn from parent re-renders
  useEffect(() => {
    inputRef.current?.focus();
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onCloseRef.current(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function toggle(key: string) {
    const col = COLUMN_REGISTRY.find((c) => c.key === key);
    if (col?.locked) return;
    setColumns((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
  }

  function selectAll() { setColumns(COLUMN_REGISTRY.map((c) => c.key)); }
  function clearAll()  { setColumns(COLUMN_REGISTRY.filter((c) => c.locked).map((c) => c.key)); }
  function reset()     { setColumns(DEFAULT_COLUMNS.slice()); }

  const query = q.trim().toLowerCase();
  const matched = COLUMN_REGISTRY.filter(
    (c) => !query || c.key.toLowerCase().includes(query) || c.label.toLowerCase().includes(query) || (c.group || '').toLowerCase().includes(query)
  );

  // Group matched columns
  const groups: Record<string, typeof matched> = {};
  matched.forEach((c) => { const g = c.group || 'Other'; (groups[g] = groups[g] || []).push(c); });
  const groupKeys = Object.keys(groups).sort((a, b) => GROUP_ORDER.indexOf(a) - GROUP_ORDER.indexOf(b));

  return (
    <div className="pm-modal-scrim" onMouseDown={onClose}>
      <div
        className="pm-modal pm-cols-modal"
        role="dialog"
        aria-label="Choose columns"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="pm-modal-head">
          <div className="pm-modal-title-row">
            <Icons.Columns size={14} />
            <h3>Columns</h3>
            <span className="pm-modal-sub">Pick which Task properties show in the table</span>
            <div className="spacer" />
            <button className="pm-modal-close" onClick={onClose} aria-label="Close">
              <Icons.Close size={14} />
            </button>
          </div>
          <div className="pm-modal-search">
            <Icons.Search size={13} />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search properties…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            {q && (
              <button className="pm-modal-search-x" onClick={() => setQ('')} aria-label="Clear search">
                ✕
              </button>
            )}
          </div>
        </div>

        <div className="pm-modal-body">
          {groupKeys.length === 0 && (
            <div className="pm-modal-empty">No properties match &ldquo;{q}&rdquo;.</div>
          )}
          {groupKeys.map((g) => (
            <div key={g} className="pm-cols-group">
              <div className="pm-cols-group-head">{g}</div>
              {groups[g].map((c) => {
                const on = columns.includes(c.key);
                return (
                  <label
                    key={c.key}
                    className={`pm-cols-row${on ? ' is-on' : ''}${c.locked ? ' is-locked' : ''}`}
                    onClick={(e) => { if (c.locked) e.preventDefault(); }}
                  >
                    <input
                      type="checkbox"
                      className="pm-check"
                      checked={on}
                      disabled={!!c.locked}
                      onChange={() => toggle(c.key)}
                    />
                    <span className="pm-cols-label">{c.label}</span>
                    <span className="pm-cols-key">{c.key}</span>
                    {c.locked && <span className="pm-cols-tag">locked</span>}
                  </label>
                );
              })}
            </div>
          ))}
        </div>

        <div className="pm-modal-foot">
          <span className="pm-modal-count">{columns.length} of {COLUMN_REGISTRY.length} shown</span>
          <div className="spacer" />
          <button className="pm-modal-btn ghost" onClick={clearAll}>Clear all</button>
          <button className="pm-modal-btn ghost" onClick={reset}>Default</button>
          <button className="pm-modal-btn ghost" onClick={selectAll}>Show all</button>
          <button className="pm-modal-btn primary" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}

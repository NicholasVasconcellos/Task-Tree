'use client';

// Reading-preferences panel. Faithful port of the Flow prototype panel.

import { type Dispatch, type SetStateAction } from 'react';
import { THEMES, FONTS, WIDTH_PRESETS, type Prefs } from './constants';

type PreferencesPanelProps = {
  prefs: Prefs;
  setPrefs: Dispatch<SetStateAction<Prefs>>;
};

export function PreferencesPanel({ prefs, setPrefs }: PreferencesPanelProps) {
  return (
    <div className="prefs-panel" role="dialog" aria-label="Reading preferences">
      <div className="prefs-section">
        <p className="prefs-h">Paper</p>
        <div className="swatches">
          {THEMES.map((t) => (
            <button
              key={t.id}
              className="swatch"
              data-theme-id={t.id}
              aria-pressed={prefs.theme === t.id}
              title={t.label}
              onClick={() => setPrefs({ ...prefs, theme: t.id })}
              style={{ background: t.bg }}
            >
              <span className="sw-inner" style={{ color: t.ink }}>
                Aa
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="prefs-section">
        <p className="prefs-h">Typeface</p>
        <div className="font-row">
          {FONTS.map((f) => (
            <button
              key={f.id}
              className={`font-pick ${f.id}`}
              aria-pressed={prefs.font === f.id}
              onClick={() => setPrefs({ ...prefs, font: f.id })}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="prefs-section">
        <div className="prefs-section-head">
          <p className="prefs-h" style={{ margin: 0 }}>
            Size
          </p>
          <span className="prefs-value">{prefs.size}px</span>
        </div>
        <div className="slider-row">
          <span className="min">Aa</span>
          <input
            type="range"
            min="14"
            max="24"
            step="1"
            value={prefs.size}
            onChange={(e) => setPrefs({ ...prefs, size: Number(e.target.value) })}
          />
          <span className="max">Aa</span>
        </div>
      </div>

      <div className="prefs-section">
        <div className="prefs-section-head">
          <p className="prefs-h" style={{ margin: 0 }}>
            Line height
          </p>
          <span className="prefs-value">{prefs.line.toFixed(2)}</span>
        </div>
        <div className="slider-row">
          <span className="min">≡</span>
          <input
            type="range"
            min="1.4"
            max="1.9"
            step="0.05"
            value={prefs.line}
            onChange={(e) => setPrefs({ ...prefs, line: Number(e.target.value) })}
          />
          <span className="max">≡</span>
        </div>
      </div>

      <div className="prefs-section">
        <div className="prefs-section-head">
          <p className="prefs-h" style={{ margin: 0 }}>
            Column width
          </p>
          <span className="prefs-value">{prefs.width}px</span>
        </div>
        <div className="width-presets">
          {WIDTH_PRESETS.map((w) => (
            <button
              key={w.id}
              aria-pressed={prefs.width === w.width}
              onClick={() => setPrefs({ ...prefs, width: w.width })}
            >
              <span className={`width-glyph ${w.glyph}`} />
              {w.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

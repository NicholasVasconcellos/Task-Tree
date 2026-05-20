// Flow design-system constants — themes, fonts, width presets, default prefs.

// User reading preferences shape.
export type Prefs = {
  theme: string;
  font: string;
  size: number;
  width: number;
  line: number;
};

// Theme definition — swatch preview colors are data, not styling.
export type Theme = {
  id: string;
  label: string;
  bg: string;
  ink: string;
  accent: string;
  glass?: boolean;
};

// Font option — bodyVar maps to a CSS var defined by next/font on <html>.
export type Font = {
  id: string;
  label: string;
  bodyVar: string;
};

// Column-width preset.
export type WidthPreset = {
  id: string;
  label: string;
  width: number;
  glyph: string;
};

export const THEMES: Theme[] = [
  { id: 'paper', label: 'Paper', bg: '#f4ecdc', ink: '#2b2520', accent: '#b97c3a' },
  { id: 'sepia', label: 'Sepia', bg: '#efe2c4', ink: '#3a2a18', accent: '#a85a2b' },
  { id: 'dawn', label: 'Dawn', bg: '#ecedf0', ink: '#20232a', accent: '#4f6fc4' },
  { id: 'dusk', label: 'Dusk', bg: '#25201d', ink: '#ede3d3', accent: '#e6b275' },
  { id: 'night', label: 'Night', bg: '#14181d', ink: '#e6ebf2', accent: '#74a6e3' },
  { id: 'cosmos', label: 'Cosmos', bg: '#05060f', ink: '#eef1f8', accent: '#a78bfa', glass: true },
  { id: 'nocturne', label: 'Nocturne', bg: '#03050f', ink: '#f1f3fa', accent: '#7dd3fc', glass: true },
];

// bodyVar resolves to next/font-provided CSS vars on <html>.
export const FONTS: Font[] = [
  { id: 'serif', label: 'Serif', bodyVar: 'var(--serif)' },
  { id: 'sans', label: 'Sans', bodyVar: 'var(--sans)' },
  { id: 'mono', label: 'Mono', bodyVar: 'var(--mono)' },
];

export const WIDTH_PRESETS: WidthPreset[] = [
  { id: 'narrow', label: 'Narrow', width: 600, glyph: 'w1' },
  { id: 'normal', label: 'Normal', width: 720, glyph: 'w2' },
  { id: 'wide', label: 'Wide', width: 880, glyph: 'w3' },
];

export const DEFAULT_PREFS: Prefs = {
  theme: 'paper',
  font: 'serif',
  size: 19,
  width: 720,
  line: 1.65,
};

export const STORAGE_KEY = 'flowReaderPrefs.v1';

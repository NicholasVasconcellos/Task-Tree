// Pure localStorage read/write for reading prefs — no React.

import { DEFAULT_PREFS, STORAGE_KEY, type Prefs } from './constants';

// Read stored prefs, merged over defaults; falls back to defaults on any error.
export function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

// Persist prefs; swallows write errors (e.g. private mode).
export function savePrefs(p: Prefs): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

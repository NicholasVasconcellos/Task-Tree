'use client';

// SSR-safe reading-prefs context. State inits from DEFAULT_PREFS so server
// render and first client render are byte-identical; stored prefs hydrate
// after mount.

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { DEFAULT_PREFS, FONTS, type Prefs } from './constants';
import { loadPrefs, savePrefs } from './prefs';

type PrefsContextValue = {
  prefs: Prefs;
  setPrefs: Dispatch<SetStateAction<Prefs>>;
};

const PrefsContext = createContext<PrefsContextValue | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  // Init from defaults — never loadPrefs() — to avoid hydration mismatch.
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);

  // After mount: swap in the real stored prefs.
  useEffect(() => {
    setPrefs(loadPrefs());
  }, []);

  // Apply prefs to <html> and persist whenever they change.
  useEffect(() => {
    // Skip initial render — ThemeScript already painted the real theme.
    if (prefs === DEFAULT_PREFS) return;
    const root = document.documentElement;
    const font = FONTS.find((f) => f.id === prefs.font) ?? FONTS[0];
    root.setAttribute('data-theme', prefs.theme);
    root.style.setProperty('--r-size', prefs.size + 'px');
    root.style.setProperty('--r-line', String(prefs.line));
    root.style.setProperty('--r-width', prefs.width + 'px');
    root.style.setProperty('--r-body', font.bodyVar);
    savePrefs(prefs);
  }, [prefs]);

  return (
    <PrefsContext.Provider value={{ prefs, setPrefs }}>
      {children}
    </PrefsContext.Provider>
  );
}

// Returns { prefs, setPrefs }; setPrefs is the raw useState dispatcher.
export function usePrefs(): PrefsContextValue {
  const ctx = useContext(PrefsContext);
  if (!ctx) {
    throw new Error('usePrefs must be used within a <PrefsProvider>');
  }
  return ctx;
}

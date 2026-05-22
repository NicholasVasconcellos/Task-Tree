'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

// A page's primary create action, surfaced through the global FAB.
export interface FabAction {
  label: string;
  onClick: () => void;
}

interface FabContextValue {
  action: FabAction | null;
  setAction: (action: FabAction | null) => void;
}

const FabContext = createContext<FabContextValue | null>(null);

export function FabProvider({ children }: { children: ReactNode }) {
  const [action, setAction] = useState<FabAction | null>(null);
  return (
    <FabContext.Provider value={{ action, setAction }}>
      {children}
    </FabContext.Provider>
  );
}

export function useFabContext(): FabContextValue {
  const ctx = useContext(FabContext);
  if (!ctx) throw new Error('useFabContext must be used within FabProvider');
  return ctx;
}

// Page hook — registers the FAB action for the page's lifetime.
// Pass deps that should rebuild the action (ids, active tab, etc.).
export function useFab(label: string, onClick: () => void, deps: unknown[]): void {
  const { setAction } = useFabContext();
  useEffect(() => {
    setAction({ label, onClick });
    return () => setAction(null);
    // deps drive when the action is rebuilt; label/onClick are read through them.
  }, deps);
}

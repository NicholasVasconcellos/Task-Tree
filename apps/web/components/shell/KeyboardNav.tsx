'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { NAV_TABS } from './nav-tabs';

// Renders nothing — registers ⌘/Ctrl+1-5 global shortcuts for tab navigation
export function KeyboardNav() {
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey)) return;
      const idx = parseInt(e.key, 10) - 1; // '1'→0, '5'→4
      if (idx < 0 || idx >= NAV_TABS.length) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
      e.preventDefault();
      router.push(NAV_TABS[idx].href);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [router]);

  return null;
}

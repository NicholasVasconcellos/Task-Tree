'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_TABS } from './nav-tabs';
import { Icons } from './Icons';
import { SettingsAnchor } from './SettingsAnchor';

// Persistent app-level top bar with brand, tab nav, and settings action
export function TopBar() {
  const pathname = usePathname();

  // Tab is active when pathname exactly matches or is a child route
  const activeTab = NAV_TABS.find(
    (t) => pathname === t.href || pathname.startsWith(t.href + '/')
  );

  return (
    <div className="topbar">
      <div className="topbar-inner">
        <Link className="brand" href="/tasks">
          <span className="brand-dot" />
          <span>Task-Tree</span>
          {activeTab && <small>· {activeTab.label.toLowerCase()}</small>}
        </Link>
        <div className="top-spacer" />
        <nav className="tabs" aria-label="App switcher">
          {NAV_TABS.map((t) => {
            const Icon = Icons[t.icon];
            const isActive = pathname === t.href || pathname.startsWith(t.href + '/');
            return (
              <Link
                key={t.id}
                href={t.href}
                className={isActive ? 'is-active' : undefined}
                aria-current={isActive ? 'page' : undefined}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Icon size={13} />
                {t.label}
              </Link>
            );
          })}
        </nav>
        <div className="top-spacer" />
        <div className="topbar-action">
          <SettingsAnchor />
        </div>
      </div>
    </div>
  );
}

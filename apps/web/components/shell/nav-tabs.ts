import type { Icons } from './Icons';

// Single source of truth for app nav tabs — used by TopBar and KeyboardNav
export type NavTab = {
  id: string;
  label: string;
  icon: keyof typeof Icons;
  href: string;
};

export const NAV_TABS: NavTab[] = [
  { id: 'tasks',    label: 'Tasks',    icon: 'Tasks',    href: '/tasks' },
  { id: 'projects', label: 'Projects', icon: 'Projects', href: '/projects' },
  { id: 'planning', label: 'Planning', icon: 'Planning', href: '/planner' },
  { id: 'ideas',    label: 'Ideas',    icon: 'Ideas',    href: '/ideas' },
  { id: 'log',      label: 'Log',      icon: 'Log',      href: '/activity' },
];

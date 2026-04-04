"use client";

import { Suspense } from "react";

function ActivityNav() {
  return (
    <nav className="hidden md:block w-48 flex-shrink-0">
      <ul className="space-y-1">
        <li>
          <span className="block px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 rounded">
            All Activity
          </span>
        </li>
      </ul>
    </nav>
  );
}

export default function ActivityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-6 h-full">
      <Suspense fallback={null}>
        <ActivityNav />
      </Suspense>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

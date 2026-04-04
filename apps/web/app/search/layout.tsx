"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function SearchSidebarNav() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const view = searchParams.get("view") || "search";

  const navItems = [
    { label: "Search", value: "search" },
    { label: "Query Builder", value: "query" },
  ];

  return (
    <nav className="space-y-1 p-4">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
        Search
      </h2>
      {navItems.map((item) => (
        <button
          key={item.value}
          onClick={() => router.push(`/search?view=${item.value}`)}
          className={`block w-full rounded px-3 py-1.5 text-left text-sm ${
            view === item.value
              ? "bg-blue-50 font-medium text-blue-700"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex">
      <aside className="hidden w-56 shrink-0 border-r border-gray-200 md:block">
        <Suspense fallback={null}>
          <SearchSidebarNav />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1 p-6">{children}</main>
    </div>
  );
}

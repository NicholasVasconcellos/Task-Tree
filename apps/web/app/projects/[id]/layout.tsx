"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams, useParams } from "next/navigation";

const sections = [
  { key: "overview", label: "Overview" },
  { key: "tasks", label: "Tasks" },
  { key: "milestones", label: "Milestones" },
  { key: "log", label: "Log" },
  { key: "updates", label: "Updates" },
  { key: "activity", label: "Activity" },
  { key: "settings", label: "Settings" },
];

function ProjectSidebarNav() {
  const searchParams = useSearchParams();
  const params = useParams();
  const currentSection = searchParams.get("section") || "overview";
  const id = params.id as string;

  return (
    <nav className="space-y-0.5">
      {sections.map((s) => (
        <Link
          key={s.key}
          href={`/projects/${id}?section=${s.key}`}
          className={`block rounded-md px-3 py-2 text-sm font-medium ${
            currentSection === s.key
              ? "bg-blue-50 text-blue-700"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          {s.label}
        </Link>
      ))}
    </nav>
  );
}

export default function ProjectDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-6">
      <aside className="hidden w-48 shrink-0 md:block">
        <Suspense>
          <ProjectSidebarNav />
        </Suspense>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

const stageViews = [
  { label: "Idea", value: "idea" },
  { label: "Refinement", value: "refinement" },
  { label: "Planning", value: "planning" },
  { label: "Execution", value: "execution" },
  { label: "Complete", value: "complete" },
];

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const searchParams = useSearchParams();
  const currentStage = searchParams.get("stage");
  const currentView = searchParams.get("view");

  return (
    <div className="flex gap-6">
      {/* Sidebar navigation */}
      <aside className="hidden w-56 shrink-0 md:block">
        <nav className="space-y-1">
          {/* All Projects */}
          <Link
            href="/projects"
            className={`block rounded-md px-3 py-2 text-sm font-medium ${
              !currentStage && !currentView
                ? "bg-blue-50 text-blue-700"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            All Projects
          </Link>

          {/* By Stage */}
          <div className="pt-3">
            <span className="px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
              By Stage
            </span>
            <div className="mt-1 space-y-0.5">
              {stageViews.map((stage) => (
                <Link
                  key={stage.value}
                  href={`/projects?stage=${stage.value}`}
                  className={`block rounded-md px-3 py-1.5 text-sm ${
                    currentStage === stage.value
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {stage.label}
                </Link>
              ))}
            </div>
          </div>

          {/* By Tag */}
          <div className="pt-3">
            <Link
              href="/projects?view=by-tag"
              className={`block rounded-md px-3 py-2 text-sm font-medium ${
                currentView === "by-tag"
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              By Tag
            </Link>
          </div>

          {/* Archived */}
          <div className="pt-3">
            <Link
              href="/projects?view=archived"
              className={`block rounded-md px-3 py-2 text-sm font-medium ${
                currentView === "archived"
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              Archived
            </Link>
          </div>
        </nav>
      </aside>

      {/* Main content */}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

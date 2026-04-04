"use client";

import Link from "next/link";

const pages = [
  { href: "/projects", label: "Projects", icon: "📁" },
  { href: "/ideas", label: "Ideas", icon: "💡" },
  { href: "/planner", label: "Planner", icon: "📋" },
  { href: "/activity", label: "Activity", icon: "📊" },
  { href: "/search", label: "Search", icon: "🔍" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export default function GridModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 pt-20"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid grid-cols-3 gap-4">
          {pages.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              onClick={onClose}
              className="flex flex-col items-center gap-2 rounded-lg p-3 text-gray-700 transition-colors hover:bg-gray-100"
            >
              <span className="text-2xl">{page.icon}</span>
              <span className="text-xs font-medium">{page.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

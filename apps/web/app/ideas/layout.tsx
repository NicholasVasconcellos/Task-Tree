"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

const filters = [
  { label: "All Ideas", href: "/ideas", status: undefined },
  { label: "Unprocessed", href: "/ideas?status=new", status: "new" },
  { label: "Processed", href: "/ideas?status=processed", status: "processed" },
  { label: "Archived", href: "/ideas?status=archived", status: "archived" },
];

function IdeasNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentStatus = searchParams.get("status");

  return (
    <nav className="hidden md:block w-48 flex-shrink-0">
      <ul className="space-y-1">
        {filters.map((f) => {
          const isActive =
            pathname === "/ideas" &&
            (f.status === undefined
              ? !currentStatus
              : currentStatus === f.status);
          return (
            <li key={f.label}>
              <Link
                href={f.href}
                className={`block px-3 py-2 text-sm rounded ${
                  isActive
                    ? "bg-blue-50 text-blue-700 font-medium"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {f.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function IdeasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-6 h-full">
      <Suspense fallback={null}>
        <IdeasNav />
      </Suspense>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

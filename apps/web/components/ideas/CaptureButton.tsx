'use client';

import Link from 'next/link';

export default function CaptureButton() {
  return (
    <Link
      href="/ideas/capture"
      className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-accent text-white px-4 py-3 rounded-full shadow-card hover:opacity-90 transition-opacity"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
          clipRule="evenodd"
        />
      </svg>
      <span className="text-sm font-medium">Quick Capture</span>
    </Link>
  );
}

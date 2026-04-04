"use client";

import { useState } from "react";

interface ReplanButtonProps {
  onReplan: () => Promise<void>;
}

export default function ReplanButton({ onReplan }: ReplanButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      await onReplan();
    } catch (err) {
      console.error("Re-plan failed:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      {loading ? "Planning..." : "Re-plan"}
    </button>
  );
}

"use client";

import { useState } from "react";
import InterviewPanel from "./InterviewPanel";

interface FieldChange {
  field: string;
  from: string | null;
  to: string | null;
}

interface RefineButtonProps {
  objectType: string;
  objectId: string;
  objectData: Record<string, unknown>;
  onRefine?: () => void;
}

export default function RefineButton({
  objectType,
  objectId,
  objectData,
  onRefine,
}: RefineButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleApply = async (changes: FieldChange[]) => {
    setLoading(true);
    try {
      const response = await fetch("/api/ai/refine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          object_type: objectType,
          objectId,
          action: "apply",
          changes,
          objectData,
          messages: [],
          exchangeCount: 0,
        }),
      });

      if (response.ok) {
        onRefine?.();
        setIsOpen(false);
      }
    } catch {
      // Error handled in UI
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        disabled={loading}
        className="inline-flex items-center px-3 py-1 text-xs font-medium rounded bg-indigo-100 text-indigo-700 hover:bg-indigo-200 disabled:opacity-50"
      >
        {loading ? "Loading..." : "Refine"}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="w-full max-w-lg h-[600px] mx-4">
            <InterviewPanel
              objectType={objectType}
              objectId={objectId}
              objectData={objectData}
              onApply={handleApply}
              onClose={() => setIsOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}

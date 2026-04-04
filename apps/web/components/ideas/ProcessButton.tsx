"use client";

import { useState } from "react";

interface ProcessButtonProps {
  ideaId: string;
  ideaStatus: string;
  onProcessed?: () => void;
}

export default function ProcessButton({
  ideaId,
  ideaStatus,
  onProcessed,
}: ProcessButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    summary: string;
    options?: Array<{ label: string; description: string }>;
  } | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const handleProcess = async () => {
    if (ideaStatus === "processed") {
      setWarning("This idea has already been processed.");
      return;
    }

    setIsLoading(true);
    setResult(null);
    setWarning(null);

    try {
      const response = await fetch("/api/ai/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ideaId }),
      });

      const data = await response.json();

      if (!response.ok) {
        setResult({
          success: false,
          summary: data.error || "Processing failed",
        });
        return;
      }

      setResult(data);
      if (data.success) {
        onProcessed?.();
      }
    } catch {
      setResult({
        success: false,
        summary: "Failed to connect to processing service",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="inline-flex flex-col gap-1">
      <button
        onClick={handleProcess}
        disabled={isLoading}
        className="inline-flex items-center px-3 py-1 text-xs font-medium rounded bg-purple-100 text-purple-700 hover:bg-purple-200 disabled:opacity-50"
      >
        {isLoading ? "Processing..." : "Process"}
      </button>

      {warning && <span className="text-xs text-yellow-600">{warning}</span>}

      {result && (
        <div
          className={`text-xs p-2 rounded ${result.success ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}
        >
          <p>{result.summary}</p>
          {result.options && (
            <ul className="mt-1 space-y-1">
              {result.options.map((opt, i) => (
                <li key={i} className="font-medium">
                  {opt.label}:{" "}
                  <span className="font-normal">{opt.description}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

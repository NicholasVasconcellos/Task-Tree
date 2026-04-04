'use client';

interface FieldChange {
  field: string;
  from: string | null;
  to: string | null;
}

interface SuggestedChangesProps {
  changes: FieldChange[];
  onApply: () => void;
  onDismiss?: () => void;
  isApplying?: boolean;
}

export default function SuggestedChanges({
  changes,
  onApply,
  onDismiss,
  isApplying,
}: SuggestedChangesProps) {
  if (!changes || changes.length === 0) return null;

  return (
    <div className="border rounded-lg p-4 bg-blue-50 space-y-3">
      <h3 className="text-sm font-semibold text-blue-900">Suggested Changes</h3>

      <div className="space-y-2">
        {changes.map((change, i) => (
          <div key={i} className="text-xs bg-white rounded p-2 border">
            <span className="font-medium text-gray-700">{change.field}</span>
            <div className="flex flex-col gap-1 mt-1">
              <div className="flex items-start gap-2">
                <span className="text-red-500 font-mono text-[10px] mt-0.5">
                  before
                </span>
                <span className="text-gray-500">
                  {change.from || <em>empty</em>}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 font-mono text-[10px] mt-0.5">
                  after
                </span>
                <span className="text-gray-900">
                  {change.to || <em>empty</em>}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          onClick={onApply}
          disabled={isApplying}
          className="px-3 py-1.5 text-xs font-medium rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isApplying ? "Applying..." : "Apply Changes"}
        </button>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="px-3 py-1.5 text-xs font-medium rounded bg-gray-200 text-gray-700 hover:bg-gray-300"
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}

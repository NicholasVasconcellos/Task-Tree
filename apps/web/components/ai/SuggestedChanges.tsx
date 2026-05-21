"use client";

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
    <div className="border border-rule rounded-lg p-4 bg-accent/5 space-y-3">
      <h3 className="text-sm font-semibold text-ink">Suggested Changes</h3>

      <div className="space-y-2">
        {changes.map((change, i) => (
          <div key={i} className="text-xs bg-paper rounded p-2 border border-rule">
            <span className="font-medium text-ink">{change.field}</span>
            <div className="flex flex-col gap-1 mt-1">
              <div className="flex items-start gap-2">
                <span className="text-warn font-mono text-[10px] mt-0.5">
                  before
                </span>
                <span className="text-ink-dim">
                  {change.from || <em>empty</em>}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-check font-mono text-[10px] mt-0.5">
                  after
                </span>
                <span className="text-ink">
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
          className="px-3 py-1.5 text-xs font-medium rounded bg-accent text-white hover:opacity-90 disabled:opacity-50"
        >
          {isApplying ? "Applying..." : "Apply Changes"}
        </button>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="px-3 py-1.5 text-xs font-medium rounded bg-panel text-ink-dim hover:opacity-80"
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}

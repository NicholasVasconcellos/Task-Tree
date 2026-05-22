'use client';

// Flow modal shell — textarea + confirm/cancel. Faithful prototype port.

type ModalProps = {
  title: string;
  intro?: string;
  value: string;
  onChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
  error?: string;
  placeholder?: string;
};

export function Modal({
  title,
  intro,
  value,
  onChange,
  onClose,
  onConfirm,
  confirmLabel = 'Render',
  error,
  placeholder,
}: ModalProps) {
  return (
    <div
      className="loader"
      onClick={(e) => {
        if ((e.target as HTMLElement).classList.contains('loader')) onClose();
      }}
    >
      <div className="loader-card" role="dialog" aria-label={title}>
        <h2>{title}</h2>
        {intro && <p>{intro}</p>}
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          spellCheck={false}
        />
        <div className="loader-actions">
          {error && <span className="loader-error">⚠ {error}</span>}
          <button className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

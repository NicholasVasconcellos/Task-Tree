import React from 'react';

type SwitchOption = { id: string; label: string; glyph: React.ReactNode };

type VariationSwitchProps = {
  value: string;
  onChange: (id: string) => void;
  options: SwitchOption[];
  label?: string;
};

export function VariationSwitch({ value, onChange, options, label = 'Layout' }: VariationSwitchProps) {
  return (
    <div className="pm-variation-switch" role="group" aria-label={label}>
      <span className="pm-variation-label">{label}</span>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          title={o.label}
          onClick={() => onChange(o.id)}
        >
          {o.glyph}
        </button>
      ))}
    </div>
  );
}

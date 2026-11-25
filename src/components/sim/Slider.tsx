import { useId } from 'react';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  decimals?: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}

/** Slider berlabel + input angka, aksesibel dan nyaman disentuh. */
export default function Slider({ label, value, min, max, step = 1, unit = '', decimals = 0, onChange, disabled }: Props) {
  const id = useId();
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <div className={disabled ? 'opacity-50' : ''}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold">{label}</label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            aria-label={`${label} (angka)`}
            className="w-20 rounded-lg border border-surface-line bg-paper px-2 py-1 text-right font-mono text-sm dark:border-ink-600 dark:bg-ink-950"
            value={Number(value.toFixed(decimals))}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            onChange={(e) => { const v = Number(e.target.value); if (!Number.isNaN(v)) onChange(clamp(v)); }}
          />
          {unit && <span className="w-10 text-xs text-slate-500">{unit}</span>}
        </div>
      </div>
      <input
        id={id}
        type="range"
        className="mt-2 h-6 w-full cursor-pointer accent-brand-600 dark:accent-leaf-400"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

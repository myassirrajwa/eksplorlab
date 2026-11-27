interface Opt<T extends string> { id: T; label: string }

/** Grup tombol pilihan (seperti tab kecil), dipakai di panel kontrol. */
export default function Segmented<T extends string>({ options, value, onChange, label, cols }: { options: Opt<T>[]; value: T; onChange: (v: T) => void; label: string; cols?: number }) {
  return (
    <div>
      <p className="text-sm font-semibold">{label}</p>
      <div className="mt-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cols ?? options.length}, minmax(0, 1fr))` }} role="group" aria-label={label}>
        {options.map((o) => (
          <button key={o.id} type="button" onClick={() => onChange(o.id)} aria-pressed={value === o.id}
            className={`rounded-lg px-1.5 py-1.5 text-xs font-semibold transition ${value === o.id ? 'bg-brand-600 text-white' : 'bg-paper hover:bg-brand-50 dark:bg-ink-950 dark:hover:bg-ink-700'}`}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

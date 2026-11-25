export default function Readout({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {items.map(([k, v]) => (
        <div key={k} className="rounded-xl bg-paper px-3 py-2 dark:bg-ink-950">
          <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{k}</dt>
          <dd className="font-mono text-sm font-semibold">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

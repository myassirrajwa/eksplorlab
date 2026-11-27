/** Daftar checkbox opsi tampilan. */
export default function Toggles({ items }: { items: [string, boolean, (v: boolean) => void][] }) {
  return (
    <fieldset className="space-y-2 text-sm">
      <legend className="sr-only">Opsi tampilan</legend>
      {items.map(([l, v, fn]) => (
        <label key={l} className="flex cursor-pointer items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={v} onChange={(e) => fn(e.target.checked)} />{l}</label>
      ))}
    </fieldset>
  );
}

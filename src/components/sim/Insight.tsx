import type { ReactNode } from 'react';
import { Lightbulb } from 'lucide-react';

/** Kotak pengamatan otomatis yang menjelaskan apa yang sedang terjadi. */
export default function Insight({ children, title = 'Pengamatan' }: { children: ReactNode; title?: string }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-brand-600/20 bg-brand-50 p-4 dark:border-leaf-400/20 dark:bg-ink-800" role="status">
      <Lightbulb size={20} className="mt-0.5 shrink-0 text-brand-600" />
      <p className="text-sm"><b>{title}:</b> {children}</p>
    </div>
  );
}

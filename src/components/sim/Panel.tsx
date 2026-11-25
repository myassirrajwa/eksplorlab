import type { ReactNode } from 'react';

export default function Panel({ title, icon, children, className = '', actions }: { title: string; icon?: ReactNode; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={`card p-4 sm:p-5 ${className}`} aria-label={title}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{icon}{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

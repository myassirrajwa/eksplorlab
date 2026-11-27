import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Star } from 'lucide-react';
import type { SimulationMeta } from '../data/simulations';
import { subjectById } from '../data/subjects';
import { fasesOf } from '../data/curriculum';

export default function SimulationCard({ sim }: { sim: SimulationMeta }) {
  const subj = subjectById(sim.subject);
  const Icon = subj.icon;
  return (
    <Link to={`/simulasi/${sim.slug}`} className="card group flex h-full flex-col overflow-hidden p-0 transition hover:-translate-y-1 hover:shadow-soft">
      <div className={`relative grid h-28 place-items-center bg-gradient-to-br ${subj.accent}`}>
        <div className="grid-bg absolute inset-0 opacity-40" aria-hidden="true" />
        <Icon size={44} className="relative text-white/90 drop-shadow transition group-hover:scale-110" aria-hidden="true" />
        {sim.featured && (
          <span className="chip absolute right-3 top-3 bg-paper/90 text-ink-900"><Star size={12} aria-hidden="true" /> Unggulan</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`chip ${subj.chip}`}>{subj.short}</span>
          <span className="chip bg-paper text-slate-600 dark:bg-ink-700 dark:text-slate-300">{sim.level}</span>
          {fasesOf(sim.slug).length > 0 && <span className="chip bg-paper text-slate-600 dark:bg-ink-700 dark:text-slate-300" title="Fase Kurikulum Merdeka">Fase {fasesOf(sim.slug).join('/')}</span>}
          <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-400"><Clock size={12} aria-hidden="true" /> {sim.minutes} mnt</span>
        </div>
        <h3 className="mt-3 text-lg font-bold">{sim.title}</h3>
        <p className="mt-1 flex-1 text-sm text-slate-500 dark:text-slate-400">{sim.summary}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-slate-400">{sim.concepts.join(' · ')}</span>
          <ArrowRight size={18} className="text-brand-500 transition group-hover:translate-x-1 dark:text-leaf-400" aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}

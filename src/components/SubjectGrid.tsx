import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SUBJECTS } from '../data/subjects';
import { SIMULATIONS } from '../data/simulations';

export default function SubjectGrid() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {SUBJECTS.map((s, i) => {
        const Icon = s.icon;
        const count = SIMULATIONS.filter((x) => x.subject === s.id).length;
        return (
          <motion.div key={s.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.04 }}>
            <Link to={`/simulasi?bidang=${s.id}`} className="card group flex h-full flex-col items-start p-4 transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-soft dark:hover:border-leaf-500/50">
              <span className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${s.accent} text-white`}>
                <Icon size={22} aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-sm font-bold leading-snug">{s.name}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{s.topics.slice(0, 3).join(', ')}</p>
              <span className="mt-auto pt-3 text-xs font-semibold text-brand-600 dark:text-leaf-400">{count} simulasi</span>
            </Link>
          </motion.div>
        );
      })}
    </div>
  );
}

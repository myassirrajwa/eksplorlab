import { useState } from 'react';
import { ArrowDownToLine, MoveDownRight } from 'lucide-react';
import DropLab from './DropLab';
import InclineLab from './InclineLab';

const MODES = [
  { id: 'jatuh', label: 'Jatuh & Pantul', desc: 'Bandingkan dua bola di dunia berbeda', icon: ArrowDownToLine },
  { id: 'luncur', label: 'Bidang Miring', desc: 'Balok meluncur dan diagram gaya', icon: MoveDownRight },
] as const;
type Mode = (typeof MODES)[number]['id'];

/** Taman Gravitasi: dua eksperimen dalam satu laboratorium. */
export default function TamanGravitasi() {
  const [mode, setMode] = useState<Mode>('jatuh');
  return (
    <div>
      <div role="tablist" aria-label="Pilih eksperimen" className="mb-5 grid gap-2 sm:grid-cols-2">
        {MODES.map((m) => {
          const on = mode === m.id;
          const Icon = m.icon;
          return (
            <button key={m.id} type="button" role="tab" id={`tab-${m.id}`} aria-selected={on} aria-controls={`panel-${m.id}`} onClick={() => setMode(m.id)}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${on ? 'border-brand-600 bg-brand-600 text-white shadow-soft' : 'border-surface-line bg-surface hover:border-brand-400 dark:border-ink-600 dark:bg-ink-800'}`}>
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${on ? 'bg-white/15' : 'bg-paper text-brand-600 dark:bg-ink-950'}`}><Icon size={20} /></span>
              <span>
                <span className="block text-sm font-bold">{m.label}</span>
                <span className={`block text-xs ${on ? 'text-white/80' : 'text-slate-500'}`}>{m.desc}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`panel-${mode}`} aria-labelledby={`tab-${mode}`}>
        {mode === 'jatuh' ? <DropLab /> : <InclineLab />}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, Target, XCircle } from 'lucide-react';
import type { Challenge } from '../../data/challenges';
import { useProgressStore } from '../../store/progress';

/** Tiga tantangan berbasis eksperimen; skor terbaik disimpan di perangkat. */
export default function ChallengePanel({ slug, items }: { slug: string; items: Challenge[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(items.map(() => null));
  const saveChallenge = useProgressStore((s) => s.saveChallenge);
  const best = useProgressStore((s) => s.challenges[slug]);
  useEffect(() => setPicked(items.map(() => null)), [slug, items]);

  const answered = picked.filter((p) => p !== null).length;
  const score = picked.filter((p, i) => p === items[i].answer).length;
  const done = answered === items.length;

  const choose = (qi: number, oi: number) => {
    if (picked[qi] !== null) return;
    const next = picked.map((p, i) => (i === qi ? oi : p));
    setPicked(next);
    if (next.every((p) => p !== null)) saveChallenge(slug, next.filter((p, i) => p === items[i].answer).length, items.length);
  };

  return (
    <section className="card p-5" aria-labelledby="tantangan-h">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="tantangan-h" className="flex items-center gap-2 text-lg font-bold"><Target size={18} className="text-brand-600" /> Mode Tantangan</h2>
        <div className="flex items-center gap-3 text-sm">
          {best && <span className="chip bg-paper dark:bg-ink-950"><Award size={13} className="text-amber-500" /> Terbaik {best.best}/{best.total}</span>}
          <span className="font-mono text-slate-500">{answered}/{items.length} dijawab</span>
        </div>
      </div>
      <p className="mt-1 text-sm text-slate-500">Buktikan jawabanmu dengan mencobanya di simulasi di atas.</p>
      <ol className="mt-4 grid gap-4 lg:grid-cols-3">
        {items.map((c, qi) => {
          const p = picked[qi];
          return (
            <li key={qi} className="flex flex-col rounded-xl bg-paper p-4 dark:bg-ink-950">
              <p className="text-sm font-semibold"><span className="mr-1 text-brand-600">{qi + 1}.</span>{c.q}</p>
              <div className="mt-3 grid gap-1.5">
                {c.options.map((o, oi) => {
                  const isAns = oi === c.answer, isPick = p === oi;
                  const cls = p === null ? 'border-surface-line bg-surface hover:border-brand-400 dark:border-ink-600 dark:bg-ink-800'
                    : isAns ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300'
                      : isPick ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300' : 'border-surface-line opacity-50 dark:border-ink-600';
                  return (
                    <button key={oi} type="button" disabled={p !== null} onClick={() => choose(qi, oi)} className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm transition ${cls}`}>
                      {o}{p !== null && isAns && <CheckCircle2 size={15} className="shrink-0" />}{isPick && !isAns && <XCircle size={15} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {p !== null && <p className="mt-3 text-xs text-slate-600 dark:text-slate-300" role="status"><b>{p === c.answer ? 'Benar!' : 'Belum tepat.'}</b> {c.explain}</p>}
            </li>
          );
        })}
      </ol>
      {done && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-600/20 bg-brand-50 p-4 dark:border-leaf-400/20 dark:bg-ink-950" role="status">
          <p className="font-semibold">{score === items.length ? 'Sempurna! Kamu menguasai simulasi ini.' : `Skor ${score}/${items.length}. Coba eksperimen lagi lalu ulangi tantangannya.`}</p>
          <button type="button" onClick={() => setPicked(items.map(() => null))} className="btn-ghost px-4 py-2"><RotateCcw size={15} /> Ulangi</button>
        </div>
      )}
    </section>
  );
}

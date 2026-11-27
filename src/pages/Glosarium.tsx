import { useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookA, Search, SearchX, Sigma, X } from 'lucide-react';
import { GLOSSARY } from '../data/glossary';
import { CONTENT } from '../data/content';
import { SIMULATIONS } from '../data/simulations';
import { SUBJECTS, subjectById, type SubjectId } from '../data/subjects';

type Tab = 'istilah' | 'rumus';
const simTitle = (slug?: string) => SIMULATIONS.find((s) => s.slug === slug)?.title;

export default function Glosarium() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) === 'rumus' ? 'rumus' : 'istilah';
  const q = params.get('q') ?? '';
  const bidang = params.get('bidang') as SubjectId | null;
  const set = (k: string, v: string | null) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); setParams(n, { replace: true }); };
  useEffect(() => { document.title = 'Glosarium & Rumus · EksplorLab'; return () => { document.title = 'EksplorLab'; }; }, []);

  const term = q.trim().toLowerCase();
  const terms = useMemo(() => GLOSSARY.filter((t) => (!bidang || t.subject === bidang) && (!term || `${t.term} ${t.def}`.toLowerCase().includes(term))).sort((a, b) => a.term.localeCompare(b.term, 'id')), [term, bidang]);
  const groups = useMemo(() => {
    const m = new Map<string, typeof terms>();
    terms.forEach((t) => { const L = t.term[0].toUpperCase(); m.set(L, [...(m.get(L) ?? []), t]); });
    return [...m.entries()];
  }, [terms]);
  const formulas = useMemo(() => SIMULATIONS.filter((s) => (!bidang || s.subject === bidang) && CONTENT[s.slug]).map((s) => ({
    s, list: CONTENT[s.slug].formulas.filter((f) => !term || `${f.name} ${f.expr} ${f.note}`.toLowerCase().includes(term)),
  })).filter((g) => g.list.length), [term, bidang]);
  const totalFormulas = SIMULATIONS.reduce((a, s) => a + (CONTENT[s.slug]?.formulas.length ?? 0), 0);
  const count = tab === 'istilah' ? terms.length : formulas.reduce((a, g) => a + g.list.length, 0);
  const subjectsUsed = SUBJECTS.filter((s) => GLOSSARY.some((g) => g.subject === s.id));

  return (
    <div className="container-page py-10">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-leaf-400">Glosarium</p>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">Istilah & rumus penting</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">{GLOSSARY.length} istilah dan {totalFormulas} rumus dari semua simulasi. Klik nama simulasi untuk langsung mencobanya.</p>
      </header>

      <div role="tablist" aria-label="Jenis isi" className="mt-8 inline-flex rounded-2xl border border-surface-line bg-surface p-1 dark:border-ink-600 dark:bg-ink-800">
        {([['istilah', 'Istilah', BookA], ['rumus', 'Rumus', Sigma]] as const).map(([id, label, Icon]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => set('tab', id === 'istilah' ? null : id)}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold transition ${tab === id ? 'bg-brand-600 text-white shadow-soft' : 'text-slate-600 hover:text-brand-700 dark:text-slate-300'}`}><Icon size={16} /> {label}</button>
        ))}
      </div>

      <div className="card mt-4 space-y-4 p-4">
        <label className="relative block">
          <span className="sr-only">Cari {tab}</span>
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="search" value={q} onChange={(e) => set('q', e.target.value || null)} placeholder={tab === 'istilah' ? 'Cari istilah: gradien, pH, torsi…' : 'Cari rumus: ohm, kepler, laba…'}
            className="w-full rounded-xl border border-surface-line bg-paper py-2.5 pl-10 pr-3 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-ink-700 dark:bg-ink-950" />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter bidang ilmu">
          <button type="button" onClick={() => set('bidang', null)} aria-pressed={!bidang} className={`chip px-3 py-1.5 text-sm ${!bidang ? 'bg-brand-600 text-white' : 'bg-paper hover:bg-brand-50 dark:bg-ink-950 dark:hover:bg-ink-700'}`}>Semua</button>
          {subjectsUsed.map((s) => { const Icon = s.icon, on = bidang === s.id; return <button key={s.id} type="button" onClick={() => set('bidang', on ? null : s.id)} aria-pressed={on} className={`chip px-3 py-1.5 text-sm ${on ? 'bg-brand-600 text-white' : 'bg-paper hover:bg-brand-50 dark:bg-ink-950 dark:hover:bg-ink-700'}`}><Icon size={14} /> {s.short}</button>; })}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between text-sm text-slate-500" aria-live="polite">
        <span>Menampilkan <b className="text-ink-900 dark:text-white">{count}</b> {tab}</span>
        {(q || bidang) && <button type="button" onClick={() => setParams(tab === 'rumus' ? { tab } : {}, { replace: true })} className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline dark:text-leaf-300"><X size={14} /> Hapus filter</button>}
      </div>

      {count === 0 ? (
        <div className="card mt-4 grid place-items-center gap-2 p-12 text-center">
          <SearchX size={40} className="text-slate-400" />
          <p className="font-semibold">Tidak ditemukan.</p>
          <p className="text-sm text-slate-500">Coba kata kunci lain{tab === 'istilah' ? ' atau buka tab Rumus' : ' atau buka tab Istilah'}.</p>
        </div>
      ) : tab === 'istilah' ? (
        <>
          <nav aria-label="Lompat ke huruf" className="sticky top-16 z-10 -mx-1 mt-4 flex flex-wrap gap-1 bg-paper/90 px-1 py-2 backdrop-blur dark:bg-ink-950/90">
            {groups.map(([L]) => <a key={L} href={`#huruf-${L}`} className="grid h-8 w-8 place-items-center rounded-lg bg-surface text-sm font-bold hover:bg-brand-600 hover:text-white dark:bg-ink-800">{L}</a>)}
          </nav>
          <div className="mt-2 space-y-8">
            {groups.map(([L, list]) => (
              <section key={L} id={`huruf-${L}`} aria-labelledby={`h-${L}`} className="scroll-mt-32">
                <h2 id={`h-${L}`} className="text-2xl font-extrabold text-brand-600 dark:text-leaf-400">{L}</h2>
                <dl className="mt-3 grid gap-3 md:grid-cols-2">
                  {list.map((t) => (
                    <div key={t.term} className="card p-4">
                      <dt className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold">{t.term}</span>
                        <span className={`chip ${subjectById(t.subject).chip}`}>{subjectById(t.subject).short}</span>
                      </dt>
                      <dd className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.def}</dd>
                      {t.sim && <dd className="mt-2"><Link to={`/simulasi/${t.sim}`} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline dark:text-leaf-300">Coba di {simTitle(t.sim)} <ArrowRight size={12} /></Link></dd>}
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </>
      ) : (
        <div className="mt-4 space-y-5">
          {formulas.map(({ s, list }) => {
            const subj = subjectById(s.subject);
            return (
              <section key={s.slug} className="card p-5" aria-labelledby={`f-${s.slug}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 id={`f-${s.slug}`} className="flex items-center gap-2 font-bold"><span className={`chip ${subj.chip}`}>{subj.short}</span>{s.title}</h2>
                  <Link to={`/simulasi/${s.slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline dark:text-leaf-300">Buka simulasi <ArrowRight size={14} /></Link>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((f) => (
                    <div key={f.name} className="rounded-xl bg-paper p-3 dark:bg-ink-950">
                      <p className="text-xs font-semibold text-slate-500">{f.name}</p>
                      <p className="mt-1 font-mono text-base font-semibold text-brand-700 dark:text-leaf-300">{f.expr}</p>
                      <p className="mt-1 text-xs text-slate-500">{f.note}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

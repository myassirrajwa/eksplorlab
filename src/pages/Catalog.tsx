import { useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { History, Search, SearchX, Sparkles, X } from 'lucide-react';
import { SIMULATIONS, type Level } from '../data/simulations';
import { SUBJECTS, type SubjectId } from '../data/subjects';
import SimulationCard from '../components/SimulationCard';
import { fasesOf, type Fase } from '../data/curriculum';
import { useProgressStore } from '../store/progress';

const LEVELS: Level[] = ['Dasar', 'Menengah', 'Lanjut'];
const SORTS = { populer: 'Unggulan dulu', judul: 'Judul (A–Z)', durasi: 'Durasi tersingkat' } as const;
type SortKey = keyof typeof SORTS;

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const bidang = (params.get('bidang') as SubjectId | null) ?? null;
  const level = (params.get('level') as Level | null) ?? null;
  const fase = (params.get('fase') as Fase | null) ?? null;
  const sort = ((params.get('urut') as SortKey | null) ?? 'populer') as SortKey;
  const recent = useProgressStore((s) => s.recent);

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = SIMULATIONS.filter((s) =>
      (!bidang || s.subject === bidang) && (!level || s.level === level) && (!fase || fasesOf(s.slug).includes(fase)) &&
      (!term || [s.title, s.summary, ...s.concepts].join(' ').toLowerCase().includes(term)));
    return [...list].sort((a, b) =>
      sort === 'judul' ? a.title.localeCompare(b.title, 'id') :
      sort === 'durasi' ? a.minutes - b.minutes :
      Number(!!b.featured) - Number(!!a.featured));
  }, [q, bidang, level, fase, sort]);

  const recentSims = recent.map((slug) => SIMULATIONS.find((s) => s.slug === slug)).filter(Boolean).slice(0, 4) as typeof SIMULATIONS;
  // rekomendasi sederhana: bidang yang paling sering dibuka, tapi simulasinya belum pernah dicoba
  const recommended = useMemo(() => {
    if (!recentSims.length) return [];
    const subjects = new Set(recentSims.map((s) => s.subject));
    return SIMULATIONS.filter((s) => subjects.has(s.subject) && !recent.includes(s.slug)).slice(0, 3);
  }, [recentSims, recent]);

  const hasFilter = q || bidang || level || fase;

  return (
    <div className="container-page py-10">
      <header className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-leaf-400">Katalog</p>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">Pilih simulasi, mulai bereksperimen</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">{SIMULATIONS.length} simulasi dari {SUBJECTS.length} bidang ilmu. Semua berjalan langsung di browser, tanpa login.</p>
      </header>

      {recentSims.length > 0 && !hasFilter && (
        <section className="mt-8" aria-labelledby="recent-h">
          <h2 id="recent-h" className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-500"><History size={16} /> Terakhir dibuka</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {recentSims.map((s) => <Link key={s.slug} to={`/simulasi/${s.slug}`} className="chip bg-surface px-3 py-1.5 text-sm hover:bg-brand-50 dark:bg-ink-800 dark:hover:bg-ink-700">{s.title}</Link>)}
          </div>
          {recommended.length > 0 && (
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-500"><Sparkles size={14} className="text-brand-600" /> Coba juga:
              {recommended.map((s) => <Link key={s.slug} to={`/simulasi/${s.slug}`} className="font-semibold text-brand-700 hover:underline dark:text-leaf-300">{s.title}</Link>)}
            </p>
          )}
        </section>
      )}

      <div className="card mt-8 space-y-4 p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Cari simulasi</span>
            <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="search" value={q} onChange={(e) => set('q', e.target.value || null)} placeholder="Cari: gravitasi, pH, peluang…"
              className="w-full rounded-xl border border-surface-line bg-paper py-2.5 pl-10 pr-3 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-ink-700 dark:bg-ink-950" />
          </label>
          <div className="flex gap-3">
            <label className="flex-1"><span className="sr-only">Tingkat</span>
              <select value={level ?? ''} onChange={(e) => set('level', e.target.value || null)} className="w-full rounded-xl border border-surface-line bg-paper px-3 py-2.5 dark:border-ink-700 dark:bg-ink-950">
                <option value="">Semua tingkat</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}
              </select></label>
            <label className="flex-1"><span className="sr-only">Fase kurikulum</span>
              <select value={fase ?? ''} onChange={(e) => set('fase', e.target.value || null)} className="w-full rounded-xl border border-surface-line bg-paper px-3 py-2.5 dark:border-ink-700 dark:bg-ink-950">
                <option value="">Semua fase</option><option value="E">Fase E (kelas X)</option><option value="F">Fase F (kelas XI–XII)</option>
              </select></label>
            <label className="flex-1"><span className="sr-only">Urutkan</span>
              <select value={sort} onChange={(e) => set('urut', e.target.value === 'populer' ? null : e.target.value)} className="w-full rounded-xl border border-surface-line bg-paper px-3 py-2.5 dark:border-ink-700 dark:bg-ink-950">
                {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select></label>
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter bidang ilmu">
          <button type="button" onClick={() => set('bidang', null)} aria-pressed={!bidang}
            className={`chip px-3 py-1.5 text-sm transition ${!bidang ? 'bg-brand-600 text-white' : 'bg-paper hover:bg-brand-50 dark:bg-ink-950 dark:hover:bg-ink-700'}`}>Semua</button>
          {SUBJECTS.map((s) => {
            const Icon = s.icon, active = bidang === s.id;
            return (
              <button key={s.id} type="button" onClick={() => set('bidang', active ? null : s.id)} aria-pressed={active}
                className={`chip px-3 py-1.5 text-sm transition ${active ? 'bg-brand-600 text-white' : 'bg-paper hover:bg-brand-50 dark:bg-ink-950 dark:hover:bg-ink-700'}`}>
                <Icon size={14} aria-hidden="true" /> {s.short}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-slate-500" aria-live="polite">
        <span>Menampilkan <b className="text-ink-900 dark:text-white">{results.length}</b> simulasi</span>
        {hasFilter && <button type="button" onClick={() => setParams({}, { replace: true })} className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline dark:text-leaf-300"><X size={14} /> Hapus filter</button>}
      </div>

      {results.length ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((s) => <SimulationCard key={s.slug} sim={s} />)}
        </div>
      ) : (
        <div className="card mt-4 grid place-items-center gap-3 p-12 text-center">
          <SearchX size={40} className="text-slate-400" />
          <p className="font-semibold">Belum ada simulasi yang cocok.</p>
          <p className="text-sm text-slate-500">Coba kata kunci lain atau hapus beberapa filter.</p>
          <button type="button" onClick={() => setParams({}, { replace: true })} className="btn-ghost mt-2">Tampilkan semua</button>
        </div>
      )}
    </div>
  );
}

import { Suspense, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, GraduationCap, CheckCircle2, ChevronRight, Circle, Clock, Construction, Globe2, Lightbulb, Sigma } from 'lucide-react';
import { SIMULATIONS } from '../data/simulations';
import { subjectById } from '../data/subjects';
import { CONTENT } from '../data/content';
import { SIM_COMPONENTS } from '../simulations/registry';
import { useProgressStore } from '../store/progress';
import SimulationCard from '../components/SimulationCard';
import ChallengePanel from '../components/lab/ChallengePanel';
import LabNotebook from '../components/lab/LabNotebook';
import { CHALLENGES } from '../data/challenges';
import { CURRICULUM, FASE_LABEL, fasesOf } from '../data/curriculum';
import NotFound from './NotFound';

export default function SimulationPage() {
  const { slug = '' } = useParams();
  const sim = SIMULATIONS.find((s) => s.slug === slug);
  const markVisited = useProgressStore((s) => s.markVisited);
  const addTime = useProgressStore((s) => s.addTime);
  const toggleStep = useProgressStore((s) => s.toggleStep);
  const done = useProgressStore((s) => s.steps[slug]) ?? [];

  useEffect(() => { if (sim) { markVisited(sim.slug); document.title = `${sim.title} · EksplorLab`; } return () => { document.title = 'EksplorLab'; }; }, [sim, markVisited]);
  // catat lama belajar: tiap 10 detik selama tab terlihat
  useEffect(() => {
    if (!sim) return;
    const id = window.setInterval(() => { if (!document.hidden) addTime(sim.slug, 10); }, 10_000);
    return () => window.clearInterval(id);
  }, [sim, addTime]);

  if (!sim) return <NotFound />;
  const subj = subjectById(sim.subject);
  const Icon = subj.icon;
  const content = CONTENT[sim.slug];
  const Sim = SIM_COMPONENTS[sim.slug];
  const related = SIMULATIONS.filter((s) => s.slug !== sim.slug && (s.subject === sim.subject || s.concepts.some((c) => sim.concepts.includes(c)))).slice(0, 3);
  const fill = related.length < 3 ? SIMULATIONS.filter((s) => s.slug !== sim.slug && !related.includes(s) && s.featured).slice(0, 3 - related.length) : [];
  const toggle = (i: number) => toggleStep(sim.slug, i);
  const challenges = CHALLENGES[sim.slug];

  return (
    <div className="container-page py-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-slate-500">
        <Link to="/" className="hover:text-brand-700">Beranda</Link><ChevronRight size={14} />
        <Link to="/simulasi" className="hover:text-brand-700">Simulasi</Link><ChevronRight size={14} />
        <Link to={`/simulasi?bidang=${subj.id}`} className="hover:text-brand-700">{subj.short}</Link><ChevronRight size={14} />
        <span aria-current="page" className="font-medium text-ink-900 dark:text-slate-200">{sim.title}</span>
      </nav>

      <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${subj.accent} text-white shadow-soft`}><Icon size={30} aria-hidden="true" /></div>
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{sim.title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className={`chip ${subj.chip}`}>{subj.name}</span>
            <span className="chip bg-surface text-slate-600 dark:bg-ink-700 dark:text-slate-300">{sim.level}</span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500"><Clock size={12} /> ± {sim.minutes} menit</span>
            {fasesOf(sim.slug).map((f) => <span key={f} className="chip bg-brand-50 text-brand-700 dark:bg-ink-700 dark:text-leaf-300"><GraduationCap size={12} /> Fase {f}</span>)}
            {sim.concepts.map((c) => <span key={c} className="text-xs text-slate-500">#{c}</span>)}
          </div>
        </div>
      </header>
      <p className="mt-4 max-w-3xl text-slate-600 dark:text-slate-400">{content?.intro ?? sim.summary}</p>

      <section className="mt-6" aria-label="Area simulasi">
        {Sim ? (
          <Suspense fallback={<div className="card grid h-96 place-items-center text-slate-500">Memuat simulasi…</div>}><Sim /></Suspense>
        ) : (
          <div className="card grid-bg grid place-items-center gap-3 px-6 py-16 text-center">
            <Construction size={42} className="text-brand-600" />
            <p className="text-lg font-bold">Simulasi interaktif sedang disiapkan</p>
            <p className="max-w-md text-sm text-slate-500">Halaman ini sudah berisi materi lengkap. Komponen simulasinya menyusul. Sambil menunggu, coba simulasi yang sudah bisa dimainkan.</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <Link to="/simulasi/taman-gravitasi" className="btn-primary">Coba Taman Gravitasi</Link>
              <Link to="/simulasi/gerak-parabola" className="btn-ghost">Coba Gerak Parabola</Link>
            </div>
          </div>
        )}
      </section>

      {content && (
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <section className="card p-5 lg:col-span-2" aria-labelledby="konsep-h">
            <h2 id="konsep-h" className="flex items-center gap-2 text-lg font-bold"><BookOpen size={18} className="text-brand-600" /> Konsep Kunci</h2>
            <ul className="mt-3 space-y-2">
              {content.concepts.map((c, i) => <li key={i} className="flex gap-3 text-slate-700 dark:text-slate-300"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />{c}</li>)}
            </ul>
            <h3 className="mt-6 flex items-center gap-2 font-bold"><Sigma size={18} className="text-brand-600" /> Rumus</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {content.formulas.map((f) => (
                <div key={f.name} className="rounded-xl bg-paper p-3 dark:bg-ink-950">
                  <p className="text-xs font-semibold text-slate-500">{f.name}</p>
                  <p className="mt-1 font-mono text-base font-semibold text-brand-700 dark:text-leaf-300">{f.expr}</p>
                  <p className="mt-1 text-xs text-slate-500">{f.note}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex gap-3 rounded-xl border border-brand-600/20 bg-brand-50 p-4 dark:border-leaf-400/20 dark:bg-ink-950">
              <Globe2 size={20} className="mt-0.5 shrink-0 text-brand-600" />
              <p className="text-sm"><b>Di dunia nyata:</b> {content.realWorld}</p>
            </div>
          </section>
          <section className="card p-5" aria-labelledby="langkah-h">
            <h2 id="langkah-h" className="flex items-center gap-2 text-lg font-bold"><Lightbulb size={18} className="text-brand-600" /> Coba Langkah Ini</h2>
            <p className="mt-1 text-xs text-slate-500">{done.length}/{content.steps.length} selesai</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper dark:bg-ink-950"><div className="h-full bg-brand-600 transition-all" style={{ width: `${(done.length / content.steps.length) * 100}%` }} /></div>
            <ol className="mt-4 space-y-2">
              {content.steps.map((s, i) => (
                <li key={i}>
                  <button type="button" onClick={() => toggle(i)} aria-pressed={done.includes(i)} className="flex w-full gap-3 rounded-xl p-2 text-left text-sm transition hover:bg-paper dark:hover:bg-ink-950">
                    {done.includes(i) ? <CheckCircle2 size={18} className="shrink-0 text-brand-600" /> : <Circle size={18} className="shrink-0 text-slate-400" />}
                    <span className={done.includes(i) ? 'text-slate-400 line-through' : ''}>{i + 1}. {s}</span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}

      {CURRICULUM[sim.slug] && (
        <section className="card mt-5 p-5" aria-labelledby="kurikulum-h">
          <h2 id="kurikulum-h" className="flex items-center gap-2 text-lg font-bold"><GraduationCap size={18} className="text-brand-600" /> Keterkaitan Kurikulum Merdeka</h2>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {CURRICULUM[sim.slug].map((c) => (
              <li key={c.mapel + c.topik} className="rounded-xl bg-paper p-4 dark:bg-ink-950">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold">{c.mapel}</span>
                  {c.fase.map((f) => <span key={f} className="chip bg-brand-50 text-brand-700 dark:bg-ink-700 dark:text-leaf-300">{FASE_LABEL[f]}</span>)}
                </div>
                <p className="mt-1 text-xs font-semibold text-slate-500">Elemen: {c.elemen}</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{c.topik}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-slate-500">Ringkasan keterkaitan topik dengan Capaian Pembelajaran SMA/MA, bukan kutipan resmi. Sesuaikan dengan Alur Tujuan Pembelajaran (ATP) di sekolahmu.</p>
        </section>
      )}
      {challenges && <div className="mt-8"><ChallengePanel slug={sim.slug} items={challenges} /></div>}
      <div className="mt-5"><LabNotebook slug={sim.slug} title={sim.title} /></div>

      <section className="mt-10" aria-labelledby="terkait-h">
        <h2 id="terkait-h" className="text-xl font-bold">Simulasi terkait</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[...related, ...fill].map((s) => <SimulationCard key={s.slug} sim={s} />)}</div>
      </section>
    </div>
  );
}

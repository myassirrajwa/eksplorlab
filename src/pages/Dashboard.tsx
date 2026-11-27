import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Award, BarChart3, CalendarDays, CheckCircle2, Circle, Clock, Download, FlaskConical, Lock, NotebookPen, PlayCircle, Sparkles, Target, Trash2 } from 'lucide-react';
import { SIMULATIONS } from '../data/simulations';
import { SUBJECTS, subjectById } from '../data/subjects';
import { CONTENT } from '../data/content';
import { CHALLENGES } from '../data/challenges';
import { BADGES } from '../data/badges';
import { dayKey, useProgressStore } from '../store/progress';
import { downloadText, toCSV } from '../utils/download';

const fmtTime = (sec: number) => {
  if (sec < 60) return `${Math.round(sec)} dtk`;
  const m = Math.floor(sec / 60);
  return m < 60 ? `${m} mnt` : `${Math.floor(m / 60)} j ${m % 60} mnt`;
};
const fmtDate = (t: number) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
type Status = 'belum' | 'dicoba' | 'tuntas';

export default function Dashboard() {
  const p = useProgressStore();
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => { document.title = 'Progres Belajar · EksplorLab'; return () => { document.title = 'EksplorLab'; }; }, []);

  const rows = useMemo(() => SIMULATIONS.map((s) => {
    const stepsTotal = CONTENT[s.slug]?.steps.length ?? 0;
    const stepsDone = Math.min(stepsTotal, p.steps[s.slug]?.length ?? 0);
    const ch = p.challenges[s.slug];
    const chTotal = CHALLENGES[s.slug]?.length ?? 0;
    const visited = !!p.visits[s.slug];
    // tuntas = semua langkah selesai DAN tantangan skor sempurna
    const status: Status = !visited ? 'belum' : stepsDone >= stepsTotal && ch && ch.best === ch.total ? 'tuntas' : 'dicoba';
    const pct = visited ? Math.round(((stepsTotal ? stepsDone / stepsTotal : 0) * 0.5 + (ch ? ch.best / ch.total : 0) * 0.5) * 100) : 0;
    return { s, stepsDone, stepsTotal, ch, chTotal, visited, status, pct, sec: p.seconds[s.slug] ?? 0, last: p.visits[s.slug]?.last ?? 0 };
  }), [p]);

  const tried = rows.filter((r) => r.visited).length;
  const tuntas = rows.filter((r) => r.status === 'tuntas').length;
  const totalSec = Object.values(p.seconds).reduce((a, b) => a + b, 0);
  const perfect = Object.values(p.challenges).filter((c) => c.best === c.total).length;
  const overall = Math.round(rows.reduce((a, r) => a + r.pct, 0) / rows.length);
  const badges = BADGES.map((b) => { const [v, t] = b.check(p); return { ...b, v, t, got: v >= t }; });
  const gotBadges = badges.filter((b) => b.got).length;

  // aktivitas 14 hari terakhir
  const days = Array.from({ length: 14 }, (_, i) => { const t = Date.now() - (13 - i) * 86_400_000; const k = dayKey(t); return { k, t, sec: p.days[k] ?? 0, active: k in p.days }; });
  const maxDay = Math.max(60, ...days.map((d) => d.sec));
  const streak = (() => { let n = 0; for (let i = days.length - 1; i >= 0; i--) { if (days[i].active) n++; else if (i === days.length - 1) continue; else break; } return n; })();

  const bySubject = SUBJECTS.map((sub) => { const list = rows.filter((r) => r.s.subject === sub.id); return { sub, done: list.filter((r) => r.visited).length, total: list.length }; }).filter((x) => x.total > 0);
  const lastRow = [...rows].filter((r) => r.visited).sort((a, b) => b.last - a.last)[0];
  const next = rows.find((r) => !r.visited && r.s.featured) ?? rows.find((r) => !r.visited) ?? rows.find((r) => r.status !== 'tuntas');
  const notes = Object.entries(p.notes).sort((a, b) => b[1].updated - a[1].updated);

  const exportCSV = () => {
    const csv = toCSV([
      ['Simulasi', 'Bidang', 'Status', 'Dibuka (kali)', 'Langkah selesai', 'Skor tantangan terbaik', 'Waktu belajar (menit)', 'Terakhir dibuka', 'Catatan'],
      ...rows.map((r) => [r.s.title, subjectById(r.s.subject).name, r.status, p.visits[r.s.slug]?.count ?? 0, `${r.stepsDone}/${r.stepsTotal}`, r.ch ? `${r.ch.best}/${r.ch.total}` : '-', (r.sec / 60).toFixed(1), r.last ? new Date(r.last).toLocaleString('id-ID') : '-', p.notes[r.s.slug]?.text ?? '']),
    ]);
    downloadText(csv, `progres-eksplorlab-${dayKey()}.csv`, 'text/csv;charset=utf-8');
  };

  const empty = tried === 0;
  const STATUS_CHIP: Record<Status, string> = { belum: 'bg-paper text-slate-500 dark:bg-ink-950', dicoba: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', tuntas: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' };

  return (
    <div className="container-page py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-leaf-400">Dashboard</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">Progres belajarmu</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">Semua data di halaman ini tersimpan hanya di browser perangkat ini.</p>
        </div>
        {!empty && <button type="button" onClick={exportCSV} className="btn-ghost"><Download size={16} /> Ekspor CSV</button>}
      </header>

      {empty ? (
        <div className="card mt-8 grid place-items-center gap-3 px-6 py-16 text-center">
          <FlaskConical size={44} className="text-brand-600" />
          <h2 className="text-xl font-bold">Belum ada eksperimen</h2>
          <p className="max-w-md text-sm text-slate-500">Buka simulasi pertamamu. Langkah yang kamu centang, skor tantangan, waktu belajar, dan catatan akan muncul di sini.</p>
          <Link to="/simulasi/taman-gravitasi" className="btn-primary mt-2"><PlayCircle size={16} /> Mulai dari Taman Gravitasi</Link>
        </div>
      ) : (
        <>
          {/* ringkasan */}
          <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Ringkasan">
            <div className="card flex items-center gap-4 p-5">
              <svg viewBox="0 0 64 64" className="h-16 w-16 shrink-0 -rotate-90" aria-hidden="true">
                <circle cx="32" cy="32" r="26" fill="none" className="stroke-paper dark:stroke-ink-950" strokeWidth="8" />
                <circle cx="32" cy="32" r="26" fill="none" className="stroke-brand-600 dark:stroke-leaf-400" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(overall / 100) * 163.4} 163.4`} />
              </svg>
              <div><p className="text-xs text-slate-500">Penguasaan total</p><p className="text-2xl font-extrabold">{overall}%</p><p className="text-xs text-slate-500">{tuntas} simulasi tuntas</p></div>
            </div>
            {[
              [FlaskConical, 'Simulasi dicoba', `${tried}/${SIMULATIONS.length}`, `${SIMULATIONS.length - tried} belum dicoba`],
              [Clock, 'Waktu eksperimen', fmtTime(totalSec), `${Object.keys(p.days).length} hari aktif`],
              [Target, 'Tantangan sempurna', `${perfect}/${Object.keys(CHALLENGES).length}`, `${gotBadges}/${BADGES.length} lencana`],
            ].map(([Icon, l, v, sub]) => {
              const I = Icon as typeof Clock;
              return (
                <div key={l as string} className="card flex items-center gap-4 p-5">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-ink-700 dark:text-leaf-400"><I size={22} /></span>
                  <div><p className="text-xs text-slate-500">{l as string}</p><p className="text-2xl font-extrabold">{v as string}</p><p className="text-xs text-slate-500">{sub as string}</p></div>
                </div>
              );
            })}
          </section>

          {/* lanjutkan */}
          <section className="mt-5 grid gap-4 md:grid-cols-2">
            {lastRow && (
              <Link to={`/simulasi/${lastRow.s.slug}`} className="card group flex items-center gap-4 p-5 transition hover:shadow-soft">
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${subjectById(lastRow.s.subject).accent} text-white`}><PlayCircle size={22} /></span>
                <div className="flex-1"><p className="text-xs text-slate-500">Lanjutkan terakhir dibuka</p><p className="font-bold">{lastRow.s.title}</p><p className="text-xs text-slate-500">{lastRow.stepsDone}/{lastRow.stepsTotal} langkah · tantangan {lastRow.ch ? `${lastRow.ch.best}/${lastRow.ch.total}` : 'belum'}</p></div>
                <ArrowRight size={18} className="text-brand-600 transition group-hover:translate-x-1" />
              </Link>
            )}
            {next && (
              <Link to={`/simulasi/${next.s.slug}`} className="card group flex items-center gap-4 p-5 transition hover:shadow-soft">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-leaf-400/20 text-brand-700 dark:text-leaf-300"><Sparkles size={22} /></span>
                <div className="flex-1"><p className="text-xs text-slate-500">{next.visited ? 'Tuntaskan berikutnya' : 'Rekomendasi berikutnya'}</p><p className="font-bold">{next.s.title}</p><p className="text-xs text-slate-500">{subjectById(next.s.subject).name} · ± {next.s.minutes} menit</p></div>
                <ArrowRight size={18} className="text-brand-600 transition group-hover:translate-x-1" />
              </Link>
            )}
          </section>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
            {/* aktivitas */}
            <section className="card p-5" aria-labelledby="aktivitas-h">
              <div className="flex items-center justify-between">
                <h2 id="aktivitas-h" className="flex items-center gap-2 font-bold"><CalendarDays size={18} className="text-brand-600" /> Aktivitas 14 hari</h2>
                <span className="chip bg-paper dark:bg-ink-950"><Activity size={12} /> {streak} hari beruntun</span>
              </div>
              <svg viewBox="0 0 560 190" className="mt-4 w-full" role="img" aria-label={`Waktu belajar 14 hari terakhir, total ${fmtTime(days.reduce((a, d) => a + d.sec, 0))}`}>
                {days.map((d, i) => {
                  const h = d.active ? Math.max(6, (d.sec / maxDay) * 140) : 3;
                  const x = 10 + i * 39.5;
                  const today = i === days.length - 1;
                  return (
                    <g key={d.k}>
                      <title>{`${fmtDate(d.t)}: ${d.active ? fmtTime(d.sec) : 'tidak aktif'}`}</title>
                      <rect x={x} y={155 - h} width="28" height={h} rx="6" className={d.active ? 'fill-brand-600 dark:fill-leaf-400' : 'fill-surface-line dark:fill-ink-700'} />
                      <text x={x + 14} y="176" textAnchor="middle" className={`text-[10px] ${today ? 'fill-brand-700 font-bold dark:fill-leaf-300' : 'fill-slate-500'}`}>{today ? 'Hari ini' : new Date(d.t).getDate()}</text>
                    </g>
                  );
                })}
              </svg>
            </section>
            {/* per bidang */}
            <section className="card p-5" aria-labelledby="bidang-h">
              <h2 id="bidang-h" className="flex items-center gap-2 font-bold"><BarChart3 size={18} className="text-brand-600" /> Jelajah per bidang</h2>
              <ul className="mt-4 space-y-3">
                {bySubject.map(({ sub, done, total }) => {
                  const Icon = sub.icon;
                  return (
                    <li key={sub.id}>
                      <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-2"><Icon size={14} className="text-slate-500" />{sub.short}</span><span className="font-mono text-xs text-slate-500">{done}/{total}</span></div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-paper dark:bg-ink-950"><div className={`h-full rounded-full bg-gradient-to-r ${sub.accent}`} style={{ width: `${(done / total) * 100}%` }} /></div>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          {/* lencana */}
          <section className="card mt-5 p-5" aria-labelledby="lencana-h">
            <h2 id="lencana-h" className="flex items-center gap-2 font-bold"><Award size={18} className="text-brand-600" /> Lencana <span className="font-mono text-sm font-normal text-slate-500">{gotBadges}/{BADGES.length}</span></h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {badges.map((b) => {
                const Icon = b.icon;
                return (
                  <li key={b.id} className={`rounded-xl p-3 text-center ${b.got ? 'bg-amber-50 dark:bg-amber-500/10' : 'bg-paper dark:bg-ink-950'}`}>
                    <span className={`mx-auto grid h-12 w-12 place-items-center rounded-full ${b.got ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-soft' : 'bg-surface text-slate-400 dark:bg-ink-800'}`}>{b.got ? <Icon size={22} /> : <Lock size={18} />}</span>
                    <p className="mt-2 text-sm font-bold">{b.name}</p>
                    <p className="text-[11px] text-slate-500">{b.desc}</p>
                    {!b.got && <div className="mx-auto mt-2 h-1.5 max-w-[120px] overflow-hidden rounded-full bg-surface dark:bg-ink-800"><div className="h-full bg-amber-500" style={{ width: `${(b.v / b.t) * 100}%` }} /></div>}
                    <span className="sr-only">{b.got ? 'Sudah didapat' : `Progres ${b.v} dari ${b.t}`}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* tabel simulasi */}
          <section className="card mt-5 p-5" aria-labelledby="tabel-h">
            <h2 id="tabel-h" className="flex items-center gap-2 font-bold"><CheckCircle2 size={18} className="text-brand-600" /> Semua simulasi</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead><tr className="text-left text-xs text-slate-500"><th className="pb-2 font-medium">Simulasi</th><th className="pb-2 font-medium">Status</th><th className="pb-2 font-medium">Langkah</th><th className="pb-2 font-medium">Tantangan</th><th className="pb-2 font-medium">Waktu</th><th className="pb-2 font-medium">Penguasaan</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.s.slug} className="border-t border-surface-line dark:border-ink-600">
                      <td className="py-2.5"><Link to={`/simulasi/${r.s.slug}`} className="font-semibold hover:text-brand-700 dark:hover:text-leaf-300">{r.s.title}</Link><span className="block text-[11px] text-slate-500">{subjectById(r.s.subject).short}</span></td>
                      <td><span className={`chip ${STATUS_CHIP[r.status]}`}>{r.status === 'tuntas' ? <CheckCircle2 size={12} /> : <Circle size={12} />}{r.status}</span></td>
                      <td className="font-mono text-xs">{r.stepsDone}/{r.stepsTotal}</td>
                      <td className="font-mono text-xs">{r.ch ? `${r.ch.best}/${r.ch.total}` : `–/${r.chTotal}`}</td>
                      <td className="font-mono text-xs">{r.sec ? fmtTime(r.sec) : '–'}</td>
                      <td><div className="flex items-center gap-2"><div className="h-1.5 w-20 overflow-hidden rounded-full bg-paper dark:bg-ink-950"><div className="h-full bg-brand-600 dark:bg-leaf-400" style={{ width: `${r.pct}%` }} /></div><span className="font-mono text-xs text-slate-500">{r.pct}%</span></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">Penguasaan = 50% langkah terpandu + 50% skor tantangan terbaik. Status "tuntas" butuh keduanya penuh.</p>
          </section>

          {/* catatan */}
          <section className="card mt-5 p-5" aria-labelledby="catatan-h">
            <h2 id="catatan-h" className="flex items-center gap-2 font-bold"><NotebookPen size={18} className="text-brand-600" /> Catatan Lab <span className="font-mono text-sm font-normal text-slate-500">{notes.length}</span></h2>
            {notes.length ? (
              <ul className="mt-3 grid gap-3 md:grid-cols-2">
                {notes.map(([slug, n]) => {
                  const s = SIMULATIONS.find((x) => x.slug === slug);
                  return (
                    <li key={slug}>
                      <Link to={`/simulasi/${slug}`} className="block rounded-xl bg-paper p-4 transition hover:bg-brand-50 dark:bg-ink-950 dark:hover:bg-ink-700">
                        <p className="flex justify-between text-sm font-bold">{s?.title ?? slug}<span className="text-[11px] font-normal text-slate-500">{fmtDate(n.updated)}</span></p>
                        <p className="mt-1 line-clamp-3 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{n.text}</p>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="mt-2 text-sm text-slate-500">Belum ada catatan. Tulis temuanmu di bagian Lab Notebook pada tiap simulasi.</p>}
          </section>

          {/* reset */}
          <section className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 p-5 dark:border-rose-500/30">
            <div><p className="font-bold">Hapus semua progres</p><p className="text-sm text-slate-500">Riwayat, langkah, skor, waktu, dan catatan akan dihapus permanen dari perangkat ini.</p></div>
            {confirmReset ? (
              <div className="flex gap-2">
                <button type="button" onClick={() => setConfirmReset(false)} className="btn-ghost px-4 py-2">Batal</button>
                <button type="button" onClick={() => { p.resetAll(); setConfirmReset(false); }} className="btn bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"><Trash2 size={16} /> Ya, hapus</button>
              </div>
            ) : <button type="button" onClick={() => setConfirmReset(true)} className="btn border border-rose-300 px-4 py-2 text-rose-600 hover:bg-rose-50 dark:border-rose-500/40 dark:hover:bg-rose-500/10"><Trash2 size={16} /> Hapus progres</button>}
          </section>
        </>
      )}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { BarChart3, Dices, Eye, LineChart as ChartIcon, Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import Segmented from '../../components/sim/Segmented';
import Insight from '../../components/sim/Insight';
import LineChart from '../../components/sim/LineChart';
import { fmtID } from '../../utils/path';
import { pressable } from '../../utils/a11y';

type Mode = 'koin' | 'dadu' | 'duadadu';
export const OUTCOMES: Record<Mode, { labels: string[]; probs: number[] }> = {
  koin: { labels: ['Angka', 'Gambar'], probs: [0.5, 0.5] },
  dadu: { labels: ['1', '2', '3', '4', '5', '6'], probs: Array(6).fill(1 / 6) },
  duadadu: { labels: Array.from({ length: 11 }, (_, i) => String(i + 2)), probs: Array.from({ length: 11 }, (_, i) => (6 - Math.abs(i - 5)) / 36) },
};
const DEFAULT_EVENT: Record<Mode, number> = { koin: 0, dadu: 5, duadadu: 5 };

const throwOnce = (mode: Mode): { idx: number; faces: number[] } => {
  if (mode === 'koin') { const i = Math.random() < 0.5 ? 0 : 1; return { idx: i, faces: [i] }; }
  const a = 1 + Math.floor(Math.random() * 6);
  if (mode === 'dadu') return { idx: a - 1, faces: [a] };
  const b = 1 + Math.floor(Math.random() * 6);
  return { idx: a + b - 2, faces: [a, b] };
};

const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
function Die({ v, x, spin }: { v: number; x: number; spin: boolean }) {
  return (
    <g transform={`translate(${x} 90) rotate(${spin ? (v * 37) % 30 - 15 : 0})`} style={{ transition: 'transform 0.2s' }}>
      <rect x="-48" y="-48" width="96" height="96" rx="18" className="fill-white stroke-ink-900 dark:fill-slate-100" strokeWidth="3" />
      {PIPS[v].map(([a, b], i) => <circle key={i} cx={a * 24} cy={b * 24} r="9" className="fill-ink-900" />)}
    </g>
  );
}

export default function Peluang() {
  const [mode, setMode] = useState<Mode>('koin');
  const [counts, setCounts] = useState<number[]>([0, 0]);
  const [n, setN] = useState(0);
  const [event, setEvent] = useState(0);
  const [conv, setConv] = useState<{ x: number; y: number }[]>([]);
  const [last, setLast] = useState<number[] | null>(null);
  const [auto, setAuto] = useState(false);
  const state = useRef({ counts: [0, 0], n: 0, conv: [] as { x: number; y: number }[] });

  const O = OUTCOMES[mode];
  const reset = (m: Mode = mode) => {
    const k = OUTCOMES[m].labels.length;
    state.current = { counts: Array(k).fill(0), n: 0, conv: [] };
    setCounts(Array(k).fill(0)); setN(0); setConv([]); setLast(null); setAuto(false);
  };
  useEffect(() => { reset(mode); setEvent(DEFAULT_EVENT[mode]); }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const roll = (times: number) => {
    const s = state.current;
    let faces: number[] = [];
    for (let i = 0; i < times; i++) {
      const r = throwOnce(mode);
      s.counts[r.idx]++; s.n++; faces = r.faces;
      // simpan titik konvergensi: rapat di awal, jarang di akhir
      if (s.n <= 100 || s.n % Math.ceil(s.n / 100) === 0) s.conv.push({ x: s.n, y: s.counts[event] / s.n });
    }
    setCounts([...s.counts]); setN(s.n); setConv([...s.conv]); setLast(faces);
  };

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => roll(state.current.n < 100 ? 1 : 10), 60);
    return () => clearInterval(id);
  }); // dijalankan ulang tiap render agar memakai state terbaru

  // konvergensi dihitung ulang bila kejadian yang dipantau diganti
  const changeEvent = (i: number) => { setEvent(i); state.current.conv = []; setConv([]); };

  const rel = counts.map((c) => (n ? c / n : 0));
  const p = O.probs[event];
  const fh = p * n;
  const err = n ? Math.abs(rel[event] - p) : 0;
  const maxBar = Math.max(...O.probs, ...rel) * 1.15;
  const BW = 560 / O.labels.length;

  const insight = useMemo(() => {
    if (n === 0) return 'Belum ada lemparan. Coba lempar 10 kali dulu, lalu bandingkan dengan 1.000 kali.';
    if (n < 50) return `Dengan hanya ${n} lemparan, frekuensi relatif "${O.labels[event]}" (${(rel[event] * 100).toFixed(1)}%) masih bisa jauh dari peluang teoretisnya (${(p * 100).toFixed(1)}%). Itu wajar!`;
    return `Setelah ${fmtID(n)} lemparan, selisih frekuensi relatif dengan peluang teoretis tinggal ${(err * 100).toFixed(2)} poin persen. Inilah hukum bilangan besar.`;
  }, [n, event, rel, p, err, O.labels]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5 lg:col-start-1 lg:row-start-1">
        <Panel title="Hasil Lemparan" icon={<Eye size={16} />} actions={<span className="font-mono text-xs text-slate-500">n = {fmtID(n)}</span>}>
          <svg viewBox="0 0 640 200" className="w-full rounded-xl bg-paper dark:bg-ink-950" role="img" aria-label={last ? `Lemparan terakhir: ${mode === 'koin' ? O.labels[last[0]] : last.join(' dan ')}` : 'Belum ada lemparan'}>
            {!last && <text x="320" y="96" textAnchor="middle" className="fill-slate-500 text-[15px]">Tekan tombol lempar untuk mulai</text>}
            {last && mode === 'koin' && (
              <g transform="translate(320 86)">
                <circle r="62" fill={last[0] === 0 ? '#f59e0b' : '#eab308'} stroke="#b45309" strokeWidth="5" />
                <circle r="48" fill="none" stroke="#b45309" strokeWidth="2" strokeDasharray="4 4" />
                <text y="12" textAnchor="middle" className="fill-amber-900 text-[34px] font-extrabold">{last[0] === 0 ? '500' : '★'}</text>
                <text y="94" textAnchor="middle" className="fill-ink-900 text-[13px] font-bold dark:fill-white">{O.labels[last[0]]}</text>
              </g>
            )}
            {last && mode !== 'koin' && last.map((v, i) => <Die key={i} v={v} x={last.length === 1 ? 320 : 250 + i * 140} spin={auto} />)}
            {last && mode === 'duadadu' && <text x="320" y="186" textAnchor="middle" className="fill-ink-900 text-[13px] font-bold dark:fill-white">Jumlah = {last[0] + last[1]}</text>}
          </svg>
          <div className="mt-4"><Readout items={[['Banyak lemparan', fmtID(n)], [`Muncul "${O.labels[event]}"`, fmtID(counts[event] ?? 0)], ['Frekuensi harapan', fh.toFixed(1)], ['Frek. relatif', `${((rel[event] ?? 0) * 100).toFixed(2)}%`], ['Peluang teoretis', `${(p * 100).toFixed(2)}%`], ['Selisih', `${(err * 100).toFixed(2)}%`]]} /></div>
        </Panel>
        <Panel title="Sebaran Hasil" icon={<BarChart3 size={16} />}>
          <svg viewBox="0 0 640 260" className="w-full" role="group" aria-label="Diagram batang frekuensi relatif dibanding peluang teoretis">
            {[0, 0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1="50" x2="620" y1={220 - f * 200} y2={220 - f * 200} className="stroke-surface-line dark:stroke-ink-600" />)}
            {[0, 0.5, 1].map((f) => <text key={f} x="44" y={224 - f * 200} textAnchor="end" className="fill-slate-500 text-[10px]">{((f * maxBar) * 100).toFixed(0)}%</text>)}
            {O.labels.map((l, i) => {
              const x = 56 + i * BW;
              const hRel = (rel[i] / maxBar) * 200, hTh = (O.probs[i] / maxBar) * 200;
              return (
                <g key={l} className="cursor-pointer" {...pressable(() => changeEvent(i), `Pantau hasil ${l}: frekuensi relatif ${(rel[i] * 100).toFixed(1)} persen, peluang teoretis ${(O.probs[i] * 100).toFixed(1)} persen`, { pressed: i === event })}>
                  <rect x={x + BW * 0.15} y={220 - hRel} width={BW * 0.7} height={hRel} rx="4" fill={i === event ? '#2E6F40' : '#80b991'} style={{ transition: 'all 0.25s' }} />
                  <line x1={x + BW * 0.08} x2={x + BW * 0.92} y1={220 - hTh} y2={220 - hTh} stroke="#e11d48" strokeWidth="3" />
                  <text x={x + BW / 2} y="240" textAnchor="middle" className={`text-[12px] ${i === event ? 'fill-brand-700 font-bold dark:fill-leaf-300' : 'fill-slate-500'}`}>{l}</text>
                </g>
              );
            })}
          </svg>
          <div className="mt-1 flex flex-wrap gap-4 text-xs"><span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-brand-600" />Frekuensi relatif (hasil percobaan)</span><span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 bg-rose-600" />Peluang teoretis</span><span className="text-slate-500">Klik batang untuk memilih kejadian yang dipantau.</span></div>
        </Panel>
        <Insight>{insight}</Insight>
      </div>

      <aside className="space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Segmented label="Percobaan" value={mode} onChange={setMode} options={[{ id: 'koin', label: 'Koin' }, { id: 'dadu', label: 'Dadu' }, { id: 'duadadu', label: '2 Dadu' }]} />
            <div>
              <label htmlFor="ev" className="text-sm font-semibold">Kejadian yang dipantau</label>
              <select id="ev" value={event} onChange={(e) => changeEvent(Number(e.target.value))} className="mt-2 w-full rounded-lg border border-surface-line bg-paper px-3 py-2 text-sm dark:border-ink-600 dark:bg-ink-950">
                {O.labels.map((l, i) => <option key={l} value={i}>{mode === 'duadadu' ? `Jumlah mata = ${l}` : mode === 'dadu' ? `Mata dadu ${l}` : l} (P = {mode === 'koin' ? '1/2' : mode === 'dadu' ? '1/6' : `${6 - Math.abs(i - 5)}/36`})</option>)}
              </select>
            </div>
            <div>
              <p className="text-sm font-semibold">Lempar</p>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {[1, 10, 100, 1000].map((k) => <button key={k} type="button" onClick={() => roll(k)} className="rounded-lg bg-paper px-1 py-2 text-xs font-bold hover:bg-brand-50 dark:bg-ink-950 dark:hover:bg-ink-700">×{fmtID(k)}</button>)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setAuto((a) => !a)} className="btn-primary">{auto ? <><Pause size={16} /> Jeda</> : <><Play size={16} /> Otomatis</>}</button>
              <button type="button" onClick={() => reset()} className="btn-ghost"><RotateCcw size={16} /> Reset</button>
            </div>
            <p className="flex items-start gap-1.5 text-[11px] text-slate-500"><Dices size={14} className="shrink-0" /> Setiap lemparan memakai bilangan acak dari browser, jadi hasilmu akan berbeda dengan teman.</p>
          </div>
        </Panel>
      </aside>

      <Panel className="lg:col-start-1 lg:row-start-2" title="Konvergensi Frekuensi Relatif" icon={<ChartIcon size={16} />}>
        <LineChart xLabel="banyak lemparan" yLabel={`frek. relatif "${O.labels[event]}"`} xMax={Math.max(10, n)} yMin={0} yMax={Math.min(1, Math.max(p * 2.2, 0.2))}
          series={[{ name: 'Frekuensi relatif', color: '#2E6F40', points: conv }, { name: 'Peluang teoretis', color: '#e11d48', points: [{ x: 0, y: p }, { x: Math.max(10, n), y: p }] }]} />
        <p className="mt-2 text-xs text-slate-500">Garis hijau bergoyang liar di awal lalu makin tenang mendekati garis merah saat lemparan bertambah.</p>
      </Panel>
    </div>
  );
}

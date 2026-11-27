import { useEffect, useMemo, useState } from 'react';
import { Beaker, Droplets, Eye, LineChart as ChartIcon, RotateCcw, SlidersHorizontal } from 'lucide-react';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import Segmented from '../../components/sim/Segmented';
import Insight from '../../components/sim/Insight';
import LineChart from '../../components/sim/LineChart';

// konsentrasi efektif ion (mol/L), disederhanakan agar pH mendekati nilai sehari-hari
const SUBS = [
  { id: 'hcl', name: 'HCl encer', h: 0.1, color: '#fca5a5', kind: 'asam kuat' },
  { id: 'lemon', name: 'Jus lemon', h: 0.008, color: '#fde047', kind: 'asam' },
  { id: 'cuka', name: 'Cuka', h: 0.004, color: '#fef3c7', kind: 'asam' },
  { id: 'air', name: 'Air murni', h: 0, color: '#bae6fd', kind: 'netral' },
  { id: 'sodakue', name: 'Soda kue', h: -0.00005, color: '#f1f5f9', kind: 'basa lemah' },
  { id: 'sabun', name: 'Air sabun', h: -0.002, color: '#e0f2fe', kind: 'basa' },
  { id: 'naoh', name: 'NaOH encer', h: -0.1, color: '#ddd6fe', kind: 'basa kuat' },
] as const;
type Ind = 'universal' | 'kubis' | 'pp' | 'lakmus' | 'none';
const MAX_V = 500, START_V = 100;

/** pH dari kelebihan mol H⁺ (negatif = kelebihan OH⁻), memperhitungkan ionisasi air. */
export const phOf = (nH: number, vL: number) => {
  const c = nH / vL;
  const h = c / 2 + Math.sqrt((c * c) / 4 + 1e-14);
  return -Math.log10(h);
};

const lerpHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
};
const ramp = (stops: [number, string][], x: number) => {
  if (x <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) if (x <= stops[i][0]) return lerpHex(stops[i - 1][1], stops[i][1], (x - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]));
  return stops[stops.length - 1][1];
};
const UNIVERSAL: [number, string][] = [[0, '#dc2626'], [2, '#f97316'], [4, '#facc15'], [6, '#a3e635'], [7, '#22c55e'], [8, '#14b8a6'], [10, '#3b82f6'], [12, '#6366f1'], [14, '#7e22ce']];
const KUBIS: [number, string][] = [[1, '#e11d48'], [3, '#ec4899'], [5, '#a855f7'], [7, '#7c3aed'], [8, '#3b82f6'], [10, '#14b8a6'], [12, '#22c55e'], [13.5, '#eab308']];
export const indicatorColor = (ind: Ind, ph: number) => {
  switch (ind) {
    case 'universal': return ramp(UNIVERSAL, ph);
    case 'kubis': return ramp(KUBIS, ph);
    case 'pp': return ph < 8.2 ? '#e0f2fe' : ramp([[8.2, '#fbcfe8'], [10, '#ec4899'], [12, '#be185d']], ph);
    case 'lakmus': return ramp([[4.5, '#dc2626'], [6.5, '#9333ea'], [8.3, '#2563eb']], ph);
    default: return '#bae6fd';
  }
};
const IND_INFO: Record<Ind, string> = {
  universal: 'Indikator universal berubah bertahap dari merah (asam kuat) ke ungu (basa kuat).',
  kubis: 'Ekstrak kubis ungu mengandung antosianin: merah di asam, ungu di netral, hijau-kuning di basa.',
  pp: 'Fenolftalein tidak berwarna di asam dan netral, lalu menjadi merah muda di atas pH 8,2.',
  lakmus: 'Lakmus merah di asam (pH < 4,5) dan biru di basa (pH > 8,3).',
  none: 'Tanpa indikator, larutan tampak bening sehingga pH tidak terlihat oleh mata.',
};

export default function SkalaPH() {
  const [nH, setNH] = useState(0); // mol H⁺ berlebih
  const [vol, setVol] = useState(START_V); // mL
  const [added, setAdded] = useState(0);
  const [ind, setInd] = useState<Ind>('kubis');
  const [log, setLog] = useState<{ x: number; y: number }[]>([{ x: 0, y: 7 }]);
  const [last, setLast] = useState<string | null>(null);
  const [drop, setDrop] = useState<{ color: string; key: number } | null>(null);

  const ph = useMemo(() => phOf(nH, vol / 1000), [nH, vol]);
  const color = indicatorColor(ind, ph);
  const full = vol >= MAX_V;

  const add = (id: string, ml: number) => {
    const s = SUBS.find((x) => x.id === id)!;
    const real = Math.min(ml, MAX_V - vol);
    if (real <= 0) return;
    const nn = nH + s.h * (real / 1000), vv = vol + real, aa = added + real;
    setNH(nn); setVol(vv); setAdded(aa); setLast(s.name);
    setLog((l) => [...l, { x: aa, y: phOf(nn, vv / 1000) }]);
    setDrop({ color: s.color, key: Date.now() });
  };
  useEffect(() => { if (!drop) return; const t = setTimeout(() => setDrop(null), 600); return () => clearTimeout(t); }, [drop]);
  const reset = () => { setNH(0); setVol(START_V); setAdded(0); setLog([{ x: 0, y: 7 }]); setLast(null); };

  const h = 10 ** -ph, oh = 10 ** -(14 - ph);
  const sifat = ph < 6.5 ? 'Asam' : ph > 7.5 ? 'Basa' : 'Netral';
  const level = 330 - (vol / MAX_V) * 250;
  const insight = !last
    ? 'Gelas berisi 100 mL air murni dengan pH 7. Teteskan zat dari panel kontrol untuk mengubah pH-nya.'
    : sifat === 'Netral' && log.length > 2
      ? 'Larutan netral! Ion H⁺ dari asam dan ion OH⁻ dari basa saling bereaksi membentuk air (H⁺ + OH⁻ → H₂O).'
      : `Setelah menambah ${last}, pH menjadi ${ph.toFixed(2)} (${sifat.toLowerCase()}). Konsentrasi H⁺ sekarang sekitar ${Math.round(h / 1e-7 >= 1 ? h / 1e-7 : 1e-7 / h).toLocaleString('id-ID')} kali ${h >= 1e-7 ? 'lebih tinggi' : 'lebih rendah'} daripada air murni.`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5 lg:col-start-1 lg:row-start-1">
        <Panel title="Gelas Kimia" icon={<Eye size={16} />} actions={<span className="font-mono text-xs text-slate-500">{vol} mL</span>}>
          <div className="grid gap-5 md:grid-cols-[1fr_200px]">
            <svg viewBox="0 0 400 360" className="w-full rounded-xl bg-paper dark:bg-ink-950" role="img" aria-label={`Larutan ${vol} mililiter dengan pH ${ph.toFixed(2)}, bersifat ${sifat.toLowerCase()}.`}>
              {/* pipet & tetesan */}
              <rect x="186" y="6" width="28" height="40" rx="6" className="fill-slate-300 dark:fill-slate-600" />
              <path d="M192 46 L200 70 L208 46 Z" className="fill-slate-300 dark:fill-slate-600" />
              {drop && <circle key={drop.key} cx="200" cy="80" r="7" fill={drop.color} stroke="#64748b" strokeWidth="1" className="animate-[ph-drop_0.6s_ease-in_forwards]" />}
              {/* gelas */}
              <path d={`M110 80 L110 ${level} L290 ${level} L290 80`} fill="none" />
              <path d={`M112 ${level} L288 ${level} L288 320 Q288 332 276 332 L124 332 Q112 332 112 320 Z`} fill={color} opacity="0.88" style={{ transition: 'fill 0.5s, d 0.4s' }} />
              <ellipse cx="200" cy={level} rx="88" ry="5" fill="white" opacity="0.35" />
              <path d="M108 70 L108 322 Q108 336 124 336 L276 336 Q292 336 292 322 L292 70" fill="none" className="stroke-slate-500 dark:stroke-slate-300" strokeWidth="3" />
              {[100, 200, 300, 400, 500].map((m) => { const y = 330 - (m / MAX_V) * 250; return <g key={m}><line x1="292" x2="304" y1={y} y2={y} className="stroke-slate-400" /><text x="308" y={y + 4} className="fill-slate-500 text-[10px]">{m}</text></g>; })}
              <text x="200" y="300" textAnchor="middle" className="fill-ink-900/80 text-[28px] font-extrabold">pH {ph.toFixed(1)}</text>
            </svg>
            <div className="space-y-3">
              <div className="rounded-xl bg-paper p-3 text-center dark:bg-ink-950">
                <p className="text-xs text-slate-500">pH meter</p>
                <p className="font-mono text-3xl font-extrabold">{ph.toFixed(2)}</p>
                <p className={`text-sm font-bold ${sifat === 'Asam' ? 'text-rose-600' : sifat === 'Basa' ? 'text-indigo-600' : 'text-emerald-600'}`}>{sifat}</p>
              </div>
              <div>
                <div className="relative h-4 rounded-full" style={{ background: `linear-gradient(to right, ${UNIVERSAL.map(([p, c]) => `${c} ${(p / 14) * 100}%`).join(',')})` }}>
                  <div className="absolute -top-1.5 h-7 w-1.5 -translate-x-1/2 rounded bg-ink-900 shadow dark:bg-white" style={{ left: `${(Math.min(14, Math.max(0, ph)) / 14) * 100}%`, transition: 'left 0.4s' }} />
                </div>
                <div className="mt-1 flex justify-between text-[10px] text-slate-500"><span>0 asam</span><span>7</span><span>basa 14</span></div>
              </div>
              <div className="space-y-1.5 text-xs">
                <p className="font-semibold">Konsentrasi ion (mol/L)</p>
                {([['H⁺', h, '#e11d48'], ['OH⁻', oh, '#4f46e5']] as const).map(([k, v, c]) => (
                  <div key={k}>
                    <div className="flex justify-between font-mono"><span>{k}</span><span>{v.toExponential(1)}</span></div>
                    <div className="h-2 rounded-full bg-paper dark:bg-ink-950"><div className="h-full rounded-full" style={{ width: `${Math.max(2, ((Math.log10(v) + 14) / 14) * 100)}%`, background: c, transition: 'width 0.4s' }} /></div>
                  </div>
                ))}
                <p className="text-[10px] text-slate-500">Panjang batang memakai skala logaritmik, sama seperti skala pH.</p>
              </div>
            </div>
          </div>
          <style>{'@keyframes ph-drop{from{transform:translateY(0);opacity:1}to{transform:translateY(190px);opacity:0}}'}</style>
          <div className="mt-4"><Readout items={[['Volume', `${vol} mL`], ['Zat ditambahkan', `${added} mL`], ['pOH', (14 - ph).toFixed(2)]]} /></div>
        </Panel>
        <Insight>{insight}</Insight>
      </div>

      <aside className="space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-4">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold"><Droplets size={14} /> Teteskan zat</p>
              <ul className="mt-2 space-y-1.5">
                {SUBS.map((s) => (
                  <li key={s.id} className="flex items-center gap-2 rounded-xl bg-paper p-1.5 pl-2 dark:bg-ink-950">
                    <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300" style={{ background: s.color }} />
                    <span className="flex-1 text-sm leading-tight">{s.name}<span className="block text-[10px] text-slate-500">{s.kind}</span></span>
                    <button type="button" disabled={full} onClick={() => add(s.id, 1)} className="rounded-lg bg-surface px-2 py-1 text-xs font-semibold hover:bg-brand-50 disabled:opacity-40 dark:bg-ink-800" aria-label={`Tambah 1 mL ${s.name}`}>+1 mL</button>
                    <button type="button" disabled={full} onClick={() => add(s.id, 10)} className="rounded-lg bg-surface px-2 py-1 text-xs font-semibold hover:bg-brand-50 disabled:opacity-40 dark:bg-ink-800" aria-label={`Tambah 10 mL ${s.name}`}>+10</button>
                  </li>
                ))}
              </ul>
              {full && <p className="mt-2 text-xs font-semibold text-rose-600">Gelas penuh. Kosongkan untuk memulai lagi.</p>}
            </div>
            <Segmented label="Indikator" value={ind} onChange={setInd} cols={3} options={[{ id: 'kubis', label: 'Kubis ungu' }, { id: 'universal', label: 'Universal' }, { id: 'pp', label: 'Fenolftalein' }, { id: 'lakmus', label: 'Lakmus' }, { id: 'none', label: 'Tanpa' }]} />
            <p className="text-xs text-slate-500">{IND_INFO[ind]}</p>
            <button type="button" onClick={reset} className="btn-ghost w-full"><RotateCcw size={16} /> Kosongkan gelas</button>
            <p className="text-[11px] text-slate-500">Konsentrasi zat disederhanakan agar pH-nya mirip bahan sehari-hari.</p>
          </div>
        </Panel>
      </aside>

      <Panel className="lg:col-start-1 lg:row-start-2" title="Kurva pH" icon={<ChartIcon size={16} />}>
        <LineChart xLabel="volume zat ditambahkan (mL)" yLabel="pH" xMax={Math.max(10, added)} yMin={0} yMax={14}
          series={[{ name: 'pH larutan', color: '#7c3aed', points: log }, { name: 'Netral (pH 7)', color: '#94a3b8', points: [{ x: 0, y: 7 }, { x: Math.max(10, added), y: 7 }] }]} />
        <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500"><Beaker size={12} /> Saat asam dinetralkan basa, pH melonjak tajam di dekat titik netral. Kurva seperti ini disebut kurva titrasi.</p>
      </Panel>
    </div>
  );
}

import { useRef, useState } from 'react';
import { Eye, Gauge, LineChart as ChartIcon, Pause, Play, RotateCcw, SlidersHorizontal, Target } from 'lucide-react';
import Slider from '../../components/sim/Slider';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import Insight from '../../components/sim/Insight';
import LineChart from '../../components/sim/LineChart';
import { useAnimationFrame } from '../../hooks/useAnimationFrame';

export interface Eco { alpha: number; beta: number; delta: number; gamma: number; K: number }
type Pop = [number, number]; // [mangsa, predator]

/** Lotka–Volterra dengan batas makanan (daya dukung K) untuk mangsa. */
export const deriv = ([M, P]: Pop, e: Eco): Pop => [e.alpha * M * (1 - M / e.K) - e.beta * M * P, e.delta * M * P - e.gamma * P];
export function rk4(y: Pop, e: Eco, h: number): Pop {
  const add = (a: Pop, b: Pop, k: number): Pop => [a[0] + b[0] * k, a[1] + b[1] * k];
  const k1 = deriv(y, e), k2 = deriv(add(y, k1, h / 2), e), k3 = deriv(add(y, k2, h / 2), e), k4 = deriv(add(y, k3, h), e);
  return [y[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), y[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
}
export const equilibrium = (e: Eco): Pop => { const M = e.gamma / e.delta; return M >= e.K ? [e.K, 0] : [M, (e.alpha / e.beta) * (1 - M / e.K)]; };

const VW = 800, VH = 320, MAX_ICONS = 70, MONTHS_PER_SEC = 2.5;
const PREY = '#d97706', PRED = '#b91c1c';
interface Agent { x: number; y: number; vx: number; vy: number }
const spawn = (): Agent => ({ x: 30 + Math.random() * (VW - 60), y: 30 + Math.random() * (VH - 60), vx: (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40 });
const syncAgents = (arr: Agent[], n: number) => { while (arr.length < n) arr.push(spawn()); arr.length = n; };
const GRASS = Array.from({ length: 60 }, (_, i) => ({ x: 20 + ((i * 131.7) % (VW - 40)), y: 20 + ((i * 71.3) % (VH - 40)) }));

const START: Pop = [60, 12];
export default function SimulatorEkosistem() {
  const [eco, setEco] = useState<Eco>({ alpha: 0.8, beta: 0.02, delta: 0.01, gamma: 0.6, K: 300 });
  const [running, setRunning] = useState(false);
  const sim = useRef({ t: 0, y: START as Pop, hist: [{ t: 0, M: START[0], P: START[1] }], next: 0.1, prey: [] as Agent[], pred: [] as Agent[] });
  const [, setFrame] = useState(0);
  const set = (k: keyof Eco) => (v: number) => setEco((e) => ({ ...e, [k]: v }));

  const tick = (dt: number) => {
    const s = sim.current;
    let months = dt * MONTHS_PER_SEC;
    while (months > 1e-9) {
      const h = Math.min(0.02, months);
      s.y = rk4(s.y, eco, h);
      if (s.y[0] < 0.5) s.y[0] = 0;
      if (s.y[1] < 0.5) s.y[1] = 0;
      s.t += h; months -= h;
      if (s.t >= s.next) { s.next += 0.1; s.hist.push({ t: s.t, M: s.y[0], P: s.y[1] }); if (s.hist.length > 2400) s.hist.shift(); }
    }
    // gerak acak hewan
    for (const a of [...s.prey, ...s.pred]) {
      a.vx += (Math.random() - 0.5) * 80 * dt; a.vy += (Math.random() - 0.5) * 80 * dt;
      a.vx = Math.max(-45, Math.min(45, a.vx)); a.vy = Math.max(-45, Math.min(45, a.vy));
      a.x += a.vx * dt; a.y += a.vy * dt;
      if (a.x < 16 || a.x > VW - 16) a.vx *= -1;
      if (a.y < 16 || a.y > VH - 16) a.vy *= -1;
      a.x = Math.max(16, Math.min(VW - 16, a.x)); a.y = Math.max(16, Math.min(VH - 16, a.y));
    }
    setFrame((f) => f + 1);
  };
  useAnimationFrame(tick, running);

  const s = sim.current;
  const [M, P] = s.y;
  const per = Math.max(1, Math.ceil(Math.max(M, P * 3) / MAX_ICONS));
  syncAgents(s.prey, Math.min(MAX_ICONS, Math.round(M / per)));
  syncAgents(s.pred, Math.min(MAX_ICONS, Math.round(P / per)));
  const eq = equilibrium(eco);

  const nudge = (dm: number, dp: number, mul = 1) => { s.y = [Math.max(0, s.y[0] * mul + dm), Math.max(0, s.y[1] + dp)]; s.hist.push({ t: s.t, M: s.y[0], P: s.y[1] }); setFrame((f) => f + 1); };
  const reset = () => { sim.current = { t: 0, y: [...START] as Pop, hist: [{ t: 0, M: START[0], P: START[1] }], next: 0.1, prey: [], pred: [] }; setRunning(false); setFrame((f) => f + 1); };

  const recent = s.hist.slice(-120);
  const swing = recent.length > 20 ? Math.max(...recent.map((h) => h.M)) - Math.min(...recent.map((h) => h.M)) : Infinity;
  const insight = M === 0 && P === 0 ? 'Kedua populasi punah. Ekosistem runtuh.'
    : P === 0 ? `Predator punah! Tanpa pemangsa, mangsa berkembang sampai dibatasi makanan (sekitar ${eco.K} ekor).`
      : M === 0 ? 'Mangsa habis dimakan, sehingga predator kehilangan sumber makanan dan akan ikut punah.'
        : s.t < 2 ? 'Tekan Jalankan dan amati: populasi mangsa naik lebih dulu, lalu predator menyusul.'
          : swing < 1.5 ? `Populasi hampir stabil di sekitar ${M.toFixed(0)} mangsa dan ${P.toFixed(0)} predator. Kelahiran dan kematian sudah seimbang.`
            : `Siklus naik-turun terjadi karena predator bereaksi terlambat terhadap jumlah mangsa. Titik setimbang ada di ${eq[0].toFixed(0)} mangsa dan ${eq[1].toFixed(0)} predator.`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5 lg:col-start-1 lg:row-start-1">
        <Panel title="Padang Rumput" icon={<Eye size={16} />} actions={<span className="font-mono text-xs text-slate-500">bulan ke-{s.t.toFixed(1)}</span>}>
          <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full rounded-xl" role="img" aria-label={`Ekosistem dengan ${M.toFixed(0)} kelinci dan ${P.toFixed(0)} rubah pada bulan ke-${s.t.toFixed(0)}.`}>
            <rect width={VW} height={VH} rx="12" fill={`hsl(${70 + Math.min(40, eco.K / 12)}, 45%, ${62 - Math.min(18, eco.K / 30)}%)`} />
            {GRASS.slice(0, Math.round((eco.K / 500) * 60)).map((g, i) => (
              <path key={i} d={`M${g.x - 6} ${g.y + 6} Q${g.x - 4} ${g.y - 4} ${g.x - 2} ${g.y + 6} M${g.x} ${g.y + 6} Q${g.x} ${g.y - 8} ${g.x + 1} ${g.y + 6} M${g.x + 3} ${g.y + 6} Q${g.x + 5} ${g.y - 3} ${g.x + 7} ${g.y + 6}`} stroke="#166534" strokeWidth="2" fill="none" opacity={Math.max(0.25, 1 - M / eco.K)} />
            ))}
            {s.prey.map((a, i) => (
              <g key={`m${i}`} transform={`translate(${a.x} ${a.y})`}>
                <ellipse cx="-3" cy="-9" rx="2.5" ry="6" fill="#fef3c7" stroke={PREY} strokeWidth="1" />
                <ellipse cx="3" cy="-9" rx="2.5" ry="6" fill="#fef3c7" stroke={PREY} strokeWidth="1" />
                <circle r="7" fill="#fef3c7" stroke={PREY} strokeWidth="1.5" />
              </g>
            ))}
            {s.pred.map((a, i) => (
              <g key={`p${i}`} transform={`translate(${a.x} ${a.y})`}>
                <path d="M-9,-6 L-6,-14 L-2,-7 L2,-7 L6,-14 L9,-6 L0,9 Z" fill="#f97316" stroke={PRED} strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M-3,1 L0,9 L3,1 Z" fill="white" />
              </g>
            ))}
            <g>
              <rect x="10" y="10" width="190" height="52" rx="10" fill="white" opacity="0.85" />
              <circle cx="28" cy="27" r="6" fill="#fef3c7" stroke={PREY} strokeWidth="1.5" /><text x="42" y="31" className="fill-ink-900 text-[12px] font-bold">Kelinci (mangsa): {M.toFixed(0)}</text>
              <path d="M22,42 L24,36 L27,41 L29,41 L32,36 L34,42 L28,52 Z" fill="#f97316" stroke={PRED} /><text x="42" y="50" className="fill-ink-900 text-[12px] font-bold">Rubah (predator): {P.toFixed(0)}</text>
            </g>
            {per > 1 && <text x={VW - 12} y={VH - 12} textAnchor="end" className="fill-ink-900 text-[11px] font-semibold">1 ikon ≈ {per} ekor</text>}
          </svg>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => nudge(0, 10)} className="btn-ghost px-3 py-2 text-xs">+10 rubah</button>
            <button type="button" onClick={() => nudge(30, 0)} className="btn-ghost px-3 py-2 text-xs">+30 kelinci</button>
            <button type="button" onClick={() => nudge(0, 0, 0.5)} className="btn-ghost px-3 py-2 text-xs">Wabah: kelinci −50%</button>
            <button type="button" onClick={() => { s.y = [...eq] as Pop; nudge(0, 0); }} className="btn-ghost px-3 py-2 text-xs"><Target size={14} /> Atur ke titik setimbang</button>
          </div>
        </Panel>
        <Insight>{insight}</Insight>
      </div>

      <aside className="space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Slider label="Ketersediaan makanan (K)" value={eco.K} min={50} max={500} step={10} unit="ekor" onChange={set('K')} />
            <Slider label="Laju kelahiran kelinci (α)" value={eco.alpha} min={0.1} max={1.5} step={0.05} decimals={2} onChange={set('alpha')} />
            <Slider label="Laju pemangsaan (β)" value={eco.beta} min={0.005} max={0.05} step={0.001} decimals={3} onChange={set('beta')} />
            <Slider label="Efisiensi rubah (δ)" value={eco.delta} min={0.002} max={0.03} step={0.001} decimals={3} onChange={set('delta')} />
            <Slider label="Laju kematian rubah (γ)" value={eco.gamma} min={0.1} max={1.5} step={0.05} decimals={2} onChange={set('gamma')} />
            <p className="text-[11px] text-slate-500">Parameter bisa diubah saat simulasi berjalan. Satuan waktu: bulan.</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setRunning((r) => !r)} className="btn-primary">{running ? <><Pause size={16} /> Jeda</> : <><Play size={16} /> Jalankan</>}</button>
              <button type="button" onClick={reset} className="btn-ghost"><RotateCcw size={16} /> Reset</button>
            </div>
          </div>
        </Panel>
        <Panel title="Kondisi Ekosistem" icon={<Gauge size={16} />}>
          <Readout items={[['Kelinci', M.toFixed(0)], ['Rubah', P.toFixed(0)], ['Rasio', P > 0 ? `${(M / P).toFixed(1)} : 1` : '—'], ['Setimbang M*', eq[0].toFixed(0)], ['Setimbang P*', eq[1].toFixed(0)], ['Waktu', `${s.t.toFixed(1)} bln`]]} />
        </Panel>
      </aside>

      <Panel className="lg:col-start-1 lg:row-start-2" title="Grafik Populasi" icon={<ChartIcon size={16} />}>
        <div className="grid gap-4 md:grid-cols-2">
          <LineChart xLabel="waktu (bulan)" yLabel="jumlah individu" xMax={Math.max(10, s.t)} yMin={0}
            series={[{ name: 'Kelinci', color: PREY, points: s.hist.map((h) => ({ x: h.t, y: h.M })) }, { name: 'Rubah', color: PRED, points: s.hist.map((h) => ({ x: h.t, y: h.P })) }]} />
          <LineChart xLabel="jumlah kelinci" yLabel="jumlah rubah" yMin={0}
            series={[{ name: 'Lintasan fase', color: '#7c3aed', points: s.hist.map((h) => ({ x: h.M, y: h.P })) }, { name: 'Titik setimbang', color: '#0f172a', points: [{ x: eq[0] - 2, y: eq[1] }, { x: eq[0] + 2, y: eq[1] }] }]} />
        </div>
        <p className="mt-2 text-xs text-slate-500">Grafik kanan (diagram fase) membentuk spiral atau lingkaran mengelilingi titik setimbang.</p>
      </Panel>
    </div>
  );
}

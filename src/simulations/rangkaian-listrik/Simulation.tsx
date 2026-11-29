import { useMemo, useRef, useState } from 'react';
import { Eye, Gauge, LineChart as ChartIcon, Power, SlidersHorizontal } from 'lucide-react';
import Slider from '../../components/sim/Slider';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import Segmented from '../../components/sim/Segmented';
import Toggles from '../../components/sim/Toggles';
import Insight from '../../components/sim/Insight';
import LineChart from '../../components/sim/LineChart';
import { useAnimationFrame } from '../../hooks/useAnimationFrame';
import { pathLength, pointAt, type P } from '../../utils/path';
import { pressable } from '../../utils/a11y';

type Mode = 'seri' | 'paralel';
const VW = 800, VH = 420, BX = 90, TOPY = 80, BOTY = 350, MIDY = 215;
const P_RATED = 12; // lampu dianggap 12 W = terang penuh
const LAMP_COL = ['#f59e0b', '#ef4444', '#8b5cf6'];

export function solve(mode: Mode, V: number, Rs: number[]) {
  if (mode === 'seri') {
    const Rt = Rs.reduce((a, b) => a + b, 0);
    const I = V / Rt;
    return { Rt, I, lamps: Rs.map((R) => ({ R, I, V: I * R, P: I * I * R })) };
  }
  const lamps = Rs.map((R) => ({ R, I: V / R, V, P: (V * V) / R }));
  const I = lamps.reduce((a, l) => a + l.I, 0);
  return { Rt: V / I, I, lamps };
}

function Lamp({ x, y, b, label, broken, side }: { x: number; y: number; b: number; label: string; broken: boolean; side: boolean }) {
  return (
    <g>
      {b > 0.02 && !broken && <circle cx={x} cy={y} r={26 + 34 * b} fill="url(#glow)" opacity={Math.min(1, 0.25 + b)} />}
      <circle cx={x} cy={y} r="22" fill={broken ? '#64748b' : `rgba(253, 224, 71, ${0.15 + 0.85 * Math.min(1, b)})`} className="stroke-ink-900 dark:stroke-slate-200" strokeWidth="2.5" />
      <path d={`M${x - 10} ${y + 8} L${x - 6} ${y - 6} L${x - 2} ${y + 4} L${x + 2} ${y - 6} L${x + 6} ${y + 4} L${x + 10} ${y - 6}`} fill="none" stroke={broken ? '#1e293b' : b > 0.05 ? '#b45309' : '#475569'} strokeWidth="2" />
      {broken && <path d={`M${x - 14} ${y - 14} L${x + 14} ${y + 14} M${x + 14} ${y - 14} L${x - 14} ${y + 14}`} stroke="#e11d48" strokeWidth="3" />}
      <text x={side ? x + 30 : x} y={side ? y - 8 : y + 42} textAnchor={side ? 'start' : 'middle'} className="fill-ink-900 stroke-paper text-[12px] font-bold dark:fill-slate-200 dark:stroke-ink-950" strokeWidth="4" paintOrder="stroke">{label}</text>
    </g>
  );
}

export default function RangkaianListrik() {
  const [mode, setMode] = useState<Mode>('seri');
  const [V, setV] = useState(12);
  const [n, setN] = useState(2);
  const [Rs, setRs] = useState([12, 12, 12]);
  const [on, setOn] = useState(true);
  const [showFlow, setShowFlow] = useState(true);
  const [showVals, setShowVals] = useState(true);
  const [, setFrame] = useState(0);
  const phase = useRef(0);

  const R = Rs.slice(0, n);
  const rKey = R.join();
  const res = useMemo(() => solve(mode, V, rKey.split(',').map(Number)), [mode, V, rKey]);
  const broken = res.lamps.map((l) => l.P > P_RATED * 3); // daya > 36 W → filamen putus
  const anyBrokenSeries = mode === 'seri' && broken.some(Boolean);
  const live = (i: number) => on && !broken[i] && !anyBrokenSeries;
  const I = on ? (mode === 'seri' ? (anyBrokenSeries ? 0 : res.I) : res.lamps.reduce((a, l, i) => a + (broken[i] ? 0 : l.I), 0)) : 0;

  // jalur elektron (konvensi arus: dari kutub + baterai, keluar di atas)
  const SERI_X = [[480], [330, 580], [250, 430, 610]];
  const lampX = (i: number) => (mode === 'seri' ? SERI_X[n - 1][i] : 300 + i * 160);
  const paths: P[][] = useMemo(() => {
    if (mode === 'seri') return [[{ x: BX, y: MIDY - 40 }, { x: BX, y: TOPY }, { x: 710, y: TOPY }, { x: 710, y: BOTY }, { x: BX, y: BOTY }, { x: BX, y: MIDY + 40 }]];
    return Array.from({ length: n }, (_, i) => [{ x: BX, y: MIDY - 40 }, { x: BX, y: TOPY }, { x: 300 + i * 160, y: TOPY }, { x: 300 + i * 160, y: BOTY }, { x: BX, y: BOTY }, { x: BX, y: MIDY + 40 }]);
  }, [mode, n]);

  useAnimationFrame((dt) => { phase.current += dt * 60; setFrame((f) => f + 1); }, on && showFlow && I > 0);

  const dots = paths.flatMap((pts, k) => {
    const cur = mode === 'seri' ? I : live(k) ? res.lamps[k].I : 0;
    if (cur <= 0) return [];
    const total = pathLength(pts);
    const spacing = 34;
    const off = (phase.current * Math.min(6, cur) * 1.2) % spacing;
    return Array.from({ length: Math.floor(total / spacing) }, (_, j) => ({ k, ...pointAt(pts, j * spacing + off, total) }));
  });

  const ohmLine = Array.from({ length: 13 }, (_, i) => ({ x: i * 2, y: (i * 2) / res.Rt }));
  const insight = anyBrokenSeries
    ? 'Satu lampu putus karena dayanya terlalu besar. Di rangkaian seri hanya ada satu jalur, jadi semua lampu ikut padam.'
    : mode === 'paralel' && broken.some(Boolean)
      ? 'Ada lampu yang putus, tapi lampu lain tetap menyala karena tiap cabang paralel punya jalurnya sendiri. Begitulah instalasi listrik rumah bekerja.'
      : !on
        ? 'Saklar terbuka, rangkaian tidak tertutup sehingga arus tidak mengalir.'
        : mode === 'seri'
          ? `Di rangkaian seri arusnya sama di semua lampu (${res.I.toFixed(2)} A), tetapi tegangan terbagi. Makin banyak lampu, makin redup tiap lampu.`
          : `Di rangkaian paralel setiap lampu mendapat tegangan penuh ${V} V, sehingga lebih terang. Hambatan totalnya (${res.Rt.toFixed(2)} Ω) lebih kecil dari hambatan lampu mana pun.`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5 lg:col-start-1 lg:row-start-1">
        <Panel title="Visualisasi" icon={<Eye size={16} />} actions={<span className="font-mono text-xs text-slate-500">I total = {I.toFixed(2)} A</span>}>
          <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full rounded-xl bg-paper dark:bg-ink-950" role="group" aria-label={`Rangkaian ${mode} dengan ${n} lampu, tegangan ${V} volt, arus total ${I.toFixed(2)} ampere.`}>
            <defs>
              <radialGradient id="glow"><stop offset="0%" stopColor="#fde047" stopOpacity="0.9" /><stop offset="100%" stopColor="#fde047" stopOpacity="0" /></radialGradient>
            </defs>
            {/* kabel */}
            <g className="stroke-ink-800 dark:stroke-slate-400" strokeWidth="4" fill="none" strokeLinejoin="round">
              {mode === 'seri' ? (
                <path d={`M${BX} ${MIDY - 40} V${TOPY} H710 V${BOTY} H${BX} V${MIDY + 40}`} />
              ) : (
                <>
                  <path d={`M${BX} ${MIDY - 40} V${TOPY} H${300 + (n - 1) * 160}`} />
                  <path d={`M${BX} ${MIDY + 40} V${BOTY} H${300 + (n - 1) * 160}`} />
                  {Array.from({ length: n }, (_, i) => <line key={i} x1={300 + i * 160} x2={300 + i * 160} y1={TOPY} y2={BOTY} />)}
                </>
              )}
            </g>
            {/* elektron/arus */}
            {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r="4" fill="#0ea5e9" />)}
            {/* baterai */}
            <g>
              <rect x={BX - 30} y={MIDY - 40} width="60" height="80" rx="8" className="fill-ink-900 dark:fill-slate-700" />
              <rect x={BX - 30} y={MIDY - 40} width="60" height="22" rx="6" fill="#e11d48" />
              <text x={BX} y={MIDY - 24} textAnchor="middle" className="fill-white text-[14px] font-bold">+</text>
              <text x={BX} y={MIDY + 16} textAnchor="middle" className="fill-white text-[13px] font-bold">{V} V</text>
            </g>
            {/* saklar */}
            <g className="cursor-pointer" {...pressable(() => setOn((o) => !o), `Saklar ${on ? 'tertutup' : 'terbuka'}, tekan untuk ${on ? 'membuka' : 'menutup'}`, { pressed: on })}>
              <rect x="140" y={BOTY - 26} width="80" height="52" fill="transparent" />
              <circle cx="150" cy={BOTY} r="6" className="fill-ink-900 dark:fill-slate-200" />
              <circle cx="210" cy={BOTY} r="6" className="fill-ink-900 dark:fill-slate-200" />
              <rect x="150" y={BOTY - 8} width="60" height="16" className="fill-paper dark:fill-ink-950" />
              <line x1="150" y1={BOTY} x2={on ? 210 : 200} y2={on ? BOTY : BOTY - 32} stroke={on ? '#2E6F40' : '#e11d48'} strokeWidth="5" strokeLinecap="round" />
              <text x="180" y={BOTY + 30} textAnchor="middle" className="fill-slate-500 text-[11px] font-semibold">saklar {on ? 'tertutup' : 'terbuka'}</text>
            </g>
            {/* lampu */}
            {res.lamps.map((l, i) => {
              const x = lampX(i), y = mode === 'seri' ? TOPY : MIDY;
              const b = live(i) ? l.P / P_RATED : 0;
              return (
                <g key={i}>
                  {mode === 'seri' && <rect x={x - 26} y={y - 6} width="52" height="12" className="fill-paper dark:fill-ink-950" />}
                  <Lamp x={x} y={y} b={b} broken={broken[i]} side={mode === 'paralel'} label={`L${i + 1} · ${l.R} Ω`} />
                  {showVals && (
                    <text x={mode === 'paralel' ? x + 30 : x} y={mode === 'paralel' ? y + 8 : y + 62} textAnchor={mode === 'paralel' ? 'start' : 'middle'} className="fill-slate-500 stroke-paper font-mono text-[11px] dark:stroke-ink-950" strokeWidth="4" paintOrder="stroke">
                      {live(i) ? <><tspan x={mode === 'paralel' ? x + 30 : x}>{l.V.toFixed(1)} V · {l.I.toFixed(2)} A</tspan><tspan x={mode === 'paralel' ? x + 30 : x} dy="14">{l.P.toFixed(1)} W</tspan></> : broken[i] ? 'putus' : '0 A'}
                    </text>
                  )}
                </g>
              );
            })}
            {/* amperemeter */}
            <g>
              <circle cx="262" cy={BOTY} r="20" className="fill-white stroke-ink-900 dark:fill-ink-800 dark:stroke-slate-300" strokeWidth="2.5" />
              <text x="262" y={BOTY + 5} textAnchor="middle" className="fill-ink-900 text-[14px] font-bold dark:fill-white">A</text>
              <text x="262" y={BOTY + 40} textAnchor="middle" className="fill-sky-600 font-mono text-[12px] font-bold">{I.toFixed(2)} A</text>
            </g>
          </svg>
          <p className="mt-2 text-xs text-slate-500">Titik biru menunjukkan arah arus konvensional (dari kutub + ke kutub −). Makin cepat titiknya, makin besar arusnya. Klik saklar untuk membuka/menutup.</p>
          <div className="mt-4"><Readout items={[['Hambatan total', `${res.Rt.toFixed(2)} Ω`], ['Arus total', `${I.toFixed(2)} A`], ['Daya total', `${(on ? res.lamps.reduce((a, l, i) => a + (live(i) ? l.P : 0), 0) : 0).toFixed(1)} W`]]} /></div>
        </Panel>
        <Insight>{insight}</Insight>
      </div>

      <aside className="space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Segmented label="Susunan" value={mode} onChange={setMode} options={[{ id: 'seri', label: 'Seri' }, { id: 'paralel', label: 'Paralel' }]} />
            <Slider label="Tegangan baterai (V)" value={V} min={1.5} max={24} step={1.5} decimals={1} unit="V" onChange={setV} />
            <Segmented label="Jumlah lampu" value={String(n) as '1' | '2' | '3'} onChange={(v) => setN(Number(v))} options={[{ id: '1', label: '1' }, { id: '2', label: '2' }, { id: '3', label: '3' }]} />
            {R.map((r, i) => (
              <Slider key={i} label={`Hambatan L${i + 1}`} value={r} min={2} max={60} unit="Ω" onChange={(v) => setRs((a) => a.map((x, j) => (j === i ? v : x)))} />
            ))}
            <Toggles items={[['Tampilkan aliran arus', showFlow, setShowFlow], ['Tampilkan nilai tiap lampu', showVals, setShowVals]]} />
            <button type="button" onClick={() => setOn((o) => !o)} className={on ? 'btn-ghost w-full' : 'btn-primary w-full'}><Power size={16} /> {on ? 'Buka saklar' : 'Tutup saklar'}</button>
            <p className="text-[11px] text-slate-500">Lampu dianggap terang penuh pada 12 W dan putus jika dayanya melebihi 36 W.</p>
          </div>
        </Panel>
        <Panel title="Hasil Perhitungan" icon={<Gauge size={16} />}>
          <table className="w-full text-xs">
            <thead><tr className="text-left text-slate-500"><th className="pb-1 font-medium">Lampu</th><th className="pb-1 font-medium">V (V)</th><th className="pb-1 font-medium">I (A)</th><th className="pb-1 font-medium">P (W)</th></tr></thead>
            <tbody className="font-mono">
              {res.lamps.map((l, i) => (
                <tr key={i} className="border-t border-surface-line dark:border-ink-600">
                  <td className="py-1.5 font-sans font-semibold" style={{ color: LAMP_COL[i] }}>L{i + 1}</td>
                  <td>{live(i) ? l.V.toFixed(2) : '0'}</td><td>{live(i) ? l.I.toFixed(2) : '0'}</td><td>{live(i) ? l.P.toFixed(2) : '0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </aside>

      <Panel className="lg:col-start-1 lg:row-start-2" title="Grafik Hukum Ohm" icon={<ChartIcon size={16} />}>
        <LineChart xLabel="tegangan V (volt)" yLabel="arus I (ampere)" xMax={24} yMax={Math.max(0.5, 24 / res.Rt)}
          series={[{ name: `Garis I = V ÷ ${res.Rt.toFixed(1)} Ω`, color: '#2E6F40', points: ohmLine }, { name: 'Kondisi sekarang', color: '#e11d48', points: [{ x: V, y: 0 }, { x: V, y: V / res.Rt }] }]} />
        <p className="mt-2 text-xs text-slate-500">Grafik V–I berupa garis lurus. Kemiringannya sama dengan 1/R, jadi hambatan kecil membuat garis lebih curam.</p>
      </Panel>
    </div>
  );
}

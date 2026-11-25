import { useCallback, useMemo, useRef, useState } from 'react';
import { Eye, Gauge, Pause, Play, RotateCcw, Rocket, SlidersHorizontal, LineChart as ChartIcon } from 'lucide-react';
import Slider from '../../components/sim/Slider';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import LineChart from '../../components/sim/LineChart';
import { useAnimationFrame } from '../../hooks/useAnimationFrame';
import { GRAVITY_PRESETS, projectilePosition, summary, trajectory, velocity } from './logic';

const VW = 800, VH = 440, PADL = 50, PADB = 40, PADT = 20, PADR = 24;
type Pt = { x: number; y: number };
interface Trail { pts: Pt[]; label: string }

export default function GerakParabola() {
  const [v0, setV0] = useState(20);
  const [angle, setAngle] = useState(45);
  const [g, setG] = useState(9.8);
  const [showPred, setShowPred] = useState(true);
  const [showVec, setShowVec] = useState(true);
  const [slow, setSlow] = useState(false);
  const [running, setRunning] = useState(false);
  const [t, setT] = useState(0);
  const [trails, setTrails] = useState<Trail[]>([]);
  const [samples, setSamples] = useState<{ t: number; y: number; vy: number; x: number }[]>([]);
  const lastSample = useRef(-1);

  const params = useMemo(() => ({ v0, angleDeg: angle, g }), [v0, angle, g]);
  const sum = useMemo(() => summary(params), [params]);
  const pred = useMemo(() => trajectory(params), [params]);

  // skala dunia → layar, memuat lintasan sekarang + jejak sebelumnya
  const { sx, sy, maxX, maxY } = useMemo(() => {
    const all = [...pred, ...trails.flatMap((tr) => tr.pts)];
    const mx = Math.max(10, ...all.map((p) => p.x)) * 1.08;
    const my = Math.max(5, ...all.map((p) => p.y)) * 1.2;
    const s = Math.min((VW - PADL - PADR) / mx, (VH - PADB - PADT) / my);
    return { sx: (x: number) => PADL + x * s, sy: (y: number) => VH - PADB - y * s, maxX: (VW - PADL - PADR) / s, maxY: (VH - PADB - PADT) / s };
  }, [pred, trails]);

  const stopAndReset = useCallback(() => { setRunning(false); setT(0); setSamples([]); lastSample.current = -1; }, []);
  const change = (fn: (v: number) => void) => (v: number) => { fn(v); stopAndReset(); };

  const launch = () => {
    if (running) { setRunning(false); return; }
    if (t >= sum.T || t === 0) { setT(0); setSamples([]); lastSample.current = -1; }
    setRunning(true);
  };

  // state diperbarui di luar updater agar aman di StrictMode (updater bisa dipanggil 2x)
  const tRef = useRef(0);
  tRef.current = t;
  useAnimationFrame((dt) => {
    if (tRef.current >= sum.T) return;
    const next = Math.min(sum.T, tRef.current + dt * (slow ? 0.35 : 1));
    tRef.current = next;
    setT(next);
    if (next - lastSample.current >= sum.T / 120 || next >= sum.T) {
      lastSample.current = next;
      const p = projectilePosition(params, next), v = velocity(params, next);
      setSamples((s) => [...s, { t: next, x: p.x, y: Math.max(0, p.y), vy: v.vy }]);
    }
    if (next >= sum.T) {
      setRunning(false);
      setTrails((tr) => [{ pts: pred, label: `${angle}°, ${v0} m/s` }, ...tr].slice(0, 4));
    }
  }, running);

  const pos = projectilePosition(params, t);
  const vel = velocity(params, t);
  const ball = { x: sx(pos.x), y: sy(Math.max(0, pos.y)) };
  const pathD = (pts: Pt[]) => 'M' + pts.map((p) => `${sx(p.x).toFixed(1)},${sy(Math.max(0, p.y)).toFixed(1)}`).join(' L');
  const flown = samples.map((s) => ({ x: s.x, y: s.y }));
  const tick = (span: number) => { const raw = span / 6; const p = 10 ** Math.floor(Math.log10(raw)); const n = raw / p; return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p; };
  const xt = tick(maxX), yt = tick(maxY);
  const vecScale = 70 / v0; // panjang vektor awal ≈ 70 px
  const done = t >= sum.T && t > 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Panel className="lg:col-start-1 lg:row-start-1" title="Visualisasi" icon={<Eye size={16} />} actions={<span className="font-mono text-xs text-slate-500">t = {t.toFixed(2)} s</span>}>
          <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full rounded-xl bg-paper dark:bg-ink-950" role="img" aria-label={`Proyektil dengan kecepatan ${v0} m/s dan sudut ${angle}°. Posisi x ${pos.x.toFixed(1)} meter, y ${Math.max(0, pos.y).toFixed(1)} meter.`}>
            {/* grid & sumbu */}
            {Array.from({ length: Math.floor(maxX / xt) + 1 }, (_, i) => i * xt).map((v) => (
              <g key={`gx${v}`}><line x1={sx(v)} x2={sx(v)} y1={PADT} y2={VH - PADB} className="stroke-surface-line dark:stroke-ink-700" /><text x={sx(v)} y={VH - PADB + 16} textAnchor="middle" className="fill-slate-500 text-[11px]">{v}</text></g>
            ))}
            {Array.from({ length: Math.floor(maxY / yt) + 1 }, (_, i) => i * yt).map((v) => (
              <g key={`gy${v}`}><line x1={PADL} x2={VW - PADR} y1={sy(v)} y2={sy(v)} className="stroke-surface-line dark:stroke-ink-700" /><text x={PADL - 8} y={sy(v) + 4} textAnchor="end" className="fill-slate-500 text-[11px]">{v}</text></g>
            ))}
            <rect x={PADL} y={VH - PADB} width={VW - PADL - PADR} height={6} className="fill-brand-600/70" />
            <text x={VW - PADR} y={VH - 6} textAnchor="end" className="fill-slate-500 text-[11px] font-semibold">jarak (m)</text>
            <text x={14} y={PADT + 6} className="fill-slate-500 text-[11px] font-semibold">tinggi (m)</text>
            {/* jejak tembakan sebelumnya */}
            {trails.map((tr, i) => (
              <g key={i} opacity={0.35 - i * 0.06}>
                <path d={pathD(tr.pts)} fill="none" className="stroke-slate-500" strokeWidth="2" />
                <text x={sx(tr.pts[tr.pts.length - 1].x)} y={VH - PADB - 8} textAnchor="middle" className="fill-slate-500 text-[10px]">{tr.label}</text>
              </g>
            ))}
            {showPred && <path d={pathD(pred)} fill="none" className="stroke-brand-500" strokeWidth="2" strokeDasharray="6 6" />}
            {flown.length > 1 && <path d={pathD(flown)} fill="none" className="stroke-leaf-500" strokeWidth="3" />}
            {/* titik puncak */}
            {showPred && (() => { const tp = sum.T / 2; const p = projectilePosition(params, tp); return <g><circle cx={sx(p.x)} cy={sy(p.y)} r="4" className="fill-brand-600" /><text x={sx(p.x)} y={sy(p.y) - 10} textAnchor="middle" className="fill-brand-700 text-[11px] font-semibold dark:fill-leaf-300">h maks {sum.H.toFixed(1)} m</text></g>; })()}
            {/* meriam */}
            <g transform={`translate(${sx(0)} ${sy(0)}) rotate(${-angle})`}><rect x="-6" y="-9" width="46" height="18" rx="6" className="fill-ink-800 dark:fill-slate-300" /></g>
            <circle cx={sx(0)} cy={sy(0)} r="14" className="fill-ink-900 dark:fill-slate-200" />
            {/* vektor kecepatan */}
            {showVec && t > 0 && !done && (
              <g strokeWidth="3" strokeLinecap="round">
                <line x1={ball.x} y1={ball.y} x2={ball.x + vel.vx * vecScale} y2={ball.y} className="stroke-blue-500" markerEnd="url(#ah-b)" />
                <line x1={ball.x} y1={ball.y} x2={ball.x} y2={ball.y - vel.vy * vecScale} className="stroke-rose-500" markerEnd="url(#ah-r)" />
              </g>
            )}
            <defs>
              <marker id="ah-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="fill-blue-500" /></marker>
              <marker id="ah-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="fill-rose-500" /></marker>
            </defs>
            <circle cx={ball.x} cy={ball.y} r="9" className="fill-leaf-400 stroke-brand-700" strokeWidth="2.5" />
            {done && <text x={ball.x} y={ball.y - 16} textAnchor="middle" className="fill-ink-900 text-[12px] font-bold dark:fill-white">R = {sum.R.toFixed(1)} m</text>}
          </svg>
          <div className="mt-4"><Readout items={[
            ['Posisi x', `${pos.x.toFixed(2)} m`], ['Posisi y', `${Math.max(0, pos.y).toFixed(2)} m`], ['Waktu', `${t.toFixed(2)} s`],
            ['Kecepatan vₓ', `${vel.vx.toFixed(2)} m/s`], ['Kecepatan vᵧ', `${vel.vy.toFixed(2)} m/s`], ['Total |v|', `${Math.hypot(vel.vx, vel.vy).toFixed(2)} m/s`],
          ]} /></div>
        </Panel>

      <aside className="space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Slider label="Kecepatan awal (v₀)" value={v0} min={5} max={40} unit="m/s" onChange={change(setV0)} />
            <Slider label="Sudut elevasi (θ)" value={angle} min={5} max={85} unit="°" onChange={change(setAngle)} />
            <div>
              <Slider label="Gravitasi (g)" value={g} min={1} max={25} step={0.01} decimals={2} unit="m/s²" onChange={change(setG)} />
              <div className="mt-2 grid grid-cols-4 gap-1.5" role="group" aria-label="Preset gravitasi">
                {GRAVITY_PRESETS.map((p) => (
                  <button key={p.name} type="button" onClick={() => change(setG)(p.g)} aria-pressed={Math.abs(g - p.g) < 0.01}
                    className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${Math.abs(g - p.g) < 0.01 ? 'bg-brand-600 text-white' : 'bg-paper hover:bg-brand-50 dark:bg-ink-950 dark:hover:bg-ink-700'}`}>{p.name}</button>
                ))}
              </div>
            </div>
            <fieldset className="space-y-2 text-sm">
              <legend className="sr-only">Opsi tampilan</legend>
              {[['Tampilkan prediksi lintasan', showPred, setShowPred], ['Tampilkan vektor kecepatan', showVec, setShowVec], ['Gerak lambat', slow, setSlow]].map(([l, v, fn]) => (
                <label key={l as string} className="flex cursor-pointer items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={v as boolean} onChange={(e) => (fn as (b: boolean) => void)(e.target.checked)} />{l as string}</label>
              ))}
            </fieldset>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={launch} className="btn-primary">
                {running ? <><Pause size={16} /> Jeda</> : t > 0 && !done ? <><Play size={16} /> Lanjut</> : <><Rocket size={16} /> Tembak</>}
              </button>
              <button type="button" onClick={() => { stopAndReset(); setTrails([]); }} className="btn-ghost"><RotateCcw size={16} /> Reset</button>
            </div>
          </div>
        </Panel>
        <Panel title="Hasil Perhitungan" icon={<Gauge size={16} />}>
          <Readout items={[['Jarak terjauh (R)', `${sum.R.toFixed(2)} m`], ['Tinggi maks (h)', `${sum.H.toFixed(2)} m`], ['Waktu terbang', `${sum.T.toFixed(2)} s`]]} />
        </Panel>
      </aside>

        <Panel className="lg:col-start-1 lg:row-start-2" title="Grafik Real-time" icon={<ChartIcon size={16} />}>
          <div className="grid gap-4 md:grid-cols-2">
            <LineChart xLabel="waktu (s)" yLabel="tinggi y (m)" xMax={Math.max(0.5, sum.T)} yMax={Math.max(1, sum.H * 1.1)} series={[{ name: 'Tinggi (y)', color: '#2E6F40', points: samples.map((s) => ({ x: s.t, y: s.y })) }]} />
            <LineChart xLabel="waktu (s)" yLabel="vᵧ (m/s)" xMax={Math.max(0.5, sum.T)} yMin={-v0} yMax={v0} series={[
              { name: 'Kecepatan vertikal (vᵧ)', color: '#e11d48', points: samples.map((s) => ({ x: s.t, y: s.vy })) },
              { name: 'Kecepatan horizontal (vₓ)', color: '#2563eb', points: samples.map((s) => ({ x: s.t, y: velocity(params, s.t).vx })) },
            ]} />
          </div>
        </Panel>
    </div>
  );
}

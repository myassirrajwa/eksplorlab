import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownToLine, Eye, Gauge, Lightbulb, LineChart as ChartIcon, Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import Slider from '../../components/sim/Slider';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import LineChart from '../../components/sim/LineChart';
import { useAnimationFrame } from '../../hooks/useAnimationFrame';
import { PLANETS, dropTheory, energy, initBall, niceTick, planetById, stepBall, strobePoints, type BallState, type DropParams } from './logic';

const VW = 800, VH = 460, TOP = 54, GROUND = VH - 48, RULER_X = 70, LANE_W = 270;
const LANES = [
  { key: 'A', color: '#2E6F40', cx: 300 },
  { key: 'B', color: '#2563eb', cx: 610 },
];
const SAMPLE_DT = 0.03, MAX_SAMPLES = 2000, MAX_T = 90;

interface LaneCfg { planet: string; m: number }
interface Sample { t: number; y: number; v: number }
interface SimState { t: number; balls: BallState[]; samples: Sample[][]; nextSample: number }

const fresh = (params: DropParams[]): SimState => ({
  t: 0,
  balls: params.map((p) => initBall(p.h0)),
  samples: params.map((p) => [{ t: 0, y: p.h0, v: 0 }]),
  nextSample: SAMPLE_DT,
});
const ballR = (m: number) => 9 + 3 * Math.log10(m / 0.1); // makin berat, makin besar (bukan skala asli)
const f2 = (v: number) => v.toFixed(2);

export default function DropLab() {
  const [h0, setH0] = useState(20);
  const [e, setE] = useState(0.6);
  const [drag, setDrag] = useState(false);
  const [lanes, setLanes] = useState<LaneCfg[]>([{ planet: 'bumi', m: 1 }, { planet: 'bulan', m: 1 }]);
  const [showStrobe, setShowStrobe] = useState(true);
  const [showVec, setShowVec] = useState(true);
  const [slow, setSlow] = useState(false);
  const [running, setRunning] = useState(false);
  const [, setFrame] = useState(0);

  const params = useMemo<DropParams[]>(() => lanes.map((l) => { const p = planetById(l.planet); return { h0, g: p.g, rho: p.rho, m: l.m, e, drag }; }), [lanes, h0, e, drag]);
  const theory = useMemo(() => params.map(dropTheory), [params]);
  const strobeDt = useMemo(() => Math.max(0.02, Math.min(...theory.map((t) => t.tImpact)) / 8), [theory]);
  const strobe = useMemo(() => params.map((p) => strobePoints(p, strobeDt)), [params, strobeDt]);

  const sim = useRef<SimState>(fresh(params));
  // setiap parameter berubah → simulasi kembali ke awal
  useEffect(() => { sim.current = fresh(params); setRunning(false); setFrame((f) => f + 1); }, [params]);

  const setLane = (i: number, patch: Partial<LaneCfg>) => setLanes((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const reset = () => { sim.current = fresh(params); setRunning(false); setFrame((f) => f + 1); };
  const finished = () => sim.current.balls.every((b) => b.rest) || sim.current.t >= MAX_T;
  const toggleRun = () => {
    if (running) { setRunning(false); return; }
    if (finished()) sim.current = fresh(params);
    setRunning(true);
  };

  // state fisika disimpan di ref (aman di StrictMode), render dipicu lewat counter frame
  useAnimationFrame((dt) => {
    const s = sim.current;
    const d = dt * (slow ? 0.3 : 1);
    s.t += d;
    s.balls = s.balls.map((b, i) => stepBall(b, params[i], d));
    if (s.t >= s.nextSample) {
      s.nextSample += SAMPLE_DT;
      s.balls.forEach((b, i) => { if (s.samples[i].length < MAX_SAMPLES) s.samples[i].push({ t: s.t, y: b.y, v: b.v }); });
    }
    if (finished()) setRunning(false);
    setFrame((f) => f + 1);
  }, running);

  const s = sim.current;
  const started = s.t > 0;
  const done = started && finished();
  const scale = (GROUND - TOP) / h0;
  const py = (y: number) => GROUND - y * scale;
  const yt = niceTick(h0, 5);
  const vMaxAll = Math.max(...theory.map((t) => t.vImpact));
  const vecScale = 70 / vMaxAll;

  // pesan "aha" otomatis setelah kedua bola menyentuh tanah
  const insight = (() => {
    const [a, b] = s.balls;
    if (a.impactT === null || b.impactT === null) return null;
    const [la, lb] = lanes;
    if (la.planet === lb.planet) {
      if (Math.abs(la.m - lb.m) < 1e-9) return 'Kedua bola identik, jadi waktu jatuhnya sama. Coba ubah massa salah satu bola.';
      const diff = Math.abs(a.impactT - b.impactT);
      if (!drag || planetById(la.planet).rho === 0) return `Massa berbeda (${la.m} kg vs ${lb.m} kg), tapi waktu jatuhnya sama: ${f2(a.impactT)} s. Tanpa hambatan udara, massa tidak memengaruhi gerak jatuh.`;
      const lighter = la.m < lb.m ? 'A' : 'B';
      return `Dengan hambatan udara, bola ${lighter} yang lebih ringan tiba ${f2(diff)} s lebih lambat. Gaya hambat udara terasa lebih besar dibanding beratnya.`;
    }
    const [fast, slowB] = a.impactT < b.impactT ? [0, 1] : [1, 0];
    const ratio = s.balls[slowB].impactT! / s.balls[fast].impactT!;
    return `Bola ${LANES[fast].key} (${planetById(lanes[fast].planet).name}) tiba ${ratio.toFixed(2)}× lebih cepat. Waktu jatuh sebanding dengan 1/√g, jadi gravitasi lebih besar membuat benda lebih cepat sampai.`;
  })();

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <Panel className="lg:col-start-1 lg:row-start-1" title="Visualisasi" icon={<Eye size={16} />} actions={<span className="font-mono text-xs text-slate-500">t = {f2(s.t)} s</span>}>
        <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full rounded-xl bg-paper dark:bg-ink-950" role="img"
          aria-label={`Dua bola dijatuhkan dari ketinggian ${h0} meter. Bola A di ${planetById(lanes[0].planet).name}, ketinggian ${f2(s.balls[0].y)} meter. Bola B di ${planetById(lanes[1].planet).name}, ketinggian ${f2(s.balls[1].y)} meter.`}>
          {/* penggaris ketinggian */}
          {Array.from({ length: Math.floor(h0 / yt) + 1 }, (_, i) => i * yt).map((v) => (
            <g key={v}>
              <line x1={RULER_X} x2={VW - 20} y1={py(v)} y2={py(v)} className="stroke-surface-line dark:stroke-ink-700" />
              <text x={RULER_X - 8} y={py(v) + 4} textAnchor="end" className="fill-slate-500 text-[11px]">{+v.toFixed(2)}</text>
            </g>
          ))}
          <text x={14} y={TOP - 30} className="fill-slate-500 text-[11px] font-semibold">tinggi (m)</text>
          <line x1={RULER_X} x2={RULER_X} y1={TOP} y2={GROUND} className="stroke-slate-400" />

          {LANES.map((lane, i) => {
            const planet = planetById(lanes[i].planet);
            const b = s.balls[i];
            const r = ballR(lanes[i].m);
            const cy = py(b.y) - r;
            const visibleStrobe = showStrobe ? (b.impactT !== null ? strobe[i] : strobe[i].filter((_, k) => k * strobeDt <= s.t)) : [];
            return (
              <g key={lane.key}>
                <rect x={lane.cx - LANE_W / 2} y={TOP - 8} width={LANE_W} height={GROUND - TOP + 8} rx="10" fill={lane.color} opacity="0.05" />
                <text x={lane.cx} y={20} textAnchor="middle" className="text-[13px] font-bold" fill={lane.color}>Bola {lane.key} · {planet.name}</text>
                <text x={lane.cx} y={36} textAnchor="middle" className="fill-slate-500 text-[11px]">g = {planet.g} m/s² · m = {lanes[i].m} kg</text>
                {/* titik awal */}
                <line x1={lane.cx - 34} x2={lane.cx + 34} y1={py(h0)} y2={py(h0)} stroke={lane.color} strokeDasharray="4 4" opacity="0.6" />
                {/* jejak stroboskop */}
                {visibleStrobe.map((y, k) => (
                  <circle key={k} cx={lane.cx - 46} cy={py(y)} r="4" fill={lane.color} opacity={0.75} />
                ))}
                {visibleStrobe.length > 1 && <line x1={lane.cx - 46} x2={lane.cx - 46} y1={py(h0)} y2={py(visibleStrobe[visibleStrobe.length - 1])} stroke={lane.color} opacity="0.2" strokeWidth="2" />}
                {/* tanah */}
                <rect x={lane.cx - LANE_W / 2} y={GROUND} width={LANE_W} height={10} rx="3" fill={planet.ground} />
                {/* vektor kecepatan */}
                {showVec && Math.abs(b.v) > 0.05 && (
                  <line x1={lane.cx} y1={cy} x2={lane.cx} y2={cy - b.v * vecScale} stroke="#e11d48" strokeWidth="3" strokeLinecap="round" markerEnd="url(#tg-ah)" />
                )}
                <circle cx={lane.cx} cy={cy} r={r} fill={lane.color} stroke="white" strokeWidth="2.5" />
                {b.impactT !== null && (
                  <text x={lane.cx + 40} y={GROUND - 10} className="text-[12px] font-bold" fill={lane.color}>tiba {f2(b.impactT)} s</text>
                )}
                {b.rest && <text x={lane.cx} y={GROUND + 30} textAnchor="middle" className="fill-slate-500 text-[11px]">diam · {b.bounces - 1} pantulan</text>}
              </g>
            );
          })}
          <defs>
            <marker id="tg-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#e11d48" /></marker>
          </defs>
        </svg>
        {showStrobe && <p className="mt-2 text-xs text-slate-500">Titik di samping bola direkam tiap Δt = {strobeDt.toFixed(2)} s. Jaraknya makin renggang karena bola terus dipercepat.</p>}

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {LANES.map((lane, i) => {
            const b = s.balls[i], p = params[i];
            const E0 = p.m * p.g * p.h0;
            const { ep, ek } = energy(p.m, p.g, b.y, b.v);
            const lost = Math.max(0, E0 - ep - ek);
            const pct = (x: number) => `${Math.max(0, Math.min(100, (x / E0) * 100))}%`;
            return (
              <div key={lane.key}>
                <p className="mb-2 text-sm font-bold" style={{ color: lane.color }}>Bola {lane.key}</p>
                <Readout items={[['Tinggi', `${f2(b.y)} m`], ['Kecepatan', `${f2(b.v)} m/s`], ['Pantulan', `${Math.max(0, b.bounces - (b.rest ? 1 : 0))}`]]} />
                <div className="mt-3" aria-label={`Energi bola ${lane.key}: potensial ${ep.toFixed(1)} joule, kinetik ${ek.toFixed(1)} joule`}>
                  <div className="flex h-3 overflow-hidden rounded-full bg-paper dark:bg-ink-950">
                    <div className="h-full bg-brand-600" style={{ width: pct(ep) }} />
                    <div className="h-full bg-amber-500" style={{ width: pct(ek) }} />
                    <div className="h-full bg-slate-400/60" style={{ width: pct(lost) }} />
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-3 text-[11px] text-slate-500">
                    <span><b className="text-brand-700 dark:text-leaf-300">Ep</b> {ep.toFixed(1)} J</span>
                    <span><b className="text-amber-600">Ek</b> {ek.toFixed(1)} J</span>
                    <span><b>Hilang</b> {lost.toFixed(1)} J</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <aside className="space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Slider label="Tinggi awal (h)" value={h0} min={1} max={50} unit="m" onChange={setH0} />
            <Slider label="Koefisien pantul (e)" value={e} min={0} max={0.95} step={0.05} decimals={2} onChange={setE} />
            {LANES.map((lane, i) => (
              <fieldset key={lane.key} className="space-y-3 rounded-xl border border-surface-line p-3 dark:border-ink-600">
                <legend className="px-1 text-sm font-bold" style={{ color: lane.color }}>Bola {lane.key}</legend>
                <div className="grid grid-cols-4 gap-1.5" role="group" aria-label={`Lokasi bola ${lane.key}`}>
                  {PLANETS.map((p) => {
                    const on = lanes[i].planet === p.id;
                    return (
                      <button key={p.id} type="button" onClick={() => setLane(i, { planet: p.id })} aria-pressed={on}
                        className={`rounded-lg px-1 py-1.5 text-xs font-semibold transition ${on ? 'text-white' : 'bg-paper hover:bg-brand-50 dark:bg-ink-950 dark:hover:bg-ink-700'}`}
                        style={on ? { background: lane.color } : undefined}>{p.name}</button>
                    );
                  })}
                </div>
                <Slider label="Massa (m)" value={lanes[i].m} min={0.1} max={10} step={0.1} decimals={1} unit="kg" onChange={(m) => setLane(i, { m })} />
              </fieldset>
            ))}
            <fieldset className="space-y-2 text-sm">
              <legend className="sr-only">Opsi simulasi</legend>
              <label className="flex cursor-pointer items-start gap-2">
                <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand-600" checked={drag} onChange={(ev) => setDrag(ev.target.checked)} />
                <span>Hambatan udara<span className="block text-xs text-slate-500">Bola berdiameter 20 cm. Bulan tidak punya atmosfer.</span></span>
              </label>
              {([['Jejak stroboskop', showStrobe, setShowStrobe], ['Vektor kecepatan', showVec, setShowVec], ['Gerak lambat', slow, setSlow]] as const).map(([l, v, fn]) => (
                <label key={l} className="flex cursor-pointer items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={v} onChange={(ev) => fn(ev.target.checked)} />{l}</label>
              ))}
            </fieldset>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={toggleRun} className="btn-primary">
                {running ? <><Pause size={16} /> Jeda</> : started && !done ? <><Play size={16} /> Lanjut</> : <><ArrowDownToLine size={16} /> Jatuhkan</>}
              </button>
              <button type="button" onClick={reset} className="btn-ghost"><RotateCcw size={16} /> Reset</button>
            </div>
          </div>
        </Panel>

        <Panel title="Hasil Perhitungan" icon={<Gauge size={16} />}>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] text-slate-500"><th className="pb-2 font-medium" /><th className="pb-2 font-bold" style={{ color: LANES[0].color }}>Bola A</th><th className="pb-2 font-bold" style={{ color: LANES[1].color }}>Bola B</th></tr>
            </thead>
            <tbody className="font-mono">
              {([
                ['Waktu ke tanah', (i: number) => s.balls[i].impactT, (i: number) => theory[i].tImpact, 's'],
                ['Laju tumbukan', (i: number) => s.balls[i].impactV, (i: number) => theory[i].vImpact, 'm/s'],
                ['Tinggi pantul ke-1', (i: number) => s.balls[i].bounceH, (i: number) => theory[i].bounceH, 'm'],
              ] as const).map(([label, simV, thV, unit]) => (
                <tr key={label} className="border-t border-surface-line align-top dark:border-ink-600">
                  <td className="py-2 pr-2 font-sans text-xs text-slate-500">{label}</td>
                  {[0, 1].map((i) => {
                    const v = simV(i);
                    return (
                      <td key={i} className="py-2">
                        <span className="font-semibold">{v === null ? '—' : `${f2(v)} ${unit}`}</span>
                        <span className="block text-[10px] text-slate-500">teori {f2(thV(i))}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-[11px] text-slate-500">Nilai teori dihitung tanpa hambatan udara.</p>
        </Panel>
      </aside>

      <div className="space-y-5 lg:col-start-1 lg:row-start-2">
        {insight && (
          <div className="flex gap-3 rounded-2xl border border-brand-600/20 bg-brand-50 p-4 dark:border-leaf-400/20 dark:bg-ink-800" role="status">
            <Lightbulb size={20} className="mt-0.5 shrink-0 text-brand-600" />
            <p className="text-sm"><b>Pengamatan:</b> {insight}</p>
          </div>
        )}
        <Panel title="Grafik Real-time" icon={<ChartIcon size={16} />}>
          <div className="grid gap-4 md:grid-cols-2">
            <LineChart xLabel="waktu (s)" yLabel="tinggi (m)" xMax={Math.max(1, s.t)} yMax={h0 * 1.05}
              series={LANES.map((l, i) => ({ name: `Bola ${l.key}`, color: l.color, points: s.samples[i].map((p) => ({ x: p.t, y: p.y })) }))} />
            <LineChart xLabel="waktu (s)" yLabel="kecepatan v (m/s)" xMax={Math.max(1, s.t)} yMin={-vMaxAll * 1.05} yMax={vMaxAll * 1.05}
              series={LANES.map((l, i) => ({ name: `Bola ${l.key}`, color: l.color, points: s.samples[i].map((p) => ({ x: p.t, y: p.v })) }))} />
          </div>
          <p className="mt-2 text-xs text-slate-500">Kecepatan positif berarti bergerak ke atas. Tanpa hambatan udara, kemiringan grafik v–t sama dengan −g.</p>
        </Panel>
      </div>
    </div>
  );
}

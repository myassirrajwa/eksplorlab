import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Gauge, History, LineChart as ChartIcon, Pause, Play, RotateCcw, SlidersHorizontal, MoveDownRight } from 'lucide-react';
import Slider from '../../components/sim/Slider';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import LineChart from '../../components/sim/LineChart';
import { useAnimationFrame } from '../../hooks/useAnimationFrame';
import { PLANETS, inclineSummary, planetById } from './logic';

const VW = 800, VH = 440, GX0 = 70, GROUND = VH - 46, L = 8, BLOCK = 46, WPX = 92;
const C = { W: '#e11d48', N: '#2563eb', f: '#d97706', comp: '#64748b' };

interface Sample { t: number; s: number; v: number }
interface Run { planet: string; angle: number; mu: number; m: number; T: number; v: number }
const f2 = (v: number) => v.toFixed(2);

export default function InclineLab() {
  const [angle, setAngle] = useState(30);
  const [mu, setMu] = useState(0.2);
  const [m, setM] = useState(2);
  const [planet, setPlanet] = useState('bumi');
  const [showForces, setShowForces] = useState(true);
  const [showComp, setShowComp] = useState(false);
  const [slow, setSlow] = useState(false);
  const [running, setRunning] = useState(false);
  const [history, setHistory] = useState<Run[]>([]);
  const [, setFrame] = useState(0);

  const pl = planetById(planet);
  const p = useMemo(() => ({ angleDeg: angle, mu, g: pl.g, m, L }), [angle, mu, pl.g, m]);
  const sum = useMemo(() => inclineSummary(p), [p]);

  const sim = useRef({ t: 0, samples: [{ t: 0, s: 0, v: 0 }] as Sample[], next: 0.03 });
  const reset = () => { sim.current = { t: 0, samples: [{ t: 0, s: 0, v: 0 }], next: 0.03 }; setRunning(false); setFrame((f) => f + 1); };
  useEffect(reset, [p]);

  const atBottom = sum.slides && sim.current.t >= sum.T;
  const toggleRun = () => {
    if (running) { setRunning(false); return; }
    if (atBottom) sim.current = { t: 0, samples: [{ t: 0, s: 0, v: 0 }], next: 0.03 };
    setRunning(true);
  };

  useAnimationFrame((dt) => {
    const st = sim.current;
    if (!sum.slides || st.t >= sum.T) { setRunning(false); return; }
    st.t = Math.min(sum.T, st.t + dt * (slow ? 0.3 : 1));
    if (st.t >= st.next || st.t >= sum.T) {
      st.next += 0.03;
      st.samples.push({ t: st.t, s: 0.5 * sum.a * st.t * st.t, v: sum.a * st.t });
    }
    if (st.t >= sum.T) {
      setRunning(false);
      setHistory((h) => [{ planet: pl.name, angle, mu, m, T: sum.T, v: sum.vEnd }, ...h].slice(0, 5));
    }
    setFrame((f) => f + 1);
  }, running);

  const t = sim.current.t;
  const s = sum.slides ? Math.min(L, 0.5 * sum.a * t * t) : 0;
  const v = sum.slides ? sum.a * t : 0;

  // geometri lereng (disesuaikan agar muat di kanvas)
  const { th } = sum;
  const cos = Math.cos(th), sin = Math.sin(th);
  const Lp = Math.min(620 / cos, (GROUND - 140) / sin);
  // lereng landai → seluruh adegan dinaikkan agar panah gaya tidak menembus tanah
  const base = GROUND - Math.max(0, 180 - Lp * sin);
  const top = { x: GX0, y: base - Lp * sin };
  const bot = { x: GX0 + Lp * cos, y: base };
  const along = BLOCK / 2 + (s / L) * (Lp - BLOCK);
  const n = { x: sin, y: -cos }; // normal keluar permukaan
  const c = { x: top.x + along * cos + n.x * (BLOCK / 2), y: top.y + along * sin + n.y * (BLOCK / 2) };
  const fPx = WPX * (sum.f / sum.W);
  // gaya gesek digambar di bidang sentuh, mulai dari sudut balok sisi atas lereng
  const fOrigin = { x: c.x - n.x * (BLOCK / 2) - cos * (BLOCK / 2), y: c.y - n.y * (BLOCK / 2) - sin * (BLOCK / 2) };

  const arrow = (id: string, dx: number, dy: number, color: string, label: string, dashed = false, o = c, side?: 'start' | 'end') => {
    if (Math.hypot(dx, dy) < 4) return null;
    const e = { x2: o.x + dx, y2: o.y + dy };
    const len = Math.hypot(dx, dy);
    return (
      <g key={id}>
        <line x1={o.x} y1={o.y} {...e} stroke={color} strokeWidth={dashed ? 2 : 3.5} strokeLinecap="round" strokeDasharray={dashed ? '5 5' : undefined} markerEnd={`url(#ib-${id})`} />
        <text x={side ? e.x2 + (side === 'start' ? 10 : -10) : e.x2 + (dx / len) * 14} y={side ? e.y2 + 4 : e.y2 + (dy / len) * 14 + 4} textAnchor={side ?? 'middle'} className="stroke-paper text-[12px] font-bold dark:stroke-ink-950" strokeWidth="4" paintOrder="stroke" fill={color}>{label}</text>
        <defs><marker id={`ib-${id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={color} /></marker></defs>
      </g>
    );
  };
  const arcR = 54;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <Panel className="lg:col-start-1 lg:row-start-1" title="Visualisasi" icon={<Eye size={16} />} actions={<span className="font-mono text-xs text-slate-500">t = {f2(t)} s</span>}>
        <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full rounded-xl bg-paper dark:bg-ink-950" role="img"
          aria-label={`Balok ${m} kilogram di bidang miring ${angle} derajat dengan koefisien gesek ${mu} di ${pl.name}. ${sum.slides ? `Percepatan ${f2(sum.a)} meter per detik kuadrat.` : 'Balok diam karena gesekan menahan.'}`}>
          <rect x={0} y={base} width={VW} height={VH - base} fill={pl.ground} opacity="0.85" />
          <polygon points={`${top.x},${top.y} ${GX0},${base} ${bot.x},${bot.y}`} className="fill-surface stroke-surface-line dark:fill-ink-800 dark:stroke-ink-600" strokeWidth="2" />
          {/* tanda jarak tiap 1 m */}
          {Array.from({ length: L + 1 }, (_, k) => {
            const d = BLOCK / 2 + (k / L) * (Lp - BLOCK);
            const x = top.x + d * cos, y = top.y + d * sin;
            return <line key={k} x1={x} y1={y} x2={x - n.x * 8} y2={y - n.y * 8} className="stroke-slate-400" />;
          })}
          {/* busur sudut */}
          <path d={`M ${bot.x - arcR} ${bot.y} A ${arcR} ${arcR} 0 0 1 ${bot.x - arcR * cos} ${bot.y - arcR * sin}`} fill="none" className="stroke-ink-900 dark:stroke-slate-300" strokeWidth="1.5" />
          <text x={bot.x + 10} y={bot.y - 8} className="fill-ink-900 text-[13px] font-bold dark:fill-slate-200">θ = {angle}°</text>
          {/* lintasan yang sudah ditempuh */}
          {s > 0 && <line x1={top.x + (BLOCK / 2) * cos} y1={top.y + (BLOCK / 2) * sin} x2={top.x + along * cos} y2={top.y + along * sin} className="stroke-leaf-500" strokeWidth="4" strokeLinecap="round" />}
          {/* balok */}
          <g transform={`translate(${c.x} ${c.y}) rotate(${angle})`}>
            <rect x={-BLOCK / 2} y={-BLOCK / 2} width={BLOCK} height={BLOCK} rx="6" className="fill-brand-600 stroke-brand-800" strokeWidth="2" />
            <text y="5" textAnchor="middle" className="fill-white text-[12px] font-bold">{m} kg</text>
          </g>
          {showForces && (
            <g>
              {showComp && arrow('wpar', cos * WPX * sin, sin * WPX * sin, C.comp, 'mg sin θ', true, c, 'start')}
              {showComp && arrow('wperp', -n.x * WPX * cos, -n.y * WPX * cos, C.comp, 'mg cos θ', true, c, 'end')}
              {arrow('w', 0, WPX, C.W, 'mg')}
              {arrow('n', n.x * WPX * cos, n.y * WPX * cos, C.N, 'N')}
              {mu > 0 && arrow('f', -cos * Math.max(fPx, 18), -sin * Math.max(fPx, 18), C.f, sum.slides ? 'fₖ' : 'fₛ', false, fOrigin)}
            </g>
          )}
          {!sum.slides && (
            <g>
              <rect x={VW - 330} y={18} width={310} height={52} rx="10" className="fill-white/90 dark:fill-ink-900/90" />
              <text x={VW - 175} y={40} textAnchor="middle" className="fill-ink-900 text-[13px] font-bold dark:fill-white">Balok diam, gesekan menahan</text>
              <text x={VW - 175} y={58} textAnchor="middle" className="fill-slate-500 text-[11px]">Naikkan sudut di atas θ kritis {sum.thetaC.toFixed(1)}°</text>
            </g>
          )}
          {atBottom && <text x={bot.x - 10} y={bot.y - 70} textAnchor="end" className="fill-ink-900 text-[13px] font-bold dark:fill-white">sampai bawah: {f2(sum.T)} s · {f2(sum.vEnd)} m/s</text>}
        </svg>
        <div className="mt-4"><Readout items={[
          ['Jarak tempuh (s)', `${f2(s)} / ${L} m`], ['Kecepatan (v)', `${f2(v)} m/s`], ['Waktu', `${f2(t)} s`],
          ['Percepatan (a)', `${f2(sum.a)} m/s²`], ['Gaya total (ΣF)', `${f2(sum.Fnet)} N`], ['θ kritis', `${sum.thetaC.toFixed(1)}°`],
        ]} /></div>
      </Panel>

      <aside className="space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Slider label="Sudut kemiringan (θ)" value={angle} min={5} max={60} unit="°" onChange={setAngle} />
            <Slider label="Koefisien gesek (μ)" value={mu} min={0} max={0.8} step={0.01} decimals={2} onChange={setMu} />
            <Slider label="Massa balok (m)" value={m} min={0.5} max={20} step={0.5} decimals={1} unit="kg" onChange={setM} />
            <div>
              <p className="text-sm font-semibold">Lokasi</p>
              <div className="mt-2 grid grid-cols-4 gap-1.5" role="group" aria-label="Lokasi percobaan">
                {PLANETS.map((pp) => (
                  <button key={pp.id} type="button" onClick={() => setPlanet(pp.id)} aria-pressed={planet === pp.id}
                    className={`rounded-lg px-1 py-1.5 text-xs font-semibold transition ${planet === pp.id ? 'bg-brand-600 text-white' : 'bg-paper hover:bg-brand-50 dark:bg-ink-950 dark:hover:bg-ink-700'}`}>{pp.name}</button>
                ))}
              </div>
            </div>
            <fieldset className="space-y-2 text-sm">
              <legend className="sr-only">Opsi tampilan</legend>
              {([['Tampilkan diagram gaya', showForces, setShowForces], ['Uraikan komponen berat', showComp, setShowComp], ['Gerak lambat', slow, setSlow]] as const).map(([l, val, fn]) => (
                <label key={l} className="flex cursor-pointer items-center gap-2"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={val} onChange={(ev) => fn(ev.target.checked)} />{l}</label>
              ))}
            </fieldset>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={toggleRun} disabled={!sum.slides} className="btn-primary disabled:cursor-not-allowed disabled:opacity-50">
                {running ? <><Pause size={16} /> Jeda</> : t > 0 && !atBottom ? <><Play size={16} /> Lanjut</> : <><MoveDownRight size={16} /> Luncurkan</>}
              </button>
              <button type="button" onClick={reset} className="btn-ghost"><RotateCcw size={16} /> Reset</button>
            </div>
          </div>
        </Panel>

        <Panel title="Hasil Perhitungan" icon={<Gauge size={16} />}>
          <Readout items={[
            ['Berat (mg)', `${f2(sum.W)} N`], ['Gaya normal (N)', `${f2(sum.N)} N`], [sum.slides ? 'Gesek kinetis' : 'Gesek statis', `${f2(sum.f)} N`],
            ['Waktu ke bawah', sum.slides ? `${f2(sum.T)} s` : '—'], ['Laju di bawah', sum.slides ? `${f2(sum.vEnd)} m/s` : '—'], ['Panjang lereng', `${L} m`],
          ]} />
          <p className="mt-3 text-[11px] text-slate-500">Model ini menganggap koefisien gesek statis sama dengan kinetis agar mudah dibandingkan.</p>
        </Panel>

        {history.length > 0 && (
          <Panel title="Riwayat Percobaan" icon={<History size={16} />} actions={<button type="button" onClick={() => setHistory([])} className="text-xs font-semibold text-brand-700 hover:underline dark:text-leaf-300">Hapus</button>}>
            <table className="w-full text-xs">
              <thead><tr className="text-left text-slate-500"><th className="pb-1 font-medium">Lokasi</th><th className="pb-1 font-medium">θ</th><th className="pb-1 font-medium">μ</th><th className="pb-1 font-medium">m</th><th className="pb-1 font-medium">t (s)</th><th className="pb-1 font-medium">v (m/s)</th></tr></thead>
              <tbody className="font-mono">
                {history.map((r, i) => (
                  <tr key={i} className="border-t border-surface-line dark:border-ink-600"><td className="py-1 font-sans">{r.planet}</td><td>{r.angle}°</td><td>{r.mu}</td><td>{r.m}</td><td>{f2(r.T)}</td><td>{f2(r.v)}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-[11px] text-slate-500">Bandingkan baris dengan massa berbeda: waktunya tetap sama.</p>
          </Panel>
        )}
      </aside>

      <Panel className="lg:col-start-1 lg:row-start-2" title="Grafik Real-time" icon={<ChartIcon size={16} />}>
        <div className="grid gap-4 md:grid-cols-2">
          <LineChart xLabel="waktu (s)" yLabel="jarak s (m)" xMax={sum.slides ? Math.max(0.5, sum.T) : 1} yMax={L}
            series={[{ name: 'Jarak tempuh (s)', color: '#2E6F40', points: sim.current.samples.map((q) => ({ x: q.t, y: q.s })) }]} />
          <LineChart xLabel="waktu (s)" yLabel="kecepatan v (m/s)" xMax={sum.slides ? Math.max(0.5, sum.T) : 1} yMax={Math.max(1, sum.vEnd * 1.1)}
            series={[{ name: 'Kecepatan (v)', color: '#e11d48', points: sim.current.samples.map((q) => ({ x: q.t, y: q.v })) }]} />
        </div>
        <p className="mt-2 text-xs text-slate-500">Grafik s–t melengkung (parabola) dan grafik v–t lurus, tanda gerak lurus berubah beraturan dengan a = g(sin θ − μ cos θ).</p>
      </Panel>
    </div>
  );
}

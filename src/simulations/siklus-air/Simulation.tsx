import { useRef, useState } from 'react';
import { Eye, Gauge, LineChart as ChartIcon, Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import Slider from '../../components/sim/Slider';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import Toggles from '../../components/sim/Toggles';
import Insight from '../../components/sim/Insight';
import LineChart from '../../components/sim/LineChart';
import { useAnimationFrame } from '../../hooks/useAnimationFrame';
import { pathLength, pointAt, type P } from '../../utils/path';

const VW = 800, VH = 440, SEA_Y = 330, COAST = 340, CLOUD_Y = 104;
const LAND: P[] = [{ x: COAST, y: SEA_Y }, { x: 420, y: 300 }, { x: 520, y: 228 }, { x: 600, y: 165 }, { x: 680, y: 228 }, { x: 800, y: 282 }];
const RIVER: P[] = [{ x: 596, y: 182 }, { x: 560, y: 222 }, { x: 540, y: 250 }, { x: 492, y: 268 }, { x: 452, y: 296 }, { x: 400, y: 312 }, { x: 360, y: 326 }, { x: 320, y: 334 }];
const RIVER_LEN = pathLength(RIVER);

const groundY = (x: number) => {
  if (x <= COAST) return SEA_Y;
  for (let i = 1; i < LAND.length; i++) if (x <= LAND[i].x) { const a = LAND[i - 1], b = LAND[i]; return a.y + ((x - a.x) / (b.x - a.x)) * (b.y - a.y); }
  return LAND[LAND.length - 1].y;
};
/** Kapasitas awan menahan air: makin dingin (di atas gunung) makin kecil → hujan orografis. */
const capacity = (x: number) => (x < COAST ? 12 : x < 470 ? 9 : x < 720 ? 4 : 7);

interface Cloud { x: number; w: number; id: number }
interface World {
  t: number; vapor: P[]; clouds: Cloud[]; drops: (P & { land: boolean })[]; landStore: number; riverPhase: number;
  evap: number; cond: number; rainSea: number; rainLand: number; runoff: number; acc: number; nextId: number;
  hist: { t: number; cloud: number; land: number }[]; nextHist: number;
}
const fresh = (): World => ({ t: 0, vapor: [], clouds: [], drops: [], landStore: 0, riverPhase: 0, evap: 0, cond: 0, rainSea: 0, rainLand: 0, runoff: 0, acc: 0, nextId: 1, hist: [{ t: 0, cloud: 0, land: 0 }], nextHist: 0.5 });

export default function SiklusAir() {
  const [temp, setTemp] = useState(28);
  const [wind, setWind] = useState(2);
  const [running, setRunning] = useState(true);
  const [fast, setFast] = useState(false);
  const [labels, setLabels] = useState(true);
  const w = useRef<World>(fresh());
  const [, setFrame] = useState(0);

  useAnimationFrame((rawDt) => {
    const dt = rawDt * (fast ? 2.5 : 1);
    const s = w.current;
    s.t += dt;
    // evaporasi: makin panas makin banyak uap
    s.acc += Math.max(0, temp - 4) * 0.32 * dt;
    while (s.acc >= 1) { s.acc -= 1; s.vapor.push({ x: 20 + Math.random() * 300, y: SEA_Y - 4 }); s.evap++; }
    // uap naik lalu mengembun jadi awan
    s.vapor = s.vapor.filter((v) => {
      v.y -= (45 + temp) * dt; v.x += wind * 7 * dt + (Math.random() - 0.5) * 20 * dt;
      if (v.y > CLOUD_Y + 6) return true;
      const near = s.clouds.find((c) => Math.abs(c.x - v.x) < 60);
      if (near) near.w += 1; else s.clouds.push({ x: v.x, w: 1, id: s.nextId++ });
      s.cond++;
      return false;
    });
    // awan bergerak terbawa angin, hujan bila melebihi kapasitas
    s.clouds = s.clouds.filter((c) => {
      c.x += (wind * 9 + 2) * dt;
      const excess = c.w - capacity(c.x);
      if (excess > 0 && Math.random() < Math.min(1, excess * 2.2 * dt)) {
        c.w -= 1;
        s.drops.push({ x: c.x + (Math.random() - 0.5) * 40, y: CLOUD_Y + 12, land: false });
      }
      return c.x < VW + 60 && c.w > 0.5;
    });
    // gabungkan awan yang berdekatan
    s.clouds.sort((a, b) => a.x - b.x);
    for (let i = s.clouds.length - 1; i > 0; i--) if (s.clouds[i].x - s.clouds[i - 1].x < 40) { s.clouds[i - 1].w += s.clouds[i].w; s.clouds.splice(i, 1); }
    // tetes hujan jatuh
    s.drops = s.drops.filter((d) => {
      d.y += 260 * dt; d.x += wind * 4 * dt;
      if (d.y < groundY(d.x)) return true;
      if (d.x <= COAST) s.rainSea++; else { s.rainLand++; s.landStore++; }
      return false;
    });
    // limpasan sungai kembali ke laut
    const flow = s.landStore * 0.35 * dt;
    s.landStore -= flow; s.runoff += flow;
    s.riverPhase += (20 + Math.min(80, s.landStore * 6)) * dt;
    if (s.t >= s.nextHist) { s.nextHist += 0.5; s.hist.push({ t: s.t, cloud: s.clouds.reduce((a, c) => a + c.w, 0), land: s.landStore }); if (s.hist.length > 400) s.hist.shift(); }
    setFrame((f) => f + 1);
  }, running);

  const s = w.current;
  const cloudWater = s.clouds.reduce((a, c) => a + c.w, 0);
  const totalRain = s.rainSea + s.rainLand;
  const landPct = totalRain ? (s.rainLand / totalRain) * 100 : 0;
  const riverDots = s.landStore > 0.3 || s.runoff > 0 ? Array.from({ length: Math.min(16, 3 + Math.round(s.landStore)) }, (_, i) => pointAt(RIVER, s.riverPhase + (i * RIVER_LEN) / Math.min(16, 3 + Math.round(s.landStore)), RIVER_LEN)) : [];
  const sunR = 22 + temp * 0.55;
  const active = { evap: temp > 4, cond: s.vapor.length > 0, prec: s.drops.length > 0, run: s.landStore > 0.5 };
  const stage = (x: number, y: number, t: string, on: boolean) => labels && (
    <g opacity={on ? 1 : 0.35}>
      <rect x={x - 48} y={y - 14} width="96" height="22" rx="11" className="fill-white/85 dark:fill-ink-900/85" />
      <text x={x} y={y + 2} textAnchor="middle" className="fill-ink-900 text-[11px] font-bold dark:fill-white">{t}</text>
    </g>
  );

  const insight = s.t < 4
    ? 'Panas matahari menguapkan air laut. Perhatikan uap air (titik biru muda) yang naik ke atas.'
    : totalRain < 3
      ? temp < 10 ? 'Suhu rendah membuat penguapan sangat lambat sehingga awan sulit terbentuk.' : 'Uap air mengembun menjadi awan. Awan akan menurunkan hujan saat tidak mampu lagi menahan air.'
      : wind < 1
        ? `Tanpa angin awan tetap di atas laut, jadi hampir semua hujan (${(100 - landPct).toFixed(0)}%) jatuh kembali ke laut. Daratan tidak kebagian.`
        : `Angin membawa awan ke daratan. Saat naik ke gunung, udara mendingin dan awan cepat menjadi hujan (hujan orografis). ${landPct.toFixed(0)}% hujan jatuh di darat, lalu mengalir kembali ke laut lewat sungai.`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5 lg:col-start-1 lg:row-start-1">
        <Panel title="Visualisasi" icon={<Eye size={16} />} actions={<span className="font-mono text-xs text-slate-500">{temp} °C · angin {wind} m/s</span>}>
          <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full rounded-xl" role="img" aria-label={`Siklus air: suhu ${temp} derajat, angin ${wind} meter per detik. ${s.clouds.length} awan, ${s.drops.length} tetes hujan sedang turun.`}>
            <defs>
              <linearGradient id="sa-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={temp > 30 ? '#7dd3fc' : '#bae6fd'} /><stop offset="100%" stopColor="#f0f9ff" /></linearGradient>
              <linearGradient id="sa-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#38bdf8" /><stop offset="100%" stopColor="#1d4ed8" /></linearGradient>
              <radialGradient id="sa-sun"><stop offset="0%" stopColor="#fde047" /><stop offset="70%" stopColor="#facc15" stopOpacity="0.6" /><stop offset="100%" stopColor="#facc15" stopOpacity="0" /></radialGradient>
            </defs>
            <rect width={VW} height={VH} fill="url(#sa-sky)" />
            <circle cx="70" cy="62" r={sunR * 1.9} fill="url(#sa-sun)" opacity={0.4 + temp / 80} />
            <circle cx="70" cy="62" r={sunR} fill="#facc15" />
            {/* laut & darat */}
            <rect x="0" y={SEA_Y} width={COAST + 10} height={VH - SEA_Y} fill="url(#sa-sea)" />
            <path d={`M${LAND.map((p) => `${p.x},${p.y}`).join(' L')} L800,440 L${COAST},440 Z`} fill="#4d7c0f" />
            <path d="M560,205 L600,165 L640,205 L620,198 L600,210 L580,198 Z" fill="white" opacity="0.85" />
            <path d={`M${RIVER.map((p) => `${p.x},${p.y}`).join(' L')}`} fill="none" stroke="#38bdf8" strokeWidth={4 + Math.min(6, s.landStore * 0.4)} strokeLinecap="round" strokeLinejoin="round" />
            {riverDots.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="2.5" fill="#e0f2fe" />)}
            {/* pohon */}
            {[380, 430, 700, 750].map((x) => { const y = groundY(x); return <g key={x}><rect x={x - 2} y={y - 18} width="4" height="18" fill="#713f12" /><circle cx={x} cy={y - 24} r="11" fill="#15803d" /></g>; })}
            {/* uap air */}
            {s.vapor.map((v, i) => <circle key={i} cx={v.x} cy={v.y} r="3" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="1" opacity="0.8" />)}
            {/* awan */}
            {s.clouds.map((c) => {
              const k = Math.sqrt(c.w) * 6 + 8;
              const dark = Math.min(1, c.w / capacity(c.x));
              const fill = `rgb(${Math.round(250 - dark * 110)},${Math.round(250 - dark * 100)},${Math.round(252 - dark * 85)})`;
              return (
                <g key={c.id} fill={fill}>
                  <circle cx={c.x - k * 0.8} cy={CLOUD_Y + 4} r={k * 0.7} />
                  <circle cx={c.x} cy={CLOUD_Y - k * 0.2} r={k} />
                  <circle cx={c.x + k * 0.85} cy={CLOUD_Y + 4} r={k * 0.75} />
                  <rect x={c.x - k * 1.4} y={CLOUD_Y + 2} width={k * 2.9} height={k * 0.72} rx={k * 0.36} />
                </g>
              );
            })}
            {/* hujan */}
            {s.drops.map((d, i) => <line key={i} x1={d.x} y1={d.y} x2={d.x - wind * 0.6} y2={d.y - 9} stroke="#2563eb" strokeWidth="2" strokeLinecap="round" />)}
            {/* panah angin */}
            {wind > 0 && <g opacity="0.6"><path d={`M330 40 h${30 + wind * 8}`} stroke="#0f172a" strokeWidth="2" markerEnd="url(#sa-ah)" /><text x="330" y="32" className="fill-slate-700 text-[10px] font-semibold">angin</text></g>}
            <defs><marker id="sa-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#0f172a" /></marker></defs>
            {stage(170, 300, '1 · Evaporasi', active.evap)}
            {stage(230, 160, '2 · Kondensasi', active.cond)}
            {stage(530, 150, '3 · Presipitasi', active.prec)}
            {stage(450, 360, '4 · Limpasan', active.run)}
          </svg>
          <div className="mt-4"><Readout items={[['Diuapkan', `${s.evap}`], ['Mengembun', `${s.cond}`], ['Air di awan', `${cloudWater.toFixed(0)}`], ['Hujan di laut', `${s.rainSea}`], ['Hujan di darat', `${s.rainLand}`], ['Kembali via sungai', `${s.runoff.toFixed(0)}`]]} /></div>
          <p className="mt-2 text-[11px] text-slate-500">Satuan berupa "paket air" agar mudah dihitung. Rasio antartahap lebih penting daripada angkanya.</p>
        </Panel>
        <Insight>{insight}</Insight>
      </div>

      <aside className="space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Slider label="Suhu permukaan laut" value={temp} min={0} max={40} unit="°C" onChange={setTemp} />
            <Slider label="Kecepatan angin ke darat" value={wind} min={0} max={10} unit="m/s" onChange={setWind} />
            <Toggles items={[['Tampilkan label tahap', labels, setLabels], ['Percepat waktu', fast, setFast]]} />
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setRunning((r) => !r)} className="btn-primary">{running ? <><Pause size={16} /> Jeda</> : <><Play size={16} /> Jalankan</>}</button>
              <button type="button" onClick={() => { w.current = fresh(); setFrame((f) => f + 1); }} className="btn-ghost"><RotateCcw size={16} /> Reset</button>
            </div>
          </div>
        </Panel>
        <Panel title="Neraca Air" icon={<Gauge size={16} />}>
          <Readout items={[['Total hujan', `${totalRain}`], ['Jatuh di darat', `${landPct.toFixed(0)}%`], ['Tersimpan di darat', s.landStore.toFixed(1)]]} />
          <p className="mt-3 text-[11px] text-slate-500">P = E + R + ΔS: hujan di darat akhirnya kembali ke laut lewat limpasan (R) atau tersimpan sementara (ΔS).</p>
        </Panel>
      </aside>

      <Panel className="lg:col-start-1 lg:row-start-2" title="Grafik Simpanan Air" icon={<ChartIcon size={16} />}>
        <LineChart xLabel="waktu (s)" yLabel="paket air" xMax={Math.max(10, s.t)} yMin={0}
          series={[{ name: 'Air di awan', color: '#64748b', points: s.hist.map((h) => ({ x: h.t, y: h.cloud })) }, { name: 'Air tersimpan di darat', color: '#2563eb', points: s.hist.map((h) => ({ x: h.t, y: h.land })) }]} />
      </Panel>
    </div>
  );
}

import { useRef, useState } from 'react';
import { Eye, Info, Pause, Play, RotateCcw, SlidersHorizontal, Table2 } from 'lucide-react';
import Slider from '../../components/sim/Slider';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import Segmented from '../../components/sim/Segmented';
import Toggles from '../../components/sim/Toggles';
import Insight from '../../components/sim/Insight';
import { useAnimationFrame } from '../../hooks/useAnimationFrame';
import { fmtID } from '../../utils/path';
import { pressable } from '../../utils/a11y';

// a: jarak rata-rata (SA), T: periode (hari), d: diameter (km)
export const PLANETS = [
  { id: 'merkurius', name: 'Merkurius', a: 0.387, T: 87.97, d: 4879, moons: 0, temp: '−173 s.d. 427 °C', color: '#a8a29e', r: 5, fact: 'Planet terkecil dan tercepat mengitari Matahari.' },
  { id: 'venus', name: 'Venus', a: 0.723, T: 224.7, d: 12104, moons: 0, temp: '± 464 °C', color: '#fbbf24', r: 8, fact: 'Planet terpanas karena atmosfer CO₂ yang tebal memerangkap panas.' },
  { id: 'bumi', name: 'Bumi', a: 1, T: 365.26, d: 12742, moons: 1, temp: '± 15 °C', color: '#3b82f6', r: 8.5, fact: 'Satu-satunya planet yang diketahui memiliki kehidupan.' },
  { id: 'mars', name: 'Mars', a: 1.524, T: 687, d: 6779, moons: 2, temp: '± −63 °C', color: '#dc2626', r: 6, fact: 'Disebut planet merah karena tanahnya kaya besi oksida.' },
  { id: 'jupiter', name: 'Jupiter', a: 5.203, T: 4331, d: 139820, moons: 95, temp: '± −110 °C', color: '#d97706', r: 17, fact: 'Planet terbesar. Bintik Merah Besarnya adalah badai raksasa.' },
  { id: 'saturnus', name: 'Saturnus', a: 9.537, T: 10747, d: 116460, moons: 146, temp: '± −140 °C', color: '#eab308', r: 14, fact: 'Cincinnya tersusun dari bongkahan es dan batuan.' },
  { id: 'uranus', name: 'Uranus', a: 19.19, T: 30589, d: 50724, moons: 28, temp: '± −195 °C', color: '#67e8f9', r: 11, fact: 'Berotasi dalam posisi "berbaring" dengan kemiringan sumbu sekitar 98°.' },
  { id: 'neptunus', name: 'Neptunus', a: 30.07, T: 59800, d: 49244, moons: 16, temp: '± −200 °C', color: '#4f46e5', r: 11, fact: 'Memiliki angin tercepat di tata surya, lebih dari 2.000 km/jam.' },
] as const;
type Zoom = 'semua' | 'dalam';
const VW = 820, VH = 520, CX = VW / 2, CY = VH / 2;

export default function TataSurya() {
  const [speed, setSpeed] = useState(60); // hari per detik
  const [tilt, setTilt] = useState(55);
  const [zoom, setZoom] = useState<Zoom>('semua');
  const [sel, setSel] = useState('bumi');
  const [cmp, setCmp] = useState('mars');
  const [running, setRunning] = useState(true);
  const [showOrbit, setShowOrbit] = useState(true);
  const [showLabel, setShowLabel] = useState(true);
  const day = useRef(0);
  const [, setFrame] = useState(0);
  useAnimationFrame((dt) => { day.current += dt * speed; setFrame((f) => f + 1); }, running);

  const list = zoom === 'dalam' ? PLANETS.slice(0, 4) : PLANETS;
  const k = Math.cos((tilt * Math.PI) / 180);
  const rawR = (a: number) => (zoom === 'dalam' ? 55 + (a / 1.524) * 330 : 46 + Math.sqrt(a / 30.07) * 350);
  const maxA = list[list.length - 1].a;
  const fit = Math.min(1, (CY - 24) / (rawR(maxA) * k)); // agar orbit terluar tetap muat saat dilihat dari atas
  const radius = (a: number) => rawR(a) * fit;
  const pos = (p: (typeof PLANETS)[number]) => {
    const ang = (2 * Math.PI * day.current) / p.T + p.a * 3; // fase awal berbeda tiap planet
    const R = radius(p.a);
    return { x: CX + R * Math.cos(ang), y: CY + R * Math.sin(ang) * k, z: Math.sin(ang), ang };
  };
  const planets = list.map((p) => ({ p, ...pos(p) })).sort((a, b) => a.z - b.z);
  const P = PLANETS.find((x) => x.id === sel)!;
  const C = PLANETS.find((x) => x.id === cmp)!;
  const years = day.current / 365.26;
  const scale = (z: number) => 1 + z * 0.18 * Math.sin((tilt * Math.PI) / 180); // efek kedalaman

  const ratio = C.T / P.T;
  const insight = sel === cmp
    ? 'Pilih dua planet berbeda untuk membandingkan periode orbitnya.'
    : `Saat ${P.name} mengelilingi Matahari 1 kali, ${C.name} menempuh ${(1 / ratio).toFixed(2)} putaran. Makin jauh dari Matahari, orbit makin panjang dan geraknya makin lambat, sesuai Hukum III Kepler.`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5 lg:col-start-1 lg:row-start-1">
        <Panel title="Visualisasi" icon={<Eye size={16} />} actions={<span className="font-mono text-xs text-slate-500">hari ke-{fmtID(Math.floor(day.current))} · {years.toFixed(2)} th Bumi</span>}>
          <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full rounded-xl bg-[#0b1120]" role="group" aria-label={`Tata surya, hari ke-${Math.floor(day.current)}. Planet terpilih ${P.name}.`}>
            <defs>
              <radialGradient id="ts-sun"><stop offset="0%" stopColor="#fff7ed" /><stop offset="35%" stopColor="#fde047" /><stop offset="70%" stopColor="#f97316" stopOpacity="0.6" /><stop offset="100%" stopColor="#f97316" stopOpacity="0" /></radialGradient>
              <radialGradient id="ts-shade" cx="35%" cy="35%"><stop offset="0%" stopColor="white" stopOpacity="0.45" /><stop offset="60%" stopColor="white" stopOpacity="0" /><stop offset="100%" stopColor="black" stopOpacity="0.45" /></radialGradient>
            </defs>
            {Array.from({ length: 90 }, (_, i) => <circle key={i} cx={(i * 137.5) % VW} cy={(i * 89.3) % VH} r={i % 7 === 0 ? 1.4 : 0.7} fill="white" opacity={0.35 + (i % 5) * 0.1} />)}
            {showOrbit && list.map((p) => (
              <ellipse key={p.id} cx={CX} cy={CY} rx={radius(p.a)} ry={radius(p.a) * k} fill="none" stroke={p.id === sel || p.id === cmp ? p.color : '#475569'} strokeOpacity={p.id === sel || p.id === cmp ? 0.9 : 0.5} strokeWidth={p.id === sel || p.id === cmp ? 2 : 1} />
            ))}
            {planets.filter((q) => q.z < 0).map((q) => <PlanetDot key={q.p.id} q={q} s={scale(q.z)} sel={sel} onPick={setSel} label={showLabel} />)}
            <circle cx={CX} cy={CY} r={zoom === 'dalam' ? 46 : 36} fill="url(#ts-sun)" />
            <circle cx={CX} cy={CY} r={zoom === 'dalam' ? 22 : 16} fill="#fde047" />
            {planets.filter((q) => q.z >= 0).map((q) => <PlanetDot key={q.p.id} q={q} s={scale(q.z)} sel={sel} onPick={setSel} label={showLabel} />)}
          </svg>
          <p className="mt-2 text-xs text-slate-500">Klik planet untuk melihat datanya. Ukuran planet dan jarak tidak sesuai skala asli agar semuanya terlihat.</p>
        </Panel>
        <Insight>{insight}</Insight>
      </div>

      <aside className="space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Slider label="Kecepatan waktu" value={speed} min={1} max={2000} unit="hari/s" onChange={setSpeed} />
            <Slider label="Sudut pandang (kemiringan)" value={tilt} min={0} max={80} unit="°" onChange={setTilt} />
            <Segmented label="Tampilan" value={zoom} onChange={setZoom} options={[{ id: 'semua', label: '8 planet' }, { id: 'dalam', label: 'Planet dalam' }]} />
            <Toggles items={[['Tampilkan orbit', showOrbit, setShowOrbit], ['Tampilkan nama planet', showLabel, setShowLabel]]} />
            <div>
              <label htmlFor="cmp" className="text-sm font-semibold">Bandingkan {P.name} dengan</label>
              <select id="cmp" value={cmp} onChange={(e) => setCmp(e.target.value)} className="mt-2 w-full rounded-lg border border-surface-line bg-paper px-3 py-2 text-sm dark:border-ink-600 dark:bg-ink-950">
                {PLANETS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setRunning((r) => !r)} className="btn-primary">{running ? <><Pause size={16} /> Jeda</> : <><Play size={16} /> Jalankan</>}</button>
              <button type="button" onClick={() => { day.current = 0; setFrame((f) => f + 1); }} className="btn-ghost"><RotateCcw size={16} /> Reset</button>
            </div>
          </div>
        </Panel>
        <Panel title={P.name} icon={<Info size={16} />}>
          <Readout items={[['Jarak rata-rata', `${P.a} SA`], ['Periode orbit', P.T < 1000 ? `${fmtID(P.T, 1)} hari` : `${(P.T / 365.26).toFixed(1)} tahun`], ['Diameter', `${fmtID(P.d)} km`], ['Satelit', `${P.moons}`], ['Suhu', P.temp], ['Orbit selesai', `${(day.current / P.T).toFixed(2)}×`]]} />
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{P.fact}</p>
        </Panel>
      </aside>

      <Panel className="lg:col-start-1 lg:row-start-2" title="Uji Hukum III Kepler" icon={<Table2 size={16} />}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead><tr className="text-left text-xs text-slate-500"><th className="pb-2 font-medium">Planet</th><th className="pb-2 font-medium">a (SA)</th><th className="pb-2 font-medium">T (tahun)</th><th className="pb-2 font-medium">T²</th><th className="pb-2 font-medium">a³</th><th className="pb-2 font-medium">T² ÷ a³</th></tr></thead>
            <tbody className="font-mono">
              {PLANETS.map((p) => { const T = p.T / 365.26; return (
                <tr key={p.id} {...pressable(() => setSel(p.id), `Tampilkan data ${p.name}`, { pressed: p.id === sel })} className={`cursor-pointer border-t border-surface-line dark:border-ink-600 ${p.id === sel ? 'bg-brand-50 font-bold dark:bg-ink-950' : 'hover:bg-paper dark:hover:bg-ink-950'}`}>
                  <td className="py-1.5 font-sans"><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />{p.name}</td>
                  <td>{p.a}</td><td>{T.toFixed(2)}</td><td>{fmtID(T * T, 2)}</td><td>{fmtID(p.a ** 3, 2)}</td><td className="text-brand-700 dark:text-leaf-300">{((T * T) / p.a ** 3).toFixed(3)}</td>
                </tr>
              ); })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-slate-500">Kolom terakhir hampir selalu 1. Artinya T² sebanding dengan a³ untuk semua planet.</p>
      </Panel>
    </div>
  );
}

function PlanetDot({ q, s, sel, onPick, label }: { q: { p: (typeof PLANETS)[number]; x: number; y: number }; s: number; sel: string; onPick: (id: string) => void; label: boolean }) {
  const { p, x, y } = q;
  const r = p.r * s;
  return (
    <g className="cursor-pointer" {...pressable(() => onPick(p.id), `Pilih planet ${p.name}`, { pressed: p.id === sel })}>
      <circle cx={x} cy={y} r={r + 8} fill="transparent" />
      {p.id === 'saturnus' && <ellipse cx={x} cy={y} rx={r * 2} ry={r * 0.6} fill="none" stroke="#fde68a" strokeWidth="3" opacity="0.8" />}
      <circle cx={x} cy={y} r={r} fill={p.color} />
      <circle cx={x} cy={y} r={r} fill="url(#ts-shade)" />
      {p.id === sel && <circle cx={x} cy={y} r={r + 6} fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="3 3" />}
      {label && <text x={x} y={y - r - 7} textAnchor="middle" className="text-[11px] font-semibold" fill="#e2e8f0">{p.name}</text>}
    </g>
  );
}

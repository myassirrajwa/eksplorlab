import { useMemo, useRef, useState } from 'react';
import { Eye, Gauge, Pause, Play, RotateCcw, RotateCw, SlidersHorizontal } from 'lucide-react';
import Slider from '../../components/sim/Slider';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import Toggles from '../../components/sim/Toggles';
import Insight from '../../components/sim/Insight';
import { useAnimationFrame } from '../../hooks/useAnimationFrame';

const MOD = 3; // jari-jari jarak bagi per gigi (px)
const COLORS = ['#2E6F40', '#2563eb', '#d97706'];

/** Profil roda gigi sederhana (gigi trapesium) dengan N gigi dan jari-jari bagi r. */
export function gearPath(N: number, r: number) {
  const ro = r + 3.4, rr = r - 3.8, hp = Math.PI / N, bw = hp * 0.56, tw = hp * 0.3;
  const pt = (rad: number, a: number) => `${(rad * Math.cos(a)).toFixed(2)},${(rad * Math.sin(a)).toFixed(2)}`;
  let d = '';
  for (let k = 0; k < N; k++) {
    const a = (2 * Math.PI * k) / N;
    d += `${k ? 'L' : 'M'}${pt(rr, a - hp)} L${pt(rr, a - bw)} L${pt(ro, a - tw)} L${pt(ro, a + tw)} L${pt(rr, a + bw)} `;
  }
  return d + 'Z';
}

/** Sudut roda j yang bersinggungan di sisi kanan roda i (gigi i di 0 rad ↔ celah j di π rad). */
export const meshAngle = (thetaI: number, Ni: number, Nj: number) => Math.PI + Math.PI / Nj - (Ni / Nj) * thetaI;

function Gear({ cx, cy, N, theta, color, label }: { cx: number; cy: number; N: number; theta: number; color: string; label: string }) {
  const r = N * MOD;
  const d = useMemo(() => gearPath(N, r), [N, r]);
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <g transform={`rotate(${(theta * 180) / Math.PI})`}>
        <path d={d} fill={color} fillOpacity="0.9" stroke="#1A241E" strokeWidth="1.5" strokeLinejoin="round" />
        <circle r={r * 0.68} fill="none" stroke="white" strokeOpacity="0.35" strokeWidth="2" />
        {[0, 1, 2, 3].map((k) => <line key={k} x1="0" y1="0" x2={r * 0.68 * Math.cos((k * Math.PI) / 2)} y2={r * 0.68 * Math.sin((k * Math.PI) / 2)} stroke="white" strokeOpacity="0.35" strokeWidth="4" />)}
        <circle cx={r * 0.5} cy="0" r={Math.max(4, r * 0.09)} fill="white" />
      </g>
      <circle r={Math.max(8, r * 0.16)} className="fill-paper stroke-ink-900 dark:fill-ink-950" strokeWidth="2" />
      <text y={r + 26} textAnchor="middle" className="fill-ink-900 text-[13px] font-bold dark:fill-white">{label}</text>
    </g>
  );
}

export default function RodaGigi() {
  const [N1, setN1] = useState(12);
  const [N2, setN2] = useState(24);
  const [N3, setN3] = useState(18);
  const [third, setThird] = useState(false);
  const [rpm, setRpm] = useState(30);
  const [running, setRunning] = useState(true);
  const [showArrow, setShowArrow] = useState(true);
  const th1 = useRef(0);
  const [, setFrame] = useState(0);

  useAnimationFrame((dt) => { th1.current += ((rpm * 2 * Math.PI) / 60) * dt; setFrame((f) => f + 1); }, running);

  const r1 = N1 * MOD, r2 = N2 * MOD, r3 = N3 * MOD;
  const maxR = Math.max(r1, r2, third ? r3 : 0);
  const contentW = 2 * (r1 + r2 + (third ? r3 : 0)) + 60;
  const W = Math.max(640, contentW), H = Math.max(320, 2 * maxR + 90), cy = H / 2 - 10;
  const c1 = (W - contentW) / 2 + 30 + r1, c2 = c1 + r1 + r2, c3 = c2 + r2 + r3;
  const t1 = th1.current, t2 = meshAngle(t1, N1, N2), t3 = meshAngle(t2, N2, N3);

  const rpm2 = (rpm * N1) / N2, rpm3 = (rpm * N1) / N3;
  const turns = [t1 / (2 * Math.PI), (th1.current * N1) / N2 / (2 * Math.PI), (th1.current * N1) / N3 / (2 * Math.PI)];
  const i12 = N2 / N1, iTot = (third ? N3 : N2) / N1;
  const dirs = ['searah jarum jam', 'berlawanan jarum jam', 'searah jarum jam'];

  const arrow = (cx: number, r: number, cw: boolean, color: string) => {
    const R = r + 16, a0 = -2.2, a1 = -0.9;
    const [s, e] = cw ? [a0, a1] : [a1, a0];
    return <path d={`M${cx + R * Math.cos(s)} ${cy + R * Math.sin(s)} A${R} ${R} 0 0 ${cw ? 1 : 0} ${cx + R * Math.cos(e)} ${cy + R * Math.sin(e)}`} fill="none" stroke={color} strokeWidth="3" markerEnd={`url(#rg-${color.slice(1)})`} />;
  };

  const insight = third
    ? `Roda gigi tengah (perantara) hanya membalik arah. Rasio total cukup dihitung dari roda pertama dan terakhir: ${N3} ÷ ${N1} = ${iTot.toFixed(2)}, berapa pun ukuran roda tengahnya.`
    : i12 > 1
      ? `Roda kecil memutar roda besar: putaran melambat ${i12.toFixed(2)}× tetapi torsinya menjadi ${i12.toFixed(2)}× lebih kuat. Ini prinsip gir sepeda saat menanjak.`
      : i12 < 1
        ? `Roda besar memutar roda kecil: putaran menjadi ${(1 / i12).toFixed(2)}× lebih cepat, tetapi torsinya berkurang.`
        : 'Jumlah gigi sama, jadi kecepatan putarnya sama. Arahnya tetap berlawanan.';

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <Panel title="Visualisasi" icon={<Eye size={16} />} actions={<span className="font-mono text-xs text-slate-500">input {rpm} rpm</span>}>
          <svg viewBox={`0 0 ${W} ${H}`} className="max-h-[460px] w-full rounded-xl bg-paper dark:bg-ink-950" role="img" aria-label={`Roda gigi ${N1} gigi memutar roda ${N2} gigi${third ? ` dan roda ${N3} gigi` : ''}. Rasio ${iTot.toFixed(2)}.`}>
            <defs>{COLORS.map((c) => <marker key={c} id={`rg-${c.slice(1)}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill={c} /></marker>)}</defs>
            <Gear cx={c1} cy={cy} N={N1} theta={t1} color={COLORS[0]} label={`Penggerak · ${N1} gigi`} />
            <Gear cx={c2} cy={cy} N={N2} theta={t2} color={COLORS[1]} label={`Roda 2 · ${N2} gigi`} />
            {third && <Gear cx={c3} cy={cy} N={N3} theta={t3} color={COLORS[2]} label={`Roda 3 · ${N3} gigi`} />}
            {showArrow && rpm > 0 && <>{arrow(c1, r1, true, COLORS[0])}{arrow(c2, r2, false, COLORS[1])}{third && arrow(c3, r3, true, COLORS[2])}</>}
          </svg>
          <p className="mt-2 text-xs text-slate-500">Titik putih di tiap roda membantu menghitung jumlah putaran. Panah menunjukkan arah putar.</p>
        </Panel>
        <Insight>{insight}</Insight>
      </div>

      <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Slider label="Gigi penggerak (N₁)" value={N1} min={8} max={40} onChange={setN1} />
            <Slider label="Gigi roda 2 (N₂)" value={N2} min={8} max={48} onChange={setN2} />
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={third} onChange={(e) => setThird(e.target.checked)} />Tambah roda gigi ketiga</label>
            {third && <Slider label="Gigi roda 3 (N₃)" value={N3} min={8} max={48} onChange={setN3} />}
            <Slider label="Kecepatan penggerak" value={rpm} min={0} max={60} unit="rpm" onChange={setRpm} />
            <Toggles items={[['Tampilkan arah putar', showArrow, setShowArrow]]} />
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setRunning((r) => !r)} className="btn-primary">{running ? <><Pause size={16} /> Jeda</> : <><Play size={16} /> Putar</>}</button>
              <button type="button" onClick={() => { th1.current = 0; setFrame((f) => f + 1); }} className="btn-ghost"><RotateCcw size={16} /> Reset</button>
            </div>
          </div>
        </Panel>
        <Panel title="Hasil Perhitungan" icon={<Gauge size={16} />}>
          <Readout items={[['Rasio i (N₂ ÷ N₁)', i12.toFixed(2)], ['Rasio total', iTot.toFixed(2)], ['Torsi keluaran', `${iTot.toFixed(2)}× input`]]} />
          <table className="mt-3 w-full text-xs">
            <thead><tr className="text-left text-slate-500"><th className="pb-1 font-medium">Roda</th><th className="pb-1 font-medium">rpm</th><th className="pb-1 font-medium">Putaran</th><th className="pb-1 font-medium">Arah</th></tr></thead>
            <tbody>
              {[[rpm, 0], [rpm2, 1], ...(third ? [[rpm3, 2]] : [])].map(([v, i]) => (
                <tr key={i} className="border-t border-surface-line dark:border-ink-600">
                  <td className="py-1.5 font-bold" style={{ color: COLORS[i] }}>{i + 1}</td>
                  <td className="font-mono">{v.toFixed(1)}</td>
                  <td className="font-mono">{turns[i].toFixed(2)}</td>
                  <td className="flex items-center gap-1 py-1.5">{i === 1 ? <RotateCcw size={12} /> : <RotateCw size={12} />}{dirs[i]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </aside>
    </div>
  );
}

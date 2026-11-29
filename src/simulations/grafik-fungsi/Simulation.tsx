import { useMemo, useState } from 'react';
import { Eye, Gauge, Pin, SlidersHorizontal, Trash2 } from 'lucide-react';
import Slider from '../../components/sim/Slider';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import Segmented from '../../components/sim/Segmented';
import Toggles from '../../components/sim/Toggles';
import Insight from '../../components/sim/Insight';

type Kind = 'linear' | 'kuadrat' | 'sinus';
const VW = 640, VH = 520, PAD = 28, X0 = -10, X1 = 10, Y0 = -10, Y1 = 10;
const sx = (x: number) => PAD + ((x - X0) / (X1 - X0)) * (VW - 2 * PAD);
const sy = (y: number) => VH - PAD - ((y - Y0) / (Y1 - Y0)) * (VH - 2 * PAD);
const ix = (px: number) => X0 + ((px - PAD) / (VW - 2 * PAD)) * (X1 - X0);
const PIN_COL = ['#94a3b8', '#a78bfa', '#f472b6'];

const num = (v: number, d = 2) => { const r = +v.toFixed(d); return Object.is(r, -0) ? '0' : String(r); };
const term = (c: number, s: string, first = false) => {
  if (Math.abs(c) < 1e-9) return '';
  const sign = c < 0 ? (first ? '−' : ' − ') : first ? '' : ' + ';
  const a = Math.abs(c);
  return `${sign}${a === 1 && s ? '' : num(a)}${s}`;
};

export interface Params { m: number; c: number; a: number; b: number; qc: number; A: number; B: number; D: number }

export function makeFn(kind: Kind, p: Params) {
  if (kind === 'linear') return { f: (x: number) => p.m * x + p.c, label: `y = ${(term(p.m, 'x', true) + term(p.c, '')) || '0'}` };
  if (kind === 'kuadrat') return { f: (x: number) => p.a * x * x + p.b * x + p.qc, label: `y = ${(term(p.a, 'x²', true) + term(p.b, 'x', !p.a) + term(p.qc, '', !p.a && !p.b)) || '0'}` };
  return { f: (x: number) => p.A * Math.sin(p.B * x) + p.D, label: `y = ${num(p.A)} sin(${num(p.B)}x)${term(p.D, '')}` };
}

const pathOf = (f: (x: number) => number) => {
  let d = '', pen = false;
  for (let i = 0; i <= 600; i++) {
    const x = X0 + (i / 600) * (X1 - X0), y = f(x);
    if (!Number.isFinite(y) || y < Y0 - 40 || y > Y1 + 40) { pen = false; continue; }
    d += `${pen ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`;
    pen = true;
  }
  return d;
};

export default function GrafikFungsi() {
  const [kind, setKind] = useState<Kind>('linear');
  const [p, setP] = useState<Params>({ m: 1, c: 2, a: 1, b: -2, qc: -3, A: 3, B: 1, D: 0 });
  const [showPts, setShowPts] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [pins, setPins] = useState<{ label: string; d: string }[]>([]);
  const [hover, setHover] = useState<number | null>(null);
  const set = (k: keyof Params) => (v: number) => setP((o) => ({ ...o, [k]: v }));

  const { f, label } = useMemo(() => makeFn(kind, p), [kind, p]);
  const d = useMemo(() => pathOf(f), [f]);

  // titik-titik penting
  const info = useMemo(() => {
    const pts: { x: number; y: number; t: string }[] = [];
    const items: [string, string][] = [];
    if (kind === 'linear') {
      pts.push({ x: 0, y: p.c, t: `(0, ${num(p.c)})` });
      if (p.m !== 0) pts.push({ x: -p.c / p.m, y: 0, t: `(${num(-p.c / p.m)}, 0)` });
      items.push(['Gradien (m)', num(p.m)], ['Potong sumbu y', num(p.c)], ['Potong sumbu x', p.m !== 0 ? num(-p.c / p.m) : p.c === 0 ? 'semua x' : 'tidak ada'], ['Arah garis', p.m > 0 ? 'naik' : p.m < 0 ? 'turun' : 'mendatar']);
    } else if (kind === 'kuadrat') {
      const { a, b, qc } = p;
      if (a === 0) { items.push(['Catatan', 'a = 0 → linear']); return { pts, items, D: null as number | null }; }
      const xp = -b / (2 * a), yp = f(xp), D = b * b - 4 * a * qc;
      pts.push({ x: xp, y: yp, t: `puncak (${num(xp)}, ${num(yp)})` }, { x: 0, y: qc, t: `(0, ${num(qc)})` });
      if (D >= 0) {
        const r1 = (-b - Math.sqrt(D)) / (2 * a), r2 = (-b + Math.sqrt(D)) / (2 * a);
        pts.push({ x: r1, y: 0, t: num(r1) });
        if (D > 1e-9) pts.push({ x: r2, y: 0, t: num(r2) });
      }
      items.push(['Titik puncak', `(${num(xp)}, ${num(yp)})`], ['Diskriminan D', num(D)], ['Akar real', D > 1e-9 ? '2 akar' : Math.abs(D) <= 1e-9 ? '1 akar (kembar)' : 'tidak ada'], ['Parabola', a > 0 ? 'terbuka ke atas' : 'terbuka ke bawah']);
      return { pts, items, D };
    } else {
      items.push(['Amplitudo', num(Math.abs(p.A))], ['Periode T', num((2 * Math.PI) / p.B)], ['Nilai maks', num(p.D + Math.abs(p.A))], ['Nilai min', num(p.D - Math.abs(p.A))]);
      for (let k = -6; k <= 6; k++) { const x = (Math.PI / 2 + 2 * Math.PI * k) / p.B; if (x >= X0 && x <= X1) pts.push({ x, y: f(x), t: '' }); }
      return { pts, items, D: null as number | null };
    }
    return { pts, items, D: null as number | null };
  }, [kind, p, f]);

  const insight = (() => {
    if (kind === 'linear') return p.m === 0 ? 'Saat m = 0 garisnya mendatar: nilai y selalu sama berapa pun x-nya.' : `Setiap x bertambah 1, nilai y ${p.m > 0 ? 'bertambah' : 'berkurang'} ${num(Math.abs(p.m))}. Itulah arti gradien.`;
    if (kind === 'kuadrat') {
      if (p.a === 0) return 'Jika a = 0, suku x² hilang dan grafiknya berubah menjadi garis lurus.';
      const D = info.D ?? 0;
      return D > 1e-9 ? `D = ${num(D)} > 0, jadi parabola memotong sumbu x di dua titik.` : Math.abs(D) <= 1e-9 ? 'Tepat! D = 0, parabola hanya menyinggung sumbu x di satu titik (puncaknya).' : `D = ${num(D)} < 0, parabola tidak menyentuh sumbu x sama sekali.`;
    }
    return `Gelombang berulang setiap ${num((2 * Math.PI) / p.B)} satuan. Memperbesar B membuat gelombang lebih rapat, memperbesar A membuatnya lebih tinggi.`;
  })();

  const grid = Array.from({ length: 21 }, (_, i) => i - 10);
  const hy = hover !== null ? f(hover) : null;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <Panel title="Bidang Kartesius" icon={<Eye size={16} />} actions={<span className="font-mono text-xs font-semibold text-brand-700 dark:text-leaf-300">{label}</span>}>
          <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full touch-none rounded-xl bg-paper dark:bg-ink-950" role="img" aria-label={`Grafik ${label}`}
            onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const x = ix(((e.clientX - r.left) / r.width) * VW); setHover(x >= X0 && x <= X1 ? x : null); }}
            onPointerLeave={() => setHover(null)}>
            {showGrid && grid.map((v) => (
              <g key={v}>
                <line x1={sx(v)} x2={sx(v)} y1={PAD} y2={VH - PAD} className="stroke-surface-line dark:stroke-ink-700" />
                <line x1={PAD} x2={VW - PAD} y1={sy(v)} y2={sy(v)} className="stroke-surface-line dark:stroke-ink-700" />
              </g>
            ))}
            <line x1={PAD} x2={VW - PAD} y1={sy(0)} y2={sy(0)} className="stroke-slate-500" strokeWidth="1.5" />
            <line x1={sx(0)} x2={sx(0)} y1={PAD} y2={VH - PAD} className="stroke-slate-500" strokeWidth="1.5" />
            {grid.filter((v) => v !== 0 && v % 2 === 0).map((v) => (
              <g key={`l${v}`} className="fill-slate-500 text-[10px]">
                <text x={sx(v)} y={sy(0) + 14} textAnchor="middle">{v}</text>
                <text x={sx(0) - 6} y={sy(v) + 3} textAnchor="end">{v}</text>
              </g>
            ))}
            <text x={VW - PAD} y={sy(0) - 6} textAnchor="end" className="fill-slate-500 text-[12px] font-bold">x</text>
            <text x={sx(0) + 8} y={PAD + 4} className="fill-slate-500 text-[12px] font-bold">y</text>
            {pins.map((pin, i) => <path key={i} d={pin.d} fill="none" stroke={PIN_COL[i]} strokeWidth="2.5" strokeDasharray="6 5" />)}
            <path d={d} fill="none" className="stroke-brand-600 dark:stroke-leaf-400" strokeWidth="3.5" strokeLinejoin="round" />
            {showPts && info.pts.filter((q) => q.x >= X0 && q.x <= X1 && q.y >= Y0 && q.y <= Y1).map((q, i) => (
              <g key={i}>
                <circle cx={sx(q.x)} cy={sy(q.y)} r="6" className="fill-amber-500 stroke-white" strokeWidth="2" />
                {q.t && <text x={sx(q.x) + 9} y={sy(q.y) - 9} className="fill-ink-900 stroke-paper text-[11px] font-semibold dark:fill-white dark:stroke-ink-950" strokeWidth="3" paintOrder="stroke">{q.t}</text>}
              </g>
            ))}
            {hover !== null && hy !== null && hy >= Y0 && hy <= Y1 && (
              <g>
                <line x1={sx(hover)} x2={sx(hover)} y1={sy(0)} y2={sy(hy)} stroke="#e11d48" strokeDasharray="3 3" />
                <circle cx={sx(hover)} cy={sy(hy)} r="5" fill="#e11d48" />
                <text x={sx(hover) + 8} y={sy(hy) + 18} className="fill-rose-600 stroke-paper font-mono text-[11px] font-bold dark:stroke-ink-950" strokeWidth="3" paintOrder="stroke">({num(hover)}, {num(hy)})</text>
              </g>
            )}
          </svg>
          <p className="mt-2 text-xs text-slate-500">Arahkan kursor (atau sentuh) di grafik untuk membaca nilai f(x). Titik oranye menandai titik penting.</p>
          {pins.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
              {pins.map((pin, i) => <span key={i} className="inline-flex items-center gap-1.5 font-mono"><span className="h-0.5 w-5" style={{ background: PIN_COL[i] }} />{pin.label}</span>)}
              <button type="button" onClick={() => setPins([])} className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:underline"><Trash2 size={12} /> Hapus pembanding</button>
            </div>
          )}
        </Panel>
        <Insight>{insight}</Insight>
      </div>

      <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Segmented label="Jenis fungsi" value={kind} onChange={(k) => { setKind(k); }} options={[{ id: 'linear', label: 'Linear' }, { id: 'kuadrat', label: 'Kuadrat' }, { id: 'sinus', label: 'Sinus' }]} />
            <p className="rounded-xl bg-paper px-3 py-2 text-center font-mono text-sm font-semibold dark:bg-ink-950">{kind === 'linear' ? 'y = mx + c' : kind === 'kuadrat' ? 'y = ax² + bx + c' : 'y = A sin(Bx) + D'}</p>
            {kind === 'linear' && <>
              <Slider label="Gradien (m)" value={p.m} min={-5} max={5} step={0.1} decimals={1} onChange={set('m')} />
              <Slider label="Konstanta (c)" value={p.c} min={-10} max={10} step={0.5} decimals={1} onChange={set('c')} />
            </>}
            {kind === 'kuadrat' && <>
              <Slider label="Koefisien a" value={p.a} min={-3} max={3} step={0.1} decimals={1} onChange={set('a')} />
              <Slider label="Koefisien b" value={p.b} min={-10} max={10} step={0.5} decimals={1} onChange={set('b')} />
              <Slider label="Konstanta c" value={p.qc} min={-10} max={10} step={0.5} decimals={1} onChange={set('qc')} />
            </>}
            {kind === 'sinus' && <>
              <Slider label="Amplitudo (A)" value={p.A} min={-6} max={6} step={0.5} decimals={1} onChange={set('A')} />
              <Slider label="Frekuensi (B)" value={p.B} min={0.25} max={4} step={0.25} decimals={2} onChange={set('B')} />
              <Slider label="Geser vertikal (D)" value={p.D} min={-5} max={5} step={0.5} decimals={1} onChange={set('D')} />
            </>}
            <Toggles items={[['Tandai titik penting', showPts, setShowPts], ['Tampilkan kisi', showGrid, setShowGrid]]} />
            <button type="button" disabled={pins.length >= 3} onClick={() => setPins((a) => [...a, { label, d }].slice(-3))} className="btn-ghost w-full disabled:opacity-50"><Pin size={16} /> Simpan sebagai pembanding</button>
          </div>
        </Panel>
        <Panel title="Hasil Analisis" icon={<Gauge size={16} />}>
          <Readout items={info.items} />
        </Panel>
      </aside>
    </div>
  );
}

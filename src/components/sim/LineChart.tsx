import { useMemo } from 'react';

export interface Series { name: string; color: string; points: { x: number; y: number }[] }

interface Props {
  series: Series[];
  xLabel: string;
  yLabel: string;
  height?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  ariaLabel?: string;
}

const W = 520;
const niceStep = (range: number) => {
  const raw = range / 4; const p = 10 ** Math.floor(Math.log10(raw || 1)); const n = raw / p;
  return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p;
};

/** Grafik garis SVG ringan untuk data real-time (tanpa library). */
export default function LineChart({ series, xLabel, yLabel, height = 220, xMax, yMin, yMax, ariaLabel }: Props) {
  const H = height, L = 46, R = 12, T = 14, B = 34;
  const { x1, y0, y1 } = useMemo(() => {
    const all = series.flatMap((s) => s.points);
    const x1v = xMax ?? Math.max(1, ...all.map((p) => p.x));
    const y0v = yMin ?? Math.min(0, ...all.map((p) => p.y));
    const y1v = yMax ?? Math.max(1, ...all.map((p) => p.y));
    return { x1: x1v, y0: y0v, y1: y1v === y0v ? y0v + 1 : y1v };
  }, [series, xMax, yMin, yMax]);
  const sx = (x: number) => L + (x / x1) * (W - L - R);
  const sy = (y: number) => T + (1 - (y - y0) / (y1 - y0)) * (H - T - B);
  const xs = niceStep(x1), ys = niceStep(y1 - y0);
  const xt: number[] = []; for (let v = 0; v <= x1 + 1e-9; v += xs) xt.push(v);
  const yt: number[] = []; for (let v = Math.ceil(y0 / ys) * ys; v <= y1 + 1e-9; v += ys) yt.push(v);
  const fmt = (v: number) => (Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(1));

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={ariaLabel ?? `Grafik ${yLabel} terhadap ${xLabel}`}>
        {yt.map((v) => (
          <g key={`y${v}`}>
            <line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} className="stroke-surface-line dark:stroke-ink-600" strokeWidth="1" />
            <text x={L - 6} y={sy(v) + 4} textAnchor="end" className="fill-slate-500 text-[10px]">{fmt(v)}</text>
          </g>
        ))}
        {xt.map((v) => (
          <text key={`x${v}`} x={sx(v)} y={H - B + 16} textAnchor="middle" className="fill-slate-500 text-[10px]">{fmt(v)}</text>
        ))}
        <line x1={L} x2={L} y1={T} y2={H - B} className="stroke-slate-400" />
        <line x1={L} x2={W - R} y1={sy(Math.max(y0, Math.min(0, y1)))} y2={sy(Math.max(y0, Math.min(0, y1)))} className="stroke-slate-400" />
        {series.map((s) => (
          <polyline key={s.name} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
            points={s.points.map((p) => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ')} />
        ))}
        <text x={(L + W - R) / 2} y={H - 4} textAnchor="middle" className="fill-slate-500 text-[11px] font-semibold">{xLabel}</text>
        <text x={12} y={(T + H - B) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(T + H - B) / 2})`} className="fill-slate-500 text-[11px] font-semibold">{yLabel}</text>
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-4 text-xs">
        {series.map((s) => (
          <span key={s.name} className="inline-flex items-center gap-1.5"><span className="h-2 w-4 rounded-full" style={{ background: s.color }} />{s.name}</span>
        ))}
      </figcaption>
    </figure>
  );
}

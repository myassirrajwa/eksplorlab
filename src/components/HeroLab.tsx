import { useMemo, useRef, useState } from 'react';
import { useAnimationFrame } from '../hooks/useAnimationFrame';
import { flightTime, maxHeight, maxRange, projectilePosition } from '../utils/physics';

const W = 420, H = 300, PAD = 36, V0 = 20, G = 9.8;
const SCALE = (W - PAD * 2) / ((V0 * V0) / G); // jangkauan maksimum (45°) pas lebar kanvas

/** Mini-simulasi gerak parabola di hero: geser sudut, bola meluncur ulang. */
export default function HeroLab() {
  const [angle, setAngle] = useState(55);
  const ball = useRef<SVGCircleElement>(null);
  const clock = useRef(0);
  const params = useMemo(() => ({ v0: V0, angleDeg: angle, g: G }), [angle]);
  const T = flightTime(params);

  const path = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const p = projectilePosition(params, (T * i) / 60);
      pts.push(`${(PAD + p.x * SCALE).toFixed(1)},${(H - PAD - p.y * SCALE).toFixed(1)}`);
    }
    return 'M' + pts.join(' L');
  }, [params, T]);

  useAnimationFrame((dt) => {
    clock.current += dt;
    const t = clock.current % (T + 0.6);
    const p = projectilePosition(params, Math.min(t, T));
    ball.current?.setAttribute('cx', String(PAD + p.x * SCALE));
    ball.current?.setAttribute('cy', String(H - PAD - Math.max(0, p.y) * SCALE));
  });

  return (
    <div className="card relative overflow-hidden p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="chip bg-brand-100 text-brand-800 dark:bg-brand-900/50 dark:text-brand-200">Coba sekarang</span>
        <span className="font-mono text-xs text-slate-400">gerak-parabola.sim</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="grid-bg w-full rounded-xl bg-paper dark:bg-ink-950" role="img" aria-label={`Lintasan proyektil dengan sudut ${angle} derajat`}>
        <line x1={PAD} y1={H - PAD} x2={W - 10} y2={H - PAD} className="stroke-slate-300 dark:stroke-ink-600" strokeWidth="2" />
        <path d={path} fill="none" className="stroke-brand-500" strokeWidth="2.5" strokeDasharray="6 6" />
        <g transform={`translate(${PAD} ${H - PAD}) rotate(${-angle})`}>
          <rect x="-4" y="-7" width="34" height="14" rx="5" className="fill-slate-700 dark:fill-slate-300" />
        </g>
        <circle cx={PAD} cy={H - PAD} r="11" className="fill-slate-800 dark:fill-slate-200" />
        <circle ref={ball} cx={PAD} cy={H - PAD} r="8" className="fill-leaf-400 stroke-leaf-600" strokeWidth="2" />
      </svg>
      <label htmlFor="hero-angle" className="mt-4 flex items-center justify-between text-sm font-semibold">
        Sudut tembak <span className="font-mono text-brand-600 dark:text-leaf-400">{angle}°</span>
      </label>
      <input id="hero-angle" type="range" min={10} max={80} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="mt-2 w-full accent-brand-600" />
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        {[
          ['Jarak', `${maxRange(params).toFixed(1)} m`],
          ['Tinggi maks', `${maxHeight(params).toFixed(1)} m`],
          ['Waktu', `${T.toFixed(2)} s`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg bg-paper px-2 py-2 dark:bg-ink-700">
            <dt className="text-slate-500 dark:text-slate-400">{k}</dt>
            <dd className="font-mono text-sm font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// Logika fisika Taman Gravitasi (murni, tanpa React) — jatuh bebas, pantulan, dan bidang miring.
import { DEG } from '../../utils/physics';

export interface Planet { id: string; name: string; g: number; rho: number; ground: string }

/** rho: perkiraan massa jenis udara di permukaan (kg/m³). Bulan tidak punya atmosfer. */
export const PLANETS: Planet[] = [
  { id: 'bulan', name: 'Bulan', g: 1.62, rho: 0, ground: '#94a3b8' },
  { id: 'mars', name: 'Mars', g: 3.71, rho: 0.02, ground: '#c2410c' },
  { id: 'bumi', name: 'Bumi', g: 9.8, rho: 1.2, ground: '#2E6F40' },
  { id: 'jupiter', name: 'Jupiter', g: 24.79, rho: 0.16, ground: '#b45309' },
];
export const planetById = (id: string) => PLANETS.find((p) => p.id === id) ?? PLANETS[2];

// Bola berjari-jari 10 cm dengan koefisien hambat bola 0,47.
const BALL_R = 0.1, CD = 0.47, AREA = Math.PI * BALL_R * BALL_R;
export const dragK = (rho: number) => 0.5 * rho * CD * AREA;

/* ---------------- Jatuh bebas & pantulan ---------------- */

export interface DropParams { h0: number; g: number; rho: number; m: number; e: number; drag: boolean }

export interface BallState {
  t: number;
  y: number; // ketinggian (m)
  v: number; // kecepatan, positif ke atas (m/s)
  bounces: number;
  impactT: number | null; // waktu tumbukan pertama
  impactV: number | null; // laju saat tumbukan pertama
  bounceH: number | null; // tinggi puncak setelah pantulan pertama
  rest: boolean;
}

export const initBall = (h0: number): BallState => ({ t: 0, y: h0, v: 0, bounces: 0, impactT: null, impactV: null, bounceH: null, rest: false });

const accel = (p: DropParams, v: number) => -p.g - (p.drag ? (dragK(p.rho) / p.m) * v * Math.abs(v) : 0);

/** Integrasi semi-implisit Euler dengan sub-langkah agar stabil di semua gravitasi. */
export function stepBall(s: BallState, p: DropParams, dt: number): BallState {
  if (s.rest) return s;
  const n = 10, h = dt / n;
  let { t, y, v, bounces, impactT, impactV, bounceH } = s;
  let rest = false;
  for (let i = 0; i < n; i++) {
    const prevV = v;
    v += accel(p, v) * h;
    y += v * h;
    t += h;
    if (bounces === 1 && bounceH === null && prevV > 0 && v <= 0) bounceH = y;
    if (y <= 0 && v < 0) {
      y = 0;
      if (bounces === 0) { impactT = t; impactV = -v; }
      v = -v * p.e;
      bounces++;
      if (v < 0.25 || bounces >= 40) { v = 0; rest = true; if (bounceH === null) bounceH = 0; break; }
    }
  }
  return { t, y, v, bounces, impactT, impactV, bounceH, rest };
}

/** Nilai teoretis tanpa hambatan udara. */
export const dropTheory = ({ h0, g, e }: DropParams) => ({
  tImpact: Math.sqrt((2 * h0) / g),
  vImpact: Math.sqrt(2 * g * h0),
  bounceH: e * e * h0,
});

/** Posisi bola pada selang waktu tetap sampai menyentuh tanah (foto stroboskop). */
export function strobePoints(p: DropParams, interval: number, max = 80) {
  const pts: number[] = [];
  let y = p.h0, v = 0, t = 0, next = 0;
  const h = 0.0005;
  while (y > 0 && pts.length < max && t < 120) {
    if (t >= next) { pts.push(y); next += interval; }
    v += accel(p, v) * h;
    y += v * h;
    t += h;
  }
  return pts;
}

export const energy = (m: number, g: number, y: number, v: number) => ({ ep: m * g * y, ek: 0.5 * m * v * v });

/* ---------------- Bidang miring ---------------- */

export interface InclineParams { angleDeg: number; mu: number; g: number; m: number; L: number }

/** Sudut kritis: balok mulai meluncur saat tan θ > μ (gesek statis ≈ kinetis, disederhanakan). */
export const criticalAngle = (mu: number) => Math.atan(mu) / DEG;

export function inclineSummary(p: InclineParams) {
  const th = p.angleDeg * DEG;
  const W = p.m * p.g;
  const N = W * Math.cos(th);
  const Wpar = W * Math.sin(th);
  const aRaw = p.g * (Math.sin(th) - p.mu * Math.cos(th));
  const slides = aRaw > 1e-6;
  const a = slides ? aRaw : 0;
  const f = slides ? p.mu * N : Wpar; // diam: gesek statis menyeimbangkan komponen berat
  const T = slides ? Math.sqrt((2 * p.L) / a) : Infinity;
  return { th, W, N, Wpar, f, a, slides, T, vEnd: slides ? a * T : 0, Fnet: p.m * a, thetaC: criticalAngle(p.mu) };
}

/** Langkah sumbu yang "rapi" (1, 2, 5, 10 × 10ⁿ). */
export const niceTick = (span: number, parts = 6) => {
  const raw = span / parts; const pw = 10 ** Math.floor(Math.log10(raw || 1)); const n = raw / pw;
  return (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * pw;
};

import { DEG, flightTime, maxHeight, maxRange, projectilePosition, type ProjectileParams } from '../../utils/physics';

export const GRAVITY_PRESETS = [
  { name: 'Bulan', g: 1.62 },
  { name: 'Mars', g: 3.71 },
  { name: 'Bumi', g: 9.8 },
  { name: 'Jupiter', g: 24.79 },
];

export const velocity = ({ v0, angleDeg, g }: ProjectileParams, t: number) => ({
  vx: v0 * Math.cos(angleDeg * DEG),
  vy: v0 * Math.sin(angleDeg * DEG) - g * t,
});

/** Titik-titik lintasan lengkap (untuk prediksi & jejak). */
export const trajectory = (p: ProjectileParams, n = 80) => {
  const T = flightTime(p);
  return Array.from({ length: n + 1 }, (_, i) => projectilePosition(p, (T * i) / n));
};

export const summary = (p: ProjectileParams) => ({ T: flightTime(p), R: maxRange(p), H: maxHeight(p) });
export { projectilePosition };

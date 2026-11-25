// Fungsi fisika murni (tanpa React) agar mudah dites.
export const DEG = Math.PI / 180;

export interface ProjectileParams { v0: number; angleDeg: number; g: number }

export const projectilePosition = ({ v0, angleDeg, g }: ProjectileParams, t: number) => ({
  x: v0 * Math.cos(angleDeg * DEG) * t,
  y: v0 * Math.sin(angleDeg * DEG) * t - 0.5 * g * t * t,
});

export const flightTime = ({ v0, angleDeg, g }: ProjectileParams) => (2 * v0 * Math.sin(angleDeg * DEG)) / g;
export const maxRange = ({ v0, angleDeg, g }: ProjectileParams) => (v0 * v0 * Math.sin(2 * angleDeg * DEG)) / g;
export const maxHeight = ({ v0, angleDeg, g }: ProjectileParams) => (v0 * Math.sin(angleDeg * DEG)) ** 2 / (2 * g);

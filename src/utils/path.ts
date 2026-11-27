export type P = { x: number; y: number };

/** Panjang total polyline. */
export const pathLength = (pts: P[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - pts[i].x, p.y - pts[i].y), 0);

/** Titik pada jarak d (dibungkus/loop) di sepanjang polyline. */
export function pointAt(pts: P[], d: number, total = pathLength(pts)): P {
  let r = ((d % total) + total) % total;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    if (r <= seg) { const k = seg ? r / seg : 0; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; }
    r -= seg;
  }
  return pts[pts.length - 1];
}

export const fmtID = (v: number, d = 0) => v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });

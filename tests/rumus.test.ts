// Menguji rumus inti setiap simulasi terhadap perhitungan manual / nilai buku teks.
import { describe, expect, it } from 'vitest';
import { flightTime, maxHeight, maxRange } from '../src/utils/physics';
import { criticalAngle, dropTheory, inclineSummary, initBall, stepBall, type DropParams } from '../src/simulations/taman-gravitasi/logic';
import { solve } from '../src/simulations/rangkaian-listrik/Simulation';
import { indicatorColor, phOf } from '../src/simulations/skala-ph/Simulation';
import { gearPath, meshAngle } from '../src/simulations/roda-gigi/Simulation';
import { deriv, equilibrium, rk4 } from '../src/simulations/simulator-ekosistem/Simulation';
import { demand, monthResult } from '../src/simulations/simulator-bisnis/Simulation';
import { PLANETS } from '../src/simulations/tata-surya/Simulation';
import { OUTCOMES } from '../src/simulations/peluang/Simulation';
import { makeFn } from '../src/simulations/grafik-fungsi/Simulation';
import { ATOMS, MOLECULES, REACTIONS, findMolecule, molById, mr, type El } from '../src/simulations/lab-kimia/molecules';

const simulateDrop = (p: DropParams) => { let b = initBall(p.h0); for (let i = 0; i < 20000 && !b.rest; i++) b = stepBall(b, p, 1 / 120); return b; };

describe('Gerak Parabola', () => {
  const p = { v0: 20, angleDeg: 30, g: 9.8 };
  it('jarak terjauh R = v₀² sin 2θ / g', () => expect(maxRange(p)).toBeCloseTo((400 * Math.sin(Math.PI / 3)) / 9.8, 6));
  it('waktu terbang T = 2 v₀ sin θ / g', () => expect(flightTime(p)).toBeCloseTo(2 * 20 * 0.5 / 9.8, 6));
  it('tinggi maksimum H = (v₀ sin θ)² / 2g', () => expect(maxHeight(p)).toBeCloseTo(100 / 19.6, 6));
  it('sudut 45° memberi jarak terjauh', () => {
    const best = [15, 30, 45, 60, 75].reduce((a, d) => (maxRange({ ...p, angleDeg: d }) > maxRange({ ...p, angleDeg: a }) ? d : a));
    expect(best).toBe(45);
  });
});

describe('Taman Gravitasi', () => {
  const bumi: DropParams = { h0: 20, g: 9.8, rho: 1.2, m: 1, e: 0.6, drag: false };
  it('teori jatuh bebas dari 20 m: t = 2,02 s, v = 19,8 m/s', () => {
    const t = dropTheory(bumi);
    expect(t.tImpact).toBeCloseTo(2.02, 2);
    expect(t.vImpact).toBeCloseTo(19.8, 1);
    expect(t.bounceH).toBeCloseTo(7.2, 6);
  });
  it('simulasi numerik cocok dengan teori (selisih < 1%)', () => {
    const b = simulateDrop(bumi), t = dropTheory(bumi);
    expect(Math.abs(b.impactT! - t.tImpact) / t.tImpact).toBeLessThan(0.01);
    expect(Math.abs(b.impactV! - t.vImpact) / t.vImpact).toBeLessThan(0.01);
  });
  it('tanpa udara, massa tidak memengaruhi waktu jatuh', () => {
    expect(simulateDrop({ ...bumi, m: 0.1 }).impactT).toBeCloseTo(simulateDrop({ ...bumi, m: 10 }).impactT!, 6);
  });
  it('dengan hambatan udara, bola ringan jatuh lebih lambat', () => {
    expect(simulateDrop({ ...bumi, drag: true, m: 0.1 }).impactT!).toBeGreaterThan(simulateDrop({ ...bumi, drag: true, m: 10 }).impactT! + 0.3);
  });
  it('bidang miring: a = g(sin θ − μ cos θ)', () => {
    const s = inclineSummary({ angleDeg: 30, mu: 0.2, g: 9.8, m: 2, L: 8 });
    expect(s.a).toBeCloseTo(9.8 * (0.5 - 0.2 * Math.cos(Math.PI / 6)), 6);
    expect(s.N).toBeCloseTo(2 * 9.8 * Math.cos(Math.PI / 6), 6);
  });
  it('balok diam bila sudut ≤ sudut kritis (tan θ ≤ μ)', () => {
    expect(criticalAngle(Math.tan((20 * Math.PI) / 180))).toBeCloseTo(20, 6);
    expect(inclineSummary({ angleDeg: 10, mu: 0.2, g: 9.8, m: 1, L: 8 }).slides).toBe(false);
  });
});

describe('Rangkaian Listrik', () => {
  it('seri: Rₜ = ΣR dan arus sama di tiap lampu', () => {
    const r = solve('seri', 12, [12, 12]);
    expect(r.Rt).toBe(24);
    expect(r.I).toBeCloseTo(0.5, 9);
    expect(r.lamps.every((l) => l.I === r.I)).toBe(true);
  });
  it('paralel: 1/Rₜ = Σ1/R dan tegangan sama di tiap cabang', () => {
    const r = solve('paralel', 12, [12, 12, 12]);
    expect(r.Rt).toBeCloseTo(4, 9);
    expect(r.lamps.every((l) => l.V === 12)).toBe(true);
  });
  it('daya P = V·I', () => { const l = solve('seri', 9, [3, 6]).lamps[0]; expect(l.P).toBeCloseTo(l.V * l.I, 9); });
});

describe('Skala pH', () => {
  it('air murni pH 7', () => expect(phOf(0, 0.1)).toBeCloseTo(7, 6));
  it('0,001 mol H⁺ dalam 1 L → pH 3', () => expect(phOf(0.001, 1)).toBeCloseTo(3, 3));
  it('0,001 mol OH⁻ dalam 1 L → pH 11', () => expect(phOf(-0.001, 1)).toBeCloseTo(11, 3));
  it('asam dan basa sama banyak → netral', () => expect(phOf(0.005 - 0.005, 0.5)).toBeCloseTo(7, 6));
  it('fenolftalein tidak berwarna di bawah pH 8,2', () => expect(indicatorColor('pp', 5)).toBe(indicatorColor('pp', 8)));
});

describe('Roda Gigi', () => {
  it('profil roda gigi memiliki N gigi', () => expect(gearPath(20, 60).match(/L/g)!.length).toBe(20 * 5 - 1));
  it('rasio: roda 2 berputar N₁/N₂ kali roda 1 dengan arah berlawanan', () => {
    const d = meshAngle(1, 12, 36) - meshAngle(0, 12, 36);
    expect(d).toBeCloseTo(-12 / 36, 9);
  });
});

describe('Simulator Ekosistem', () => {
  const e = { alpha: 0.8, beta: 0.02, delta: 0.01, gamma: 0.6, K: 300 };
  it('titik setimbang: M* = γ/δ = 60', () => expect(equilibrium(e)[0]).toBeCloseTo(60, 9));
  it('di titik setimbang laju perubahan populasi = 0', () => {
    const [dm, dp] = deriv(equilibrium(e), e);
    expect(Math.abs(dm)).toBeLessThan(1e-9);
    expect(Math.abs(dp)).toBeLessThan(1e-9);
  });
  it('tanpa predator, mangsa mendekati daya dukung K', () => {
    let y: [number, number] = [10, 0];
    for (let i = 0; i < 5000; i++) y = rk4(y, e, 0.02);
    expect(y[0]).toBeCloseTo(300, 0);
  });
});

describe('Simulator Bisnis', () => {
  it('laba = pendapatan − total biaya', () => { const r = monthResult(10000, 300, 2e6); expect(r.profit).toBeCloseTo(r.TR - r.TC, 6); });
  it('permintaan turun saat harga naik', () => expect(demand(15000, 0)).toBeLessThan(demand(8000, 0)));
  it('promosi menaikkan permintaan', () => expect(demand(10000, 5e6)).toBeGreaterThan(demand(10000, 0)));
});

describe('Tata Surya — Hukum III Kepler', () => {
  it.each(PLANETS.map((p) => [p.name, p] as const))('%s: T²/a³ ≈ 1', (_, p) => {
    const T = p.T / 365.26;
    expect(Math.abs((T * T) / p.a ** 3 - 1)).toBeLessThan(0.02);
  });
});

describe('Peluang', () => {
  it.each(Object.entries(OUTCOMES))('%s: total peluang = 1', (_, o) => expect(o.probs.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9));
  it('jumlah 7 pada dua dadu = 6/36', () => expect(OUTCOMES.duadadu.probs[5]).toBeCloseTo(6 / 36, 9));
});

describe('Grafik Fungsi', () => {
  const p = { m: 2, c: 1, a: 1, b: -4, qc: 3, A: 3, B: 2, D: 0 };
  it('linear y = 2x + 1', () => { const { f, label } = makeFn('linear', p); expect(f(3)).toBe(7); expect(label).toBe('y = 2x + 1'); });
  it('kuadrat y = x² − 4x + 3 berakar di 1 dan 3', () => { const { f } = makeFn('kuadrat', p); expect(f(1)).toBe(0); expect(f(3)).toBe(0); });
  it('sinus berperiode 2π/B', () => { const { f } = makeFn('sinus', p); expect(f(0.3)).toBeCloseTo(f(0.3 + Math.PI), 9); });
});

describe('Lab Kimia', () => {
  it('Mr H₂O = 18, CO₂ = 44, NH₃ = 17', () => {
    expect(mr({ H: 2, O: 1 })).toBe(18);
    expect(mr({ C: 1, O: 2 })).toBe(44);
    expect(mr({ N: 1, H: 3 })).toBe(17);
  });
  it('mengenali molekul dari jumlah atom', () => expect(findMolecule({ H: 2, O: 1 })?.id).toBe('H2O'));
  // CO dikecualikan: ikatan rangkap tiganya memuat ikatan kovalen koordinasi, jadi C hanya punya 3 ikatan
  it.each(MOLECULES.filter((m) => m.id !== 'CO').map((m) => [m.formula, m] as const))('%s: jumlah ikatan sesuai valensi tiap atom', (_, m) => {
    m.atoms.forEach((a, i) => {
      const bonds = m.bonds.filter(([x, y]) => x === i || y === i).reduce((s, b) => s + b[2], 0);
      expect(bonds).toBe(ATOMS[a.el].valence);
    });
  });
  it.each(REACTIONS.map((r) => [r.name, r] as const))('kunci jawaban "%s" setara', (_, r) => {
    const count = (ids: string[], coef: number[]) => { const c: Record<El, number> = { H: 0, C: 0, N: 0, O: 0 }; ids.forEach((id, i) => Object.entries(molById(id).count).forEach(([e, n]) => { c[e as El] += (n ?? 0) * coef[i]; })); return c; };
    expect(count(r.left, r.answer.slice(0, r.left.length))).toEqual(count(r.right, r.answer.slice(r.left.length)));
  });
});

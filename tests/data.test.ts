// Menguji konsistensi data: tiap simulasi punya materi, tantangan, dan pemetaan kurikulum yang valid.
import { describe, expect, it } from 'vitest';
import { SIMULATIONS } from '../src/data/simulations';
import { CONTENT } from '../src/data/content';
import { CHALLENGES } from '../src/data/challenges';
import { CURRICULUM } from '../src/data/curriculum';
import { GLOSSARY } from '../src/data/glossary';
import { SUBJECTS } from '../src/data/subjects';
import { SIM_COMPONENTS } from '../src/simulations/registry';
import { dropTheory } from '../src/simulations/taman-gravitasi/logic';
import { maxRange } from '../src/utils/physics';
import { equilibrium } from '../src/simulations/simulator-ekosistem/Simulation';
import { mr } from '../src/simulations/lab-kimia/molecules';

const slugs = SIMULATIONS.map((s) => s.slug);

describe('Kelengkapan setiap simulasi', () => {
  it('ada 14 simulasi dengan slug unik', () => { expect(slugs).toHaveLength(14); expect(new Set(slugs).size).toBe(14); });
  it.each(slugs)('%s: punya komponen, materi, tantangan, dan pemetaan kurikulum', (slug) => {
    expect(SIM_COMPONENTS[slug]).toBeDefined();
    expect(CONTENT[slug]?.steps.length).toBeGreaterThan(0);
    expect(CHALLENGES[slug]).toHaveLength(3);
    expect(CURRICULUM[slug]?.length).toBeGreaterThan(0);
  });
  it('setiap bidang ilmu simulasi terdaftar', () => {
    const ids = new Set(SUBJECTS.map((s) => s.id));
    SIMULATIONS.forEach((s) => expect(ids.has(s.subject)).toBe(true));
  });
});

describe('Soal tantangan', () => {
  it.each(Object.entries(CHALLENGES))('%s: kunci jawaban valid dan pilihan tidak ganda', (_, list) => {
    list.forEach((c) => {
      expect(c.answer).toBeGreaterThanOrEqual(0);
      expect(c.answer).toBeLessThan(c.options.length);
      expect(new Set(c.options).size).toBe(c.options.length);
    });
  });
  // jawaban numerik dicek ulang dengan rumus yang sama seperti di simulasi
  const answerOf = (slug: string, i: number) => { const c = CHALLENGES[slug][i]; return c.options[c.answer]; };
  it('Taman Gravitasi no. 1 cocok dengan rumus', () => expect(answerOf('taman-gravitasi', 0)).toBe(`${dropTheory({ h0: 20, g: 9.8, rho: 0, m: 1, e: 0, drag: false }).tImpact.toFixed(2).replace('.', ',')} s`));
  it('Gerak Parabola no. 2 cocok dengan rumus', () => expect(answerOf('gerak-parabola', 1)).toBe(`${maxRange({ v0: 20, angleDeg: 30, g: 9.8 }).toFixed(1).replace('.', ',')} m`));
  it('Ekosistem no. 2 cocok dengan titik setimbang', () => expect(answerOf('simulator-ekosistem', 1)).toBe(String(equilibrium({ alpha: 0.8, beta: 0.02, delta: 0.01, gamma: 0.6, K: 300 })[0])));
  it('Lab Kimia no. 1 cocok dengan Mr H₂O', () => expect(answerOf('lab-kimia', 0)).toBe(String(mr({ H: 2, O: 1 }))));
});

describe('Glosarium & kurikulum', () => {
  it('setiap istilah menunjuk ke simulasi yang ada', () => GLOSSARY.forEach((t) => t.sim && expect(slugs).toContain(t.sim)));
  it('istilah glosarium tidak ganda', () => expect(new Set(GLOSSARY.map((t) => t.term.toLowerCase())).size).toBe(GLOSSARY.length));
  it('fase kurikulum hanya E atau F (SMA/MA)', () => Object.values(CURRICULUM).flat().forEach((c) => c.fase.forEach((f) => expect(['E', 'F']).toContain(f))));
});

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface VisitInfo { first: number; last: number; count: number }
export interface ChallengeResult { best: number; total: number; attempts: number; last: number }
export interface Note { text: string; updated: number }

/** Tanggal lokal format YYYY-MM-DD. */
export const dayKey = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE');

interface ProgressState {
  recent: string[]; // slug, terbaru di depan
  visits: Record<string, VisitInfo>;
  steps: Record<string, number[]>; // langkah terpandu yang dicentang
  seconds: Record<string, number>; // lama belajar per simulasi
  days: Record<string, number>; // detik belajar per tanggal
  challenges: Record<string, ChallengeResult>;
  notes: Record<string, Note>;
  markVisited: (slug: string) => void;
  toggleStep: (slug: string, i: number) => void;
  addTime: (slug: string, sec: number) => void;
  saveChallenge: (slug: string, score: number, total: number) => void;
  setNote: (slug: string, text: string) => void;
  resetAll: () => void;
}

const EMPTY = { recent: [], visits: {}, steps: {}, seconds: {}, days: {}, challenges: {}, notes: {} };

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      ...EMPTY,
      markVisited: (slug) =>
        set((s) => {
          const now = Date.now();
          const prev = s.visits[slug];
          const d = dayKey(now);
          return {
            recent: [slug, ...s.recent.filter((x) => x !== slug)].slice(0, 8),
            visits: { ...s.visits, [slug]: { first: prev?.first ?? now, last: now, count: (prev?.count ?? 0) + 1 } },
            days: { ...s.days, [d]: s.days[d] ?? 0 },
          };
        }),
      toggleStep: (slug, i) =>
        set((s) => {
          const cur = s.steps[slug] ?? [];
          return { steps: { ...s.steps, [slug]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] } };
        }),
      addTime: (slug, sec) =>
        set((s) => {
          const d = dayKey();
          return { seconds: { ...s.seconds, [slug]: (s.seconds[slug] ?? 0) + sec }, days: { ...s.days, [d]: (s.days[d] ?? 0) + sec } };
        }),
      saveChallenge: (slug, score, total) =>
        set((s) => {
          const prev = s.challenges[slug];
          return { challenges: { ...s.challenges, [slug]: { best: Math.max(prev?.best ?? 0, score), total, attempts: (prev?.attempts ?? 0) + 1, last: Date.now() } } };
        }),
      setNote: (slug, text) =>
        set((s) => {
          const notes = { ...s.notes };
          if (text.trim()) notes[slug] = { text, updated: Date.now() }; else delete notes[slug];
          return { notes };
        }),
      resetAll: () => set({ ...EMPTY }),
    }),
    {
      name: 'eksplorlab-progress',
      version: 2,
      // data versi 1 hanya punya recent & visits: lengkapi field baru tanpa menghapus yang lama
      migrate: (old) => ({ ...EMPTY, ...(old as Partial<ProgressState>) }) as ProgressState,
    },
  ),
);

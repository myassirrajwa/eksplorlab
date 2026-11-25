import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface VisitInfo { first: number; last: number; count: number }

interface ProgressState {
  recent: string[]; // slug, terbaru di depan
  visits: Record<string, VisitInfo>;
  markVisited: (slug: string) => void;
  resetAll: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      recent: [],
      visits: {},
      markVisited: (slug) =>
        set((s) => {
          const now = Date.now();
          const prev = s.visits[slug];
          return {
            recent: [slug, ...s.recent.filter((x) => x !== slug)].slice(0, 8),
            visits: { ...s.visits, [slug]: { first: prev?.first ?? now, last: now, count: (prev?.count ?? 0) + 1 } },
          };
        }),
      resetAll: () => set({ recent: [], visits: {} }),
    }),
    { name: 'eksplorlab-progress', version: 1 },
  ),
);

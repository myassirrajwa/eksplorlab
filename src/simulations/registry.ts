import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

/** Peta slug → komponen simulasi (di-load terpisah agar halaman awal tetap ringan). */
export const SIM_COMPONENTS: Record<string, LazyExoticComponent<ComponentType>> = {
  'gerak-parabola': lazy(() => import('./gerak-parabola/Simulation')),
};

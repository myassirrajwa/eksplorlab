import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

/** Peta slug → komponen simulasi (di-load terpisah agar halaman awal tetap ringan). */
export const SIM_COMPONENTS: Record<string, LazyExoticComponent<ComponentType>> = {
  'penjelajah-anatomi': lazy(() => import('./penjelajah-anatomi/Simulation')),
  'taman-gravitasi': lazy(() => import('./taman-gravitasi/Simulation')),
  'lab-kimia': lazy(() => import('./lab-kimia/Simulation')),
  'tata-surya': lazy(() => import('./tata-surya/Simulation')),
  'simulator-ekosistem': lazy(() => import('./simulator-ekosistem/Simulation')),
  'simulator-bisnis': lazy(() => import('./simulator-bisnis/Simulation')),
  'gerak-parabola': lazy(() => import('./gerak-parabola/Simulation')),
  'rangkaian-listrik': lazy(() => import('./rangkaian-listrik/Simulation')),
  'skala-ph': lazy(() => import('./skala-ph/Simulation')),
  'grafik-fungsi': lazy(() => import('./grafik-fungsi/Simulation')),
  'peluang': lazy(() => import('./peluang/Simulation')),
  'siklus-air': lazy(() => import('./siklus-air/Simulation')),
  'gerbang-logika': lazy(() => import('./gerbang-logika/Simulation')),
  'roda-gigi': lazy(() => import('./roda-gigi/Simulation')),
};

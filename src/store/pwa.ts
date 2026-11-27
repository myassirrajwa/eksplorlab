import { create } from 'zustand';

interface BeforeInstallPromptEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

interface PwaState {
  online: boolean;
  offlineReady: boolean; // service worker baru selesai menyimpan semua file
  waiting: ServiceWorker | null; // versi baru menunggu diaktifkan
  installEvent: BeforeInstallPromptEvent | null;
  installed: boolean;
  dismissOfflineReady: () => void;
  install: () => Promise<void>;
  applyUpdate: () => void;
}

export const usePwaStore = create<PwaState>()((set, get) => ({
  online: typeof navigator === 'undefined' ? true : navigator.onLine,
  offlineReady: false,
  waiting: null,
  installEvent: null,
  installed: typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches,
  dismissOfflineReady: () => set({ offlineReady: false }),
  install: async () => {
    const e = get().installEvent;
    if (!e) return;
    await e.prompt();
    const { outcome } = await e.userChoice;
    set({ installEvent: null, installed: outcome === 'accepted' });
  },
  applyUpdate: () => {
    const w = get().waiting;
    if (!w) return;
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
    w.postMessage('SKIP_WAITING');
  },
}));

/** Daftarkan service worker (hanya di build produksi) dan pantau status koneksi. */
export function setupPwa() {
  window.addEventListener('online', () => usePwaStore.setState({ online: true }));
  window.addEventListener('offline', () => usePwaStore.setState({ online: false }));
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); usePwaStore.setState({ installEvent: e as BeforeInstallPromptEvent }); });
  window.addEventListener('appinstalled', () => usePwaStore.setState({ installed: true, installEvent: null }));

  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', async () => {
    try {
      const firstInstall = !navigator.serviceWorker.controller;
      const reg = await navigator.serviceWorker.register('/sw.js');
      if (reg.waiting && navigator.serviceWorker.controller) usePwaStore.setState({ waiting: reg.waiting });
      reg.addEventListener('updatefound', () => {
        const sw = reg.installing;
        sw?.addEventListener('statechange', () => {
          if (sw.state !== 'installed') return;
          if (navigator.serviceWorker.controller) usePwaStore.setState({ waiting: sw });
          else if (firstInstall) usePwaStore.setState({ offlineReady: true });
        });
      });
    } catch {
      // gagal mendaftar (mis. mode privat): aplikasi tetap berjalan normal secara online
    }
  });
}

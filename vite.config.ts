import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { buildServiceWorker } from './pwa/swTemplate';

// File di folder public yang ikut disimpan untuk mode offline
const PUBLIC_FILES = ['/favicon.svg', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/maskable-512.png', '/icons/apple-touch-icon.png'];

const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };

/** Membuat sw.js berisi daftar semua file hasil build agar seluruh simulasi bisa dipakai offline. */
function serviceWorker(): Plugin {
  return {
    name: 'eksplorlab-service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const built = Object.keys(bundle).filter((f) => !f.endsWith('.map') && f !== 'index.html').map((f) => `/${f}`);
      const precache = [...new Set(['/', '/index.html', ...PUBLIC_FILES, ...built])];
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: buildServiceWorker(hash(built.sort().join('|')), precache) });
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
});

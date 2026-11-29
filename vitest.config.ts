import { defineConfig } from 'vitest/config';

// Konfigurasi pengujian otomatis (npm test). Terpisah dari vite.config.ts agar build tidak terpengaruh.
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
    reporters: ['verbose'],
  },
});

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Aksen utama — Emerald Pine #2E6F40 (brand-600)
        brand: {
          50: '#eef6f0', 100: '#d6eadb', 200: '#afd5b9', 300: '#80b991', 400: '#529a68',
          500: '#3a8050', 600: '#2E6F40', 700: '#265a35', 800: '#20482c', 900: '#1b3b25',
        },
        // Aksen sekunder (turunan hijau daun) untuk highlight & dark mode
        leaf: { 100: '#e3f1e5', 200: '#c6e3cb', 300: '#a8d5b1', 400: '#7fbf8c', 500: '#5fa66e', 600: '#4a8a58', 700: '#3a6e46' },
        // Teks utama — Deep Forest #1A241E (juga dasar dark mode)
        ink: { 950: '#121a15', 900: '#1A241E', 800: '#222f27', 700: '#2c3b31', 600: '#3a4c40' },
        // Latar utama — Soft Sage White #F4F6F3
        paper: '#F4F6F3',
        // Kartu / permukaan — Muted Sage #E6EBE4
        surface: { DEFAULT: '#E6EBE4', line: '#d3dbd0' },
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(46, 111, 64, 0.25)',
      },
    },
  },
  plugins: [],
};

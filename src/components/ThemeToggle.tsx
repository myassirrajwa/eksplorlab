import { Moon, Sun } from 'lucide-react';
import { useThemeStore } from '../store/theme';

export default function ThemeToggle() {
  const { theme, toggle } = useThemeStore();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
      title={dark ? 'Mode terang' : 'Mode gelap'}
      className="grid h-10 w-10 place-items-center rounded-xl border border-surface-line bg-surface text-slate-600 transition hover:border-brand-400 hover:text-brand-600 dark:border-ink-600 dark:bg-ink-800 dark:text-slate-300 dark:hover:text-white"
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

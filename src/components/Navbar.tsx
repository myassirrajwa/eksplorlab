import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';

const LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/simulasi', label: 'Simulasi' },
  { to: '/dashboard', label: 'Progres' },
  { to: '/glosarium', label: 'Glosarium' },
  { to: '/tentang', label: 'Tentang' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive ? 'bg-brand-50 text-brand-700 dark:bg-ink-700 dark:text-white' : 'text-slate-600 hover:text-brand-700 dark:text-slate-300 dark:hover:text-white'
    }`;

  return (
    <header className={`sticky top-0 z-40 border-b transition ${scrolled ? 'border-surface-line bg-paper/85 backdrop-blur dark:border-ink-700 dark:bg-ink-950/85' : 'border-transparent bg-transparent'}`}>
      <a href="#konten" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-lg focus:bg-brand-600 focus:px-3 focus:py-2 focus:text-white">
        Lewati ke konten
      </a>
      <nav className="container-page flex h-16 items-center justify-between" aria-label="Navigasi utama">
        <Link to="/" className="flex items-center gap-2.5" aria-label="EksplorLab beranda">
          <Logo />
          <span className="text-lg font-extrabold tracking-tight">
            Eksplor<span className="text-brand-600 dark:text-leaf-400">Lab</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-xl border border-surface-line bg-surface md:hidden dark:border-ink-600 dark:bg-ink-800"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-surface-line bg-surface md:hidden dark:border-ink-700 dark:bg-ink-950"
          >
            <div className="container-page flex flex-col gap-1 py-3">
              {LINKS.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
                  {l.label}
                </NavLink>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

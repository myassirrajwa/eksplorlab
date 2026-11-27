import { Link } from 'react-router-dom';
import { Download, ShieldCheck, WifiOff } from 'lucide-react';
import { usePwaStore } from '../store/pwa';
import Logo from './Logo';

export default function Footer() {
  const { installEvent, installed, install } = usePwaStore();
  return (
    <footer className="mt-24 border-t border-surface-line bg-surface dark:border-ink-700 dark:bg-ink-800">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <Logo className="h-8 w-8" />
            <span className="text-lg font-extrabold">Eksplor<span className="text-brand-600 dark:text-leaf-400">Lab</span></span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-slate-500 dark:text-slate-400">
            Laboratorium virtual untuk belajar sains dan matematika lewat simulasi dan visualisasi interaktif.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Jelajahi</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-brand-600" to="/simulasi">Katalog Simulasi</Link></li>
            <li><Link className="hover:text-brand-600" to="/dashboard">Progres Belajar</Link></li>
            <li><Link className="hover:text-brand-600" to="/glosarium">Glosarium & Rumus</Link></li>
            <li><Link className="hover:text-brand-600" to="/tentang">Tentang EksplorLab</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Privasi</h2>
          <p className="mt-3 flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-500" aria-hidden="true" />
            Tanpa akun, tanpa pelacak. Semua progres tersimpan hanya di perangkatmu.
          </p>
          <Link to="/privasi" className="mt-2 inline-block text-sm font-semibold text-brand-600 hover:underline dark:text-leaf-400">
            Baca kebijakan privasi
          </Link>
          <p className="mt-4 flex items-start gap-2 text-sm text-slate-500 dark:text-slate-400">
            <WifiOff size={18} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
            {installed ? 'Terpasang sebagai aplikasi dan bisa dipakai offline.' : 'Setelah dibuka sekali, bisa dipakai tanpa internet.'}
          </p>
          {installEvent && !installed && (
            <button type="button" onClick={install} className="btn-primary mt-3 px-4 py-2"><Download size={16} /> Pasang aplikasi</button>
          )}
        </div>
      </div>
      <div className="border-t border-surface-line py-5 text-center text-xs text-slate-400 dark:border-ink-700">
        © {new Date().getFullYear()} EksplorLab. Dibuat untuk pembelajaran.
      </div>
    </footer>
  );
}

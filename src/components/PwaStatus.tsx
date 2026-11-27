import { useEffect } from 'react';
import { RefreshCw, Sparkles, WifiOff, X, CheckCircle2 } from 'lucide-react';
import { usePwaStore } from '../store/pwa';

/** Pemberitahuan kecil: offline, siap dipakai offline, atau ada versi baru. */
export default function PwaStatus() {
  const { online, offlineReady, waiting, dismissOfflineReady, applyUpdate } = usePwaStore();
  useEffect(() => { if (!offlineReady) return; const t = setTimeout(dismissOfflineReady, 8000); return () => clearTimeout(t); }, [offlineReady, dismissOfflineReady]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4" aria-live="polite">
      {!online && (
        <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-ink-900 px-4 py-2 text-sm text-white shadow-lg dark:bg-slate-100 dark:text-ink-900">
          <WifiOff size={16} /> Kamu sedang offline. Simulasi tetap bisa dipakai.
        </div>
      )}
      {offlineReady && (
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-white px-4 py-3 text-sm shadow-lg dark:bg-ink-800">
          <CheckCircle2 size={18} className="text-emerald-600" />
          <span>EksplorLab siap dipakai <b>tanpa internet</b>.</span>
          <button type="button" onClick={dismissOfflineReady} aria-label="Tutup" className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
        </div>
      )}
      {waiting && (
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm shadow-lg dark:bg-ink-800">
          <Sparkles size={18} className="text-brand-600" />
          <span>Versi baru EksplorLab tersedia.</span>
          <button type="button" onClick={applyUpdate} className="btn-primary px-3 py-1.5 text-xs"><RefreshCw size={14} /> Muat ulang</button>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Database, Globe, HardDrive, ShieldCheck, Trash2, UserX, XCircle } from 'lucide-react';
import { useProgressStore } from '../store/progress';

const UPDATED = '27 November 2026';
const STORED = [
  ['eksplorlab-theme', 'Pilihan tema terang atau gelap.'],
  ['eksplorlab-progress', 'Simulasi yang pernah dibuka, langkah terpandu yang dicentang, lama belajar per hari, skor tantangan terbaik, dan catatan Lab Notebook.'],
];
const NOT = ['Nama, email, nomor HP, atau data akun apa pun', 'Lokasi perangkat', 'Cookie pelacak atau iklan', 'Google Analytics atau alat analitik lain', 'Pengiriman progres belajar ke server mana pun'];

export default function Privasi() {
  const resetAll = useProgressStore((s) => s.resetAll);
  const [state, setState] = useState<'idle' | 'confirm' | 'done'>('idle');
  useEffect(() => { document.title = 'Kebijakan Privasi · EksplorLab'; return () => { document.title = 'EksplorLab'; }; }, []);

  const wipe = () => {
    resetAll();
    try { localStorage.removeItem('eksplorlab-progress'); localStorage.removeItem('eksplorlab-theme'); } catch { /* penyimpanan tidak tersedia */ }
    setState('done');
  };

  return (
    <div className="container-page max-w-3xl py-10">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-leaf-400">Privasi</p>
        <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">Kebijakan privasi</h1>
        <p className="mt-2 text-sm text-slate-500">Terakhir diperbarui: {UPDATED}</p>
      </header>

      <div className="mt-6 flex gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-50 p-5 dark:bg-emerald-500/10">
        <ShieldCheck size={24} className="shrink-0 text-emerald-600" />
        <p className="text-sm"><b>Singkatnya:</b> EksplorLab tidak memakai akun dan tidak punya server penyimpan data. Progres belajarmu tersimpan di browser perangkatmu sendiri dan bisa kamu hapus kapan saja.</p>
      </div>

      <section className="mt-10" aria-labelledby="simpan-h">
        <h2 id="simpan-h" className="flex items-center gap-2 text-xl font-extrabold"><HardDrive size={20} className="text-brand-600" /> Data yang disimpan di perangkatmu</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Data berikut disimpan memakai <i>localStorage</i> browser. Data ini tidak pernah keluar dari perangkatmu kecuali kamu sendiri mengekspornya (misalnya lewat tombol Ekspor CSV atau Unduh catatan).</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-slate-500"><th className="pb-2 font-medium">Kunci penyimpanan</th><th className="pb-2 font-medium">Isi</th></tr></thead>
            <tbody>{STORED.map(([k, v]) => <tr key={k} className="border-t border-surface-line align-top dark:border-ink-600"><td className="py-2 pr-4 font-mono text-xs">{k}</td><td className="py-2 text-slate-600 dark:text-slate-300">{v}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="tidak-h">
        <h2 id="tidak-h" className="flex items-center gap-2 text-xl font-extrabold"><UserX size={20} className="text-brand-600" /> Yang tidak kami kumpulkan</h2>
        <ul className="mt-3 space-y-2">{NOT.map((n) => <li key={n} className="flex items-start gap-2 text-sm"><XCircle size={16} className="mt-0.5 shrink-0 text-rose-500" />{n}</li>)}</ul>
      </section>

      <section className="mt-10" aria-labelledby="pihak-h">
        <h2 id="pihak-h" className="flex items-center gap-2 text-xl font-extrabold"><Globe size={20} className="text-brand-600" /> Layanan pihak ketiga</h2>
        <ul className="mt-3 space-y-3 text-sm text-slate-600 dark:text-slate-300">
          <li className="rounded-xl bg-paper p-4 dark:bg-ink-950"><b className="text-ink-900 dark:text-white">Google Fonts.</b> Huruf Plus Jakarta Sans dan JetBrains Mono dimuat dari server Google. Saat halaman dibuka, browser meminta file huruf ke Google sehingga Google dapat melihat alamat IP dan informasi browsermu, sama seperti saat membuka situs lain yang memakai Google Fonts.</li>
          <li className="rounded-xl bg-paper p-4 dark:bg-ink-950"><b className="text-ink-900 dark:text-white">Penyedia hosting.</b> Seperti semua situs web, server yang menyajikan EksplorLab dapat mencatat log teknis standar (misalnya alamat IP dan waktu akses) untuk keamanan dan menjaga layanan tetap berjalan.</li>
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="anak-h">
        <h2 id="anak-h" className="flex items-center gap-2 text-xl font-extrabold"><Database size={20} className="text-brand-600" /> Pengguna pelajar</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">EksplorLab ditujukan untuk pelajar. Karena tidak ada pendaftaran dan tidak ada data pribadi yang diminta, siswa dapat menggunakannya tanpa membagikan identitas. Jika memakai komputer bersama di sekolah, hapus progres setelah selesai agar catatanmu tidak terbaca pengguna berikutnya.</p>
      </section>

      <section className="mt-10 rounded-2xl border border-rose-200 p-5 dark:border-rose-500/30" aria-labelledby="hapus-h">
        <h2 id="hapus-h" className="flex items-center gap-2 text-xl font-extrabold"><Trash2 size={20} className="text-rose-600" /> Menghapus datamu</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Kamu bisa menghapus semua data EksplorLab di perangkat ini lewat tombol di bawah, atau dengan menghapus data situs di pengaturan browser.</p>
        <div className="mt-4">
          {state === 'done' ? <p className="flex items-center gap-2 font-semibold text-emerald-600" role="status"><CheckCircle2 size={18} /> Semua data EksplorLab di perangkat ini sudah dihapus.</p>
            : state === 'confirm' ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold">Hapus progres, catatan, dan pilihan tema secara permanen?</span>
                <button type="button" onClick={() => setState('idle')} className="btn-ghost px-4 py-2">Batal</button>
                <button type="button" onClick={wipe} className="btn bg-rose-600 px-4 py-2 text-white hover:bg-rose-700"><Trash2 size={16} /> Ya, hapus</button>
              </div>
            ) : <button type="button" onClick={() => setState('confirm')} className="btn border border-rose-300 px-4 py-2 text-rose-600 hover:bg-rose-50 dark:border-rose-500/40 dark:hover:bg-rose-500/10"><Trash2 size={16} /> Hapus semua data saya</button>}
        </div>
      </section>

      <p className="mt-10 text-sm text-slate-500">Kebijakan ini bisa diperbarui jika fitur EksplorLab berubah. Tanggal di bagian atas menunjukkan versi terbaru. Lihat juga <Link to="/tentang" className="font-semibold text-brand-700 hover:underline dark:text-leaf-300">Tentang EksplorLab</Link>.</p>
    </div>
  );
}

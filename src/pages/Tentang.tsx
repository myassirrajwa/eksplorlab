import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Accessibility, GraduationCap, WifiOff, BarChart3, BookOpenCheck, Eye, FlaskConical, Gauge, Lightbulb, Lock, Moon, MousePointerClick, NotebookPen, Smartphone, Target, Zap } from 'lucide-react';
import Logo from '../components/Logo';
import { SIMULATIONS } from '../data/simulations';
import { SUBJECTS } from '../data/subjects';
import { CHALLENGES } from '../data/challenges';
import { GLOSSARY } from '../data/glossary';

const PROBLEMS = [
  ['Konsep abstrak', 'Gravitasi, ion H⁺, atau orbit planet sulit dibayangkan hanya dari buku dan rumus.'],
  ['Alat praktikum terbatas', 'Tidak semua sekolah punya laboratorium lengkap, dan beberapa percobaan berbahaya atau mahal.'],
  ['Belajar satu arah', 'Siswa lebih banyak mendengar daripada mencoba, sehingga pemahaman mudah hilang.'],
];
const FEATURES = [
  [MousePointerClick, 'Simulasi interaktif', 'Ubah variabel lewat slider dan tombol, hasilnya berubah saat itu juga.'],
  [BarChart3, 'Grafik real-time', 'Data percobaan langsung digambar sehingga hubungan antarvariabel terlihat.'],
  [Lightbulb, 'Pengamatan otomatis', 'Setiap simulasi menjelaskan apa yang sedang terjadi dengan bahasa sederhana.'],
  [BookOpenCheck, 'Langkah terpandu', 'Instruksi bertahap mengajak siswa menemukan konsep sendiri.'],
  [Target, 'Mode tantangan', `${Object.values(CHALLENGES).flat().length} soal berbasis eksperimen yang jawabannya bisa dibuktikan di simulasi.`],
  [NotebookPen, 'Lab Notebook', 'Catat temuan, simpan gambar visualisasi, dan ekspor progres ke CSV.'],
  [Gauge, 'Dashboard progres', 'Pantau simulasi yang sudah dicoba, waktu belajar, skor, dan lencana.'],
  [Lock, 'Tanpa akun', 'Tidak perlu daftar. Progres tersimpan hanya di perangkat pengguna.'],
  [GraduationCap, 'Selaras Kurikulum Merdeka', 'Setiap simulasi dipetakan ke fase, mata pelajaran, dan elemen Capaian Pembelajaran SMA/MA.'],
  [WifiOff, 'Bisa dipakai offline', 'Setelah dibuka sekali, EksplorLab bisa dipasang seperti aplikasi dan tetap jalan tanpa internet.'],
];
const PRINCIPLES = [
  [Zap, 'Ringan', 'Visualisasi dibuat dengan SVG tanpa library grafik berat. Tiap simulasi dimuat terpisah.'],
  [Smartphone, 'Responsif', 'Nyaman dipakai di HP, tablet, dan laptop.'],
  [Moon, 'Mode gelap', 'Tema terang dan gelap mengikuti preferensi perangkat.'],
  [Accessibility, 'Aksesibel', 'Kontras warna dijaga, bisa dipakai dengan keyboard, dan grafik punya deskripsi untuk pembaca layar.'],
];
const STACK = ['React 18', 'TypeScript', 'Vite', 'Tailwind CSS', 'Zustand', 'React Router', 'Framer Motion', 'Lucide Icons', 'SVG'];

export default function Tentang() {
  useEffect(() => { document.title = 'Tentang · EksplorLab'; return () => { document.title = 'EksplorLab'; }; }, []);
  return (
    <div className="container-page py-10">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink-900 via-ink-800 to-brand-700 px-6 py-14 text-white sm:px-12">
        <div className="grid-bg absolute inset-0 opacity-30" aria-hidden="true" />
        <div className="relative max-w-2xl">
          <div className="flex items-center gap-3"><Logo className="h-11 w-11" /><span className="text-2xl font-extrabold">Eksplor<span className="text-leaf-400">Lab</span></span></div>
          <h1 className="mt-6 text-3xl font-extrabold leading-tight sm:text-4xl">Laboratorium virtual untuk belajar dengan mencoba</h1>
          <p className="mt-4 text-slate-300">EksplorLab adalah platform pembelajaran digital interaktif yang mengubah konsep sains, matematika, dan ilmu sosial menjadi simulasi yang bisa disentuh, diubah, dan diamati secara langsung.</p>
          <dl className="mt-8 flex flex-wrap gap-8">
            {[[SIMULATIONS.length, 'Simulasi'], [SUBJECTS.length, 'Bidang ilmu'], [GLOSSARY.length, 'Istilah glosarium'], [0, 'Data dikirim ke server']].map(([n, l]) => (
              <div key={l}><dt className="sr-only">{l}</dt><dd className="text-3xl font-extrabold text-leaf-400">{n}</dd><dd className="text-xs text-slate-300">{l}</dd></div>
            ))}
          </dl>
        </div>
      </header>

      <section className="mt-14 grid gap-8 lg:grid-cols-[1fr_1.4fr]" aria-labelledby="latar-h">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-leaf-400">Latar belakang</p>
          <h2 id="latar-h" className="mt-1 text-2xl font-extrabold">Kenapa EksplorLab dibuat?</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">EksplorLab dibangun dengan tema <b>"Membangun Platform Pembelajaran Digital Interaktif melalui Visualisasi dan Simulasi"</b>. Tujuannya membantu siswa SMA memahami konsep lewat pengalaman, bukan hafalan.</p>
          <div className="mt-5 flex gap-3 rounded-2xl border border-[#c5192d]/30 bg-[#c5192d]/5 p-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#c5192d] text-center text-[10px] font-extrabold leading-tight text-white">SDG<br />4</span>
            <div className="text-sm">
              <p className="font-bold">Mendukung SDG 4: Pendidikan Berkualitas</p>
              <p className="mt-1 text-slate-600 dark:text-slate-400">Gratis, tanpa akun, ringan di HP, bisa dipakai offline, dan bisa dioperasikan dengan keyboard, agar siswa di sekolah dengan fasilitas dan internet terbatas tetap mendapat pengalaman praktikum yang setara.</p>
            </div>
          </div>
        </div>
        <ul className="grid gap-4 sm:grid-cols-3">
          {PROBLEMS.map(([t, d], i) => (
            <li key={t} className="card p-5"><span className="grid h-9 w-9 place-items-center rounded-full bg-rose-100 font-mono font-bold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">{i + 1}</span><h3 className="mt-3 font-bold">{t}</h3><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{d}</p></li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="solusi-h">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-600 dark:text-leaf-400">Solusi</p>
        <h2 id="solusi-h" className="mt-1 text-2xl font-extrabold">Yang bisa dilakukan di EksplorLab</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURES.map(([Icon, t, d]) => { const I = Icon as typeof Zap; return (
            <li key={t as string} className="card p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-ink-700 dark:text-leaf-400"><I size={20} /></span><h3 className="mt-3 font-bold">{t as string}</h3><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{d as string}</p></li>
          ); })}
        </ul>
      </section>

      <section className="mt-14 grid gap-8 lg:grid-cols-2" aria-labelledby="cara-h">
        <div className="card p-6">
          <h2 id="cara-h" className="flex items-center gap-2 text-xl font-extrabold"><FlaskConical size={20} className="text-brand-600" /> Cara belajar di EksplorLab</h2>
          <ol className="mt-4 space-y-4">
            {[['Amati', 'Baca pengantar dan konsep kunci di halaman simulasi.'], ['Bereksperimen', 'Ubah variabel, ikuti langkah terpandu, dan perhatikan grafiknya.'], ['Uji diri', 'Jawab tantangan dan buktikan jawabanmu lewat simulasi.'], ['Refleksi', 'Tulis kesimpulan di Lab Notebook dan pantau progres di dashboard.']].map(([t, d], i) => (
              <li key={t} className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-600 font-mono text-sm font-bold text-white">{i + 1}</span><div><p className="font-bold">{t}</p><p className="text-sm text-slate-500 dark:text-slate-400">{d}</p></div></li>
            ))}
          </ol>
        </div>
        <div className="card p-6">
          <h2 className="flex items-center gap-2 text-xl font-extrabold"><Eye size={20} className="text-brand-600" /> Prinsip desain</h2>
          <ul className="mt-4 space-y-4">
            {PRINCIPLES.map(([Icon, t, d]) => { const I = Icon as typeof Zap; return <li key={t as string} className="flex gap-3"><I size={20} className="mt-0.5 shrink-0 text-brand-600" /><div><p className="font-bold">{t as string}</p><p className="text-sm text-slate-500 dark:text-slate-400">{d as string}</p></div></li>; })}
          </ul>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="tek-h">
        <h2 id="tek-h" className="text-xl font-extrabold">Teknologi</h2>
        <p className="mt-1 text-sm text-slate-500">Aplikasi web frontend murni tanpa server. Semua perhitungan fisika, kimia, dan matematika berjalan di browser.</p>
        <ul className="mt-4 flex flex-wrap gap-2">{STACK.map((s) => <li key={s} className="chip bg-surface px-3 py-1.5 text-sm dark:bg-ink-800">{s}</li>)}</ul>
        <p className="mt-6 rounded-xl bg-paper p-4 text-sm text-slate-600 dark:bg-ink-950 dark:text-slate-300">Simulasi menggunakan model yang disederhanakan agar mudah dipahami siswa. Hasilnya cocok untuk belajar konsep, bukan untuk perhitungan teknis, keputusan keuangan, atau keperluan medis.</p>
      </section>

      <div className="mt-14 flex flex-wrap justify-center gap-3">
        <Link to="/simulasi" className="btn-primary">Mulai bereksperimen</Link>
        <Link to="/privasi" className="btn-ghost">Baca kebijakan privasi</Link>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BarChart3, FlaskConical, Gamepad2, NotebookPen, ShieldCheck, SlidersHorizontal, Sparkles } from 'lucide-react';
import HeroLab from '../components/HeroLab';
import SimulationCard from '../components/SimulationCard';
import SubjectGrid from '../components/SubjectGrid';
import { FEATURED, SIMULATIONS } from '../data/simulations';
import { SUBJECTS } from '../data/subjects';

const fade = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.5 } };

const FEATURES = [
  { icon: SlidersHorizontal, title: 'Eksperimen Langsung', text: 'Atur variabel lewat slider dan lihat hasilnya saat itu juga, tanpa alat praktikum.' },
  { icon: BarChart3, title: 'Grafik Real-time', text: 'Data eksperimen langsung tergambar menjadi grafik, jadi hubungan antar variabel mudah dipahami.' },
  { icon: Sparkles, title: 'Belajar Terpandu', text: 'Instruksi langkah demi langkah mengajak kamu menemukan konsepnya sendiri.' },
  { icon: Gamepad2, title: 'Mode Tantangan', text: 'Uji pemahaman lewat misi berbasis eksperimen, kumpulkan skor dan lencana.' },
  { icon: NotebookPen, title: 'Lab Notebook', text: 'Catat temuanmu, ekspor data ke CSV, dan simpan gambar hasil simulasi.' },
  { icon: ShieldCheck, title: 'Privat & Tanpa Akun', text: 'Tidak perlu daftar. Semua progres tersimpan hanya di perangkatmu.' },
];

const STEPS = [
  ['Pilih simulasi', 'Temukan topik dari 10 bidang ilmu, mulai Kesehatan sampai Teknik.'],
  ['Ubah variabel', 'Geser parameter dan amati perubahan visual serta grafiknya.'],
  ['Simpulkan', 'Jawab tantangan, catat temuan, dan pantau progres belajarmu.'],
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden="true" />
        <div className="container-page relative grid items-center gap-12 py-14 md:grid-cols-2 md:py-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="chip bg-leaf-400/15 text-leaf-700 dark:text-leaf-300">
              <FlaskConical size={14} aria-hidden="true" /> Laboratorium virtual 10 bidang ilmu
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Belajar sains dengan <span className="bg-gradient-to-r from-brand-600 to-leaf-500 bg-clip-text text-transparent">bereksperimen</span>, bukan menghafal.
            </h1>
            <p className="mt-5 max-w-lg text-lg text-slate-600 dark:text-slate-300">
              EksplorLab mengubah rumus yang abstrak menjadi simulasi yang bisa kamu sentuh, ubah, dan amati secara real-time.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/simulasi" className="btn-primary">Mulai Bereksperimen</Link>
              <a href="#cara-kerja" className="btn-ghost">Lihat cara kerjanya</a>
            </div>
            <dl className="mt-10 flex gap-8">
              {[[`${SIMULATIONS.length}+`, 'Simulasi'], [`${SUBJECTS.length}`, 'Bidang ilmu'], ['0', 'Data dikirim']].map(([n, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-2xl font-extrabold text-brand-600 dark:text-leaf-400">{n}</dd>
                  <dd className="text-xs font-medium text-slate-500">{l}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.15 }}>
            <HeroLab />
          </motion.div>
        </div>
      </section>

      {/* Fitur */}
      <section className="container-page py-16" aria-labelledby="judul-fitur">
        <motion.div {...fade} className="max-w-2xl">
          <h2 id="judul-fitur" className="text-3xl font-extrabold tracking-tight">Kenapa belajar di EksplorLab?</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">Konsep yang sulit dibayangkan jadi mudah dipahami karena kamu bisa melihatnya bekerja.</p>
        </motion.div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <motion.div key={title} {...fade} transition={{ duration: 0.5, delay: i * 0.06 }} className="card">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-500 dark:bg-ink-700 dark:text-leaf-400">
                <Icon size={22} aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bidang ilmu */}
      <section className="container-page py-16" aria-labelledby="judul-bidang">
        <motion.div {...fade} className="max-w-2xl">
          <h2 id="judul-bidang" className="text-3xl font-extrabold tracking-tight">10 bidang ilmu, satu laboratorium</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">Dari tubuh manusia sampai tata surya, dari reaksi kimia sampai mengelola bisnis.</p>
        </motion.div>
        <div className="mt-10"><SubjectGrid /></div>
      </section>

      {/* Daftar simulasi */}
      <section className="container-page py-16" aria-labelledby="judul-simulasi">
        <motion.div {...fade} className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="judul-simulasi" className="text-3xl font-extrabold tracking-tight">Simulasi unggulan</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-300">Pengalaman interaktif yang paling seru untuk mulai bereksperimen.</p>
          </div>
          <Link to="/simulasi" className="btn-ghost">Lihat semua</Link>
        </motion.div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED.map((s, i) => (
            <motion.div key={s.slug} {...fade} transition={{ duration: 0.5, delay: i * 0.05 }}>
              <SimulationCard sim={s} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Cara kerja */}
      <section id="cara-kerja" className="container-page py-16" aria-labelledby="judul-cara">
        <motion.h2 {...fade} id="judul-cara" className="text-3xl font-extrabold tracking-tight">Tiga langkah belajar</motion.h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <motion.li key={t} {...fade} transition={{ duration: 0.5, delay: i * 0.08 }} className="card">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-600 font-mono font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 font-bold">{t}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{d}</p>
            </motion.li>
          ))}
        </ol>
      </section>

      {/* CTA */}
      <section className="container-page py-16">
        <motion.div {...fade} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink-900 via-ink-800 to-brand-700 px-6 py-14 text-center text-white sm:px-12">
          <div className="grid-bg absolute inset-0 opacity-30" aria-hidden="true" />
          <h2 className="relative text-3xl font-extrabold tracking-tight">Siap jadi ilmuwan hari ini?</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-slate-300">Tanpa daftar, tanpa unduh. Buka simulasinya dan mulai bereksperimen.</p>
          <Link to="/simulasi" className="btn relative mt-8 bg-leaf-400 text-ink-900 hover:bg-leaf-300">Mulai Bereksperimen</Link>
        </motion.div>
      </section>
    </>
  );
}

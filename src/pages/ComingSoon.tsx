import { Link } from 'react-router-dom';
import { Construction } from 'lucide-react';

/** Halaman sementara untuk rute yang dibangun di fase berikutnya. */
export default function ComingSoon({ title, phase }: { title: string; phase: number }) {
  return (
    <section className="container-page grid min-h-[60vh] place-items-center py-16 text-center">
      <div className="card max-w-md">
        <Construction size={40} className="mx-auto text-leaf-500" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-extrabold">{title}</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Halaman ini sedang dibangun (Fase {phase}).</p>
        <Link to="/" className="btn-primary mt-6">Kembali ke Beranda</Link>
      </div>
    </section>
  );
}

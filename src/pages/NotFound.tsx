import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="container-page grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="font-mono text-6xl font-extrabold text-brand-600">404</p>
        <h1 className="mt-3 text-2xl font-bold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-slate-500">Eksperimen ini sepertinya belum ada di lab kami.</p>
        <Link to="/" className="btn-primary mt-6">Kembali ke Beranda</Link>
      </div>
    </section>
  );
}

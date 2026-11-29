import { useEffect, useRef, useState } from 'react';
import { Check, Download, ImageDown, NotebookPen } from 'lucide-react';
import { useProgressStore } from '../../store/progress';
import { downloadText, svgToPng } from '../../utils/download';

/** Catatan eksperimen per simulasi (tersimpan otomatis) + simpan gambar visualisasi. */
export default function LabNotebook({ slug, title }: { slug: string; title: string }) {
  const saved = useProgressStore((s) => s.notes[slug]);
  const setNote = useProgressStore((s) => s.setNote);
  const [text, setText] = useState(saved?.text ?? '');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [imgMsg, setImgMsg] = useState<string | null>(null);
  const timer = useRef<number>();

  useEffect(() => { setText(useProgressStore.getState().notes[slug]?.text ?? ''); setStatus('idle'); }, [slug]);
  const onChange = (v: string) => {
    setText(v); setStatus('saving');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { setNote(slug, v); setStatus('saved'); }, 500);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const saveImage = async () => {
    const svg = document.querySelector<SVGSVGElement>('section[aria-label="Area simulasi"] svg[role="img"], section[aria-label="Area simulasi"] svg[role="group"]');
    if (!svg) { setImgMsg('Visualisasi belum tersedia.'); return; }
    try { await svgToPng(svg, `eksplorlab-${slug}.png`); setImgMsg('Gambar tersimpan ke folder unduhan.'); }
    catch { setImgMsg('Browser menolak membuat gambar. Coba browser lain.'); }
  };
  const tanggal = new Date().toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' });

  return (
    <section className="card p-5" aria-labelledby="notebook-h">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="notebook-h" className="flex items-center gap-2 text-lg font-bold"><NotebookPen size={18} className="text-brand-600" /> Lab Notebook</h2>
        <span className="text-xs text-slate-500" aria-live="polite">{status === 'saving' ? 'Menyimpan…' : status === 'saved' || saved ? <span className="inline-flex items-center gap-1"><Check size={12} /> Tersimpan di perangkat ini</span> : ''}</span>
      </div>
      <label htmlFor={`note-${slug}`} className="sr-only">Catatan eksperimen</label>
      <textarea id={`note-${slug}`} value={text} onChange={(e) => onChange(e.target.value)} rows={5} maxLength={4000}
        placeholder={'Tulis hipotesis, data, dan kesimpulanmu di sini.\nContoh: Di Bulan bola jatuh 2,5× lebih lama daripada di Bumi.'}
        className="mt-3 w-full resize-y rounded-xl border border-surface-line bg-paper p-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-ink-600 dark:bg-ink-950" />
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={saveImage} className="btn-ghost px-4 py-2"><ImageDown size={16} /> Simpan gambar visualisasi</button>
        <button type="button" disabled={!text.trim()} onClick={() => downloadText(`EksplorLab — ${title}\n${tanggal}\n\n${text}\n`, `catatan-${slug}.txt`)} className="btn-ghost px-4 py-2 disabled:opacity-50"><Download size={16} /> Unduh catatan (.txt)</button>
      </div>
      {imgMsg && <p className="mt-2 text-xs text-slate-500" role="status">{imgMsg}</p>}
    </section>
  );
}

import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Activity, CheckCircle2, Eye, HelpCircle, Info, SlidersHorizontal, XCircle } from 'lucide-react';
import Slider from '../../components/sim/Slider';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import Segmented from '../../components/sim/Segmented';
import Insight from '../../components/sim/Insight';
import { useAnimationFrame } from '../../hooks/useAnimationFrame';
import { pressable } from '../../utils/a11y';

type Sys = 'semua' | 'saraf' | 'pernapasan' | 'peredaran' | 'pencernaan' | 'ekskresi' | 'rangka';
const SYS_LABEL: Record<Exclude<Sys, 'semua'>, string> = { saraf: 'Sistem saraf', pernapasan: 'Sistem pernapasan', peredaran: 'Sistem peredaran darah', pencernaan: 'Sistem pencernaan', ekskresi: 'Sistem ekskresi', rangka: 'Sistem rangka' };

interface Organ { id: string; name: string; sys: Exclude<Sys, 'semua'>; fn: string; fact: string }
export const ORGANS: Organ[] = [
  { id: 'otak', name: 'Otak', sys: 'saraf', fn: 'Pusat kendali tubuh: berpikir, mengingat, dan mengatur gerak serta organ lain.', fact: 'Beratnya sekitar 1,4 kg tetapi memakai ±20% energi tubuh.' },
  { id: 'sumsum', name: 'Sumsum tulang belakang', sys: 'saraf', fn: 'Jalur utama pesan saraf antara otak dan seluruh tubuh, juga pusat gerak refleks.', fact: 'Dilindungi oleh tulang belakang yang tersusun dari 33 ruas.' },
  { id: 'trakea', name: 'Trakea', sys: 'pernapasan', fn: 'Saluran udara dari tenggorokan menuju paru-paru.', fact: 'Diperkuat cincin tulang rawan berbentuk huruf C agar tidak mengempis.' },
  { id: 'paru', name: 'Paru-paru', sys: 'pernapasan', fn: 'Tempat pertukaran gas: oksigen masuk ke darah, karbon dioksida dikeluarkan.', fact: 'Memiliki sekitar 300 juta alveolus dengan luas permukaan ±70 m².' },
  { id: 'jantung', name: 'Jantung', sys: 'peredaran', fn: 'Memompa darah ke seluruh tubuh melalui pembuluh darah.', fact: 'Berdetak sekitar 100.000 kali sehari.' },
  { id: 'pembuluh', name: 'Pembuluh darah', sys: 'peredaran', fn: 'Arteri (merah) membawa darah dari jantung, vena (biru) membawa darah kembali ke jantung.', fact: 'Jika disambung, panjang seluruh pembuluh darah bisa mencapai ±100.000 km.' },
  { id: 'kerongkongan', name: 'Kerongkongan', sys: 'pencernaan', fn: 'Menyalurkan makanan dari mulut ke lambung dengan gerak peristaltik.', fact: 'Makanan tetap bisa sampai ke lambung walau kita sedang terbalik.' },
  { id: 'hati', name: 'Hati', sys: 'pencernaan', fn: 'Menghasilkan empedu, menyimpan cadangan energi, dan menetralkan racun.', fact: 'Organ dalam terbesar dan bisa beregenerasi sebagian.' },
  { id: 'lambung', name: 'Lambung', sys: 'pencernaan', fn: 'Mencerna makanan secara mekanis dan kimiawi dengan asam lambung dan enzim.', fact: 'Asam lambung memiliki pH sekitar 1,5–3,5.' },
  { id: 'ususHalus', name: 'Usus halus', sys: 'pencernaan', fn: 'Menyelesaikan pencernaan dan menyerap sari-sari makanan ke dalam darah.', fact: 'Panjangnya sekitar 6 meter, berlipat-lipat di dalam perut.' },
  { id: 'ususBesar', name: 'Usus besar', sys: 'pencernaan', fn: 'Menyerap air dan garam mineral, lalu membentuk sisa makanan menjadi feses.', fact: 'Dihuni triliunan bakteri baik yang membantu pencernaan.' },
  { id: 'ginjal', name: 'Ginjal', sys: 'ekskresi', fn: 'Menyaring darah dan membuang zat sisa dalam bentuk urine.', fact: 'Kedua ginjal menyaring sekitar 180 liter darah per hari.' },
  { id: 'kandung', name: 'Kandung kemih', sys: 'ekskresi', fn: 'Menampung urine sementara sebelum dikeluarkan.', fact: 'Bisa menampung sekitar 400–600 mL urine.' },
  { id: 'rangka', name: 'Kerangka', sys: 'rangka', fn: 'Menopang tubuh, melindungi organ dalam, dan tempat melekatnya otot.', fact: 'Tubuh orang dewasa memiliki 206 tulang.' },
];
const byId = (id: string) => ORGANS.find((o) => o.id === id)!;
const ACTIVITY = [
  { id: 'tidur', label: 'Tidur', hr: 55, sv: 65, rr: 12 },
  { id: 'duduk', label: 'Duduk', hr: 72, sv: 70, rr: 16 },
  { id: 'jalan', label: 'Jalan', hr: 105, sv: 85, rr: 22 },
  { id: 'lari', label: 'Lari', hr: 160, sv: 100, rr: 36 },
] as const;

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const newQuestion = (prev?: string) => {
  const pool = ORGANS.filter((o) => o.id !== prev);
  const ans = pool[Math.floor(Math.random() * pool.length)];
  return { ans: ans.id, options: shuffle([ans, ...shuffle(ORGANS.filter((o) => o.id !== ans.id)).slice(0, 3)]).map((o) => o.id) };
};

export default function PenjelajahAnatomi() {
  const [sys, setSys] = useState<Sys>('semua');
  const [sel, setSel] = useState('jantung');
  const [skin, setSkin] = useState(0.35);
  const [hr, setHr] = useState(72);
  const [sv, setSv] = useState(70);
  const [rr, setRr] = useState(16);
  const [quiz, setQuiz] = useState(false);
  const [q, setQ] = useState(() => newQuestion());
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  const t = useRef(0);
  const [, setFrame] = useState(0);
  useAnimationFrame((dt) => { t.current += dt; setFrame((f) => f + 1); }, true);

  const co = (hr * sv) / 1000; // L/menit
  const beat = Math.max(0, Math.sin(t.current * Math.PI * (hr / 60))) ** 10;
  const breath = Math.sin(t.current * 2 * Math.PI * (rr / 60));
  const focus = quiz ? q.ans : sel;
  const vis = (o: string) => (quiz ? (o === q.ans ? 1 : 0.18) : sys === 'semua' || byId(o).sys === sys ? 1 : 0.1);
  const O = byId(sel);

  const answer = (id: string) => { if (picked) return; setPicked(id); setScore((s) => ({ ok: s.ok + (id === q.ans ? 1 : 0), total: s.total + 1 })); };
  const next = () => { setQ(newQuestion(q.ans)); setPicked(null); };

  const part = (id: string, node: ReactNode) => (
    <g key={id} opacity={vis(id)} className={quiz ? '' : 'cursor-pointer'} style={{ transition: 'opacity 0.3s' }} {...pressable(() => setSel(id), `Pilih organ ${byId(id).name}`, { disabled: quiz, pressed: sel === id })}>
      {node}
      {focus === id && <g className="pointer-events-none" filter="url(#an-glow)" opacity="0.9">{node}</g>}
    </g>
  );

  // jalur aliran darah untuk titik-titik
  const flowDots = useMemo(() => [[212, 205, 200, 90], [212, 205, 120, 360], [212, 205, 280, 360], [212, 205, 170, 590], [212, 205, 230, 590]], []);
  const k = (t.current * co * 0.09) % 1;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5 lg:col-start-1 lg:row-start-1">
        <Panel title={quiz ? 'Tebak Organ' : 'Model Tubuh'} icon={<Eye size={16} />} actions={<span className="font-mono text-xs text-slate-500">♥ {hr} bpm · napas {rr}/mnt</span>}>
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <svg viewBox="0 0 400 640" className="mx-auto max-h-[560px] w-full rounded-xl bg-paper dark:bg-ink-950" role="group" aria-label={quiz ? 'Organ yang disorot perlu ditebak' : `Model tubuh, organ terpilih: ${O.name}`}>
              <defs><filter id="an-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter></defs>
              {/* siluet tubuh */}
              <g fill="#f5d0b5" opacity={0.25 + skin} stroke="#d6a585" strokeWidth="2">
                <ellipse cx="200" cy="62" rx="38" ry="46" />
                <rect x="183" y="100" width="34" height="30" />
                <path d="M138,126 Q200,116 262,126 L274,150 L270,300 Q268,350 262,402 L138,402 Q132,350 130,300 L126,150 Z" />
                <path d="M136,138 Q108,250 102,372" fill="none" strokeWidth="30" stroke="#f5d0b5" strokeLinecap="round" />
                <path d="M264,138 Q292,250 298,372" fill="none" strokeWidth="30" stroke="#f5d0b5" strokeLinecap="round" />
                <path d="M172,398 L164,598" fill="none" strokeWidth="40" stroke="#f5d0b5" strokeLinecap="round" />
                <path d="M228,398 L236,598" fill="none" strokeWidth="40" stroke="#f5d0b5" strokeLinecap="round" />
              </g>
              {/* rangka */}
              {part('rangka', (
                <g fill="none" stroke="#e7e5e4" strokeWidth="5" strokeLinecap="round">
                  <ellipse cx="200" cy="58" rx="32" ry="38" strokeWidth="4" stroke="#d6d3d1" />
                  <path d="M150,138 L250,138" />
                  {[160, 180, 200, 220, 240].map((y, i) => <path key={y} d={`M200,${y} Q${152 + i * 2},${y + 2} ${150 + i * 3},${y + 22}`} strokeWidth="4" />)}
                  {[160, 180, 200, 220, 240].map((y, i) => <path key={`r${y}`} d={`M200,${y} Q${248 - i * 2},${y + 2} ${250 - i * 3},${y + 22}`} strokeWidth="4" />)}
                  <path d="M200,100 L200,385" strokeWidth="7" stroke="#d6d3d1" strokeDasharray="9 3" />
                  <path d="M160,372 Q200,410 240,372 L236,400 Q200,420 164,400 Z" strokeWidth="4" />
                  <path d="M140,140 L112,250 L104,368" strokeWidth="6" /><path d="M260,140 L288,250 L296,368" strokeWidth="6" />
                  <path d="M172,404 L168,500 L164,596" strokeWidth="7" /><path d="M228,404 L232,500 L236,596" strokeWidth="7" />
                </g>
              ))}
              {/* saraf */}
              {part('sumsum', (
                <g stroke="#facc15" strokeWidth="3" fill="none">
                  <path d="M200,98 L200,392" strokeWidth="5" />
                  <path d="M200,150 Q160,170 112,250 L104,368 M200,150 Q240,170 288,250 L296,368 M200,380 L170,500 L165,596 M200,380 L230,500 L235,596" strokeWidth="1.5" />
                </g>
              ))}
              {part('otak', <g><ellipse cx="200" cy="50" rx="28" ry="24" fill="#f9a8d4" stroke="#be185d" strokeWidth="2" /><path d="M180,44 q8,-8 14,0 t14,0 t10,4 M182,56 q8,-6 16,0 t16,0" fill="none" stroke="#be185d" strokeWidth="1.5" /></g>)}
              {/* peredaran */}
              {part('pembuluh', (
                <g fill="none" strokeWidth="2.5" strokeLinecap="round">
                  {flowDots.map(([x1, y1, x2, y2], i) => <path key={i} d={`M${x1},${y1} Q${(x1 + x2) / 2 + (i % 2 ? 16 : -16)},${(y1 + y2) / 2} ${x2},${y2}`} stroke="#dc2626" />)}
                  {flowDots.map(([x1, y1, x2, y2], i) => <path key={`v${i}`} d={`M${x1 - 6},${y1 + 4} Q${(x1 + x2) / 2 + (i % 2 ? 4 : -28)},${(y1 + y2) / 2 + 6} ${x2 - 6},${y2 + 4}`} stroke="#2563eb" />)}
                  {flowDots.map(([x1, y1, x2, y2], i) => { const kk = (k + i * 0.2) % 1; const mx = (x1 + x2) / 2 + (i % 2 ? 16 : -16), my = (y1 + y2) / 2; const x = (1 - kk) ** 2 * x1 + 2 * (1 - kk) * kk * mx + kk * kk * x2, y = (1 - kk) ** 2 * y1 + 2 * (1 - kk) * kk * my + kk * kk * y2; return <circle key={`d${i}`} cx={x} cy={y} r="3.5" fill="#fca5a5" stroke="#dc2626" />; })}
                </g>
              ))}
              {/* pernapasan */}
              {part('kerongkongan', <path d="M200,110 L203,180 Q206,240 220,262" fill="none" stroke="#d6a585" strokeWidth="6" strokeLinecap="round" />)}
              {part('trakea', <g><rect x="194" y="108" width="12" height="62" rx="5" fill="#fecaca" stroke="#e11d48" strokeWidth="1.5" />{[118, 130, 142, 154].map((y) => <line key={y} x1="194" x2="206" y1={y} y2={y} stroke="#e11d48" strokeWidth="1" />)}</g>)}
              {part('paru', (
                <g transform={`translate(200 200) scale(${1 + breath * 0.05} ${1 + breath * 0.08}) translate(-200 -200)`} fill="#fda4af" stroke="#be123c" strokeWidth="2">
                  <path d="M196,168 Q150,150 146,210 Q144,246 168,252 Q192,256 194,230 Z" />
                  <path d="M206,168 Q252,150 256,210 Q258,246 236,252 Q214,256 208,230 Z" />
                  <path d="M200,168 L182,190 M200,168 L220,190" fill="none" strokeWidth="2.5" />
                </g>
              ))}
              {part('jantung', (
                <g transform={`translate(212 212) scale(${1 + beat * 0.16}) translate(-212 -212)`}>
                  <path d="M212,236 C188,220 186,198 200,192 C207,189 212,194 212,199 C212,194 217,189 224,192 C238,198 236,220 212,236 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
                </g>
              ))}
              {/* pencernaan */}
              {part('hati', <path d="M150,262 Q160,244 200,246 Q222,248 222,262 Q206,286 166,284 Q148,280 150,262 Z" fill="#9a3412" stroke="#7c2d12" strokeWidth="2" />)}
              {part('lambung', <path d="M220,258 Q250,250 254,272 Q256,296 232,298 Q214,296 214,284 Q228,284 230,274 Q226,266 220,266 Z" fill="#fdba74" stroke="#c2410c" strokeWidth="2" />)}
              {part('ginjal', <g fill="#9f1239" stroke="#4c0519" strokeWidth="1.5"><path d="M164,290 q-12,14 0,30 q10,6 10,-6 q-4,-8 0,-16 q0,-12 -10,-8 z" /><path d="M236,290 q12,14 0,30 q-10,6 -10,-6 q4,-8 0,-16 q0,-12 10,-8 z" /></g>)}
              {part('ususBesar', <path d="M162,376 V306 H238 V376" fill="none" stroke="#d97706" strokeWidth="13" strokeLinejoin="round" strokeLinecap="round" />)}
              {part('ususHalus', <path d="M180,320 h40 q8,0 8,8 t-8,8 h-40 q-8,0 -8,8 t8,8 h40 q8,0 8,8 t-8,8 h-34" fill="none" stroke="#fca5a5" strokeWidth="7" strokeLinecap="round" />)}
              {part('kandung', <ellipse cx="200" cy="392" rx="16" ry="12" fill="#fde68a" stroke="#ca8a04" strokeWidth="2" />)}
            </svg>

            <div className="space-y-4">
              {quiz ? (
                <div className="rounded-xl bg-paper p-4 dark:bg-ink-950">
                  <p className="flex items-center gap-2 text-sm font-bold"><HelpCircle size={16} className="text-brand-600" /> Organ yang menyala ini namanya apa?</p>
                  <div className="mt-3 grid gap-2">
                    {q.options.map((id) => {
                      const ok = id === q.ans, chosen = picked === id;
                      return (
                        <button key={id} type="button" onClick={() => answer(id)} disabled={!!picked}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition ${picked ? (ok ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10' : chosen ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-500/10' : 'border-surface-line opacity-60 dark:border-ink-600') : 'border-surface-line bg-surface hover:border-brand-400 dark:border-ink-600 dark:bg-ink-800'}`}>
                          {byId(id).name}{picked && ok && <CheckCircle2 size={16} />}{chosen && !ok && <XCircle size={16} />}
                        </button>
                      );
                    })}
                  </div>
                  {picked && <p className="mt-3 text-xs text-slate-600 dark:text-slate-300"><b>{byId(q.ans).name}:</b> {byId(q.ans).fn}</p>}
                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-mono text-sm font-bold">Skor {score.ok}/{score.total}</span>
                    <button type="button" onClick={next} disabled={!picked} className="btn-primary px-4 py-2 disabled:opacity-50">Soal berikutnya</button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-paper p-4 dark:bg-ink-950">
                  <p className="text-lg font-extrabold">{O.name}</p>
                  <span className="chip mt-1 bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">{SYS_LABEL[O.sys]}</span>
                  <p className="mt-3 text-sm"><b>Fungsi:</b> {O.fn}</p>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300"><b>Tahukah kamu?</b> {O.fact}</p>
                </div>
              )}
              <div className="flex flex-wrap gap-1.5">
                {ORGANS.filter((o) => sys === 'semua' || o.sys === sys).map((o) => (
                  <button key={o.id} type="button" disabled={quiz} onClick={() => setSel(o.id)} className={`chip transition disabled:opacity-40 ${sel === o.id && !quiz ? 'bg-brand-600 text-white' : 'bg-paper hover:bg-brand-50 dark:bg-ink-950'}`}>{o.name}</button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">Gambar disederhanakan untuk belajar. Konten ini edukatif, bukan alat diagnosis medis.</p>
            </div>
          </div>
        </Panel>
        <Insight>{hr >= 140 ? `Saat berlari, jantung berdetak ${hr} kali per menit dan curah jantung naik menjadi ${co.toFixed(1)} L/menit agar otot mendapat lebih banyak oksigen. Napas juga ikut cepat (${rr}/menit).` : hr <= 60 ? `Saat tidur, tubuh butuh lebih sedikit oksigen sehingga curah jantung hanya ${co.toFixed(1)} L/menit.` : `Dalam satu menit jantung memompa sekitar ${co.toFixed(1)} liter darah. Seluruh darah tubuh (±5 L) beredar kira-kira setiap ${(5 / co).toFixed(1)} menit.`}</Insight>
      </div>

      <aside className="space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Segmented label="Tampilkan sistem" value={sys} onChange={(v) => { setSys(v); if (v !== 'semua' && byId(sel).sys !== v) setSel(ORGANS.find((o) => o.sys === v)!.id); }} cols={3}
              options={[{ id: 'semua', label: 'Semua' }, { id: 'saraf', label: 'Saraf' }, { id: 'pernapasan', label: 'Napas' }, { id: 'peredaran', label: 'Peredaran' }, { id: 'pencernaan', label: 'Cerna' }, { id: 'ekskresi', label: 'Ekskresi' }, { id: 'rangka', label: 'Rangka' }]} />
            <Slider label="Ketebalan kulit (tampilan)" value={skin} min={0} max={0.75} step={0.05} decimals={2} onChange={setSkin} />
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={quiz} onChange={(e) => { setQuiz(e.target.checked); setPicked(null); }} />Mode Tebak Organ</label>
          </div>
        </Panel>
        <Panel title="Jantung & Napas" icon={<Activity size={16} />}>
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Aktivitas">
              {ACTIVITY.map((a) => <button key={a.id} type="button" onClick={() => { setHr(a.hr); setSv(a.sv); setRr(a.rr); }} aria-pressed={hr === a.hr && rr === a.rr} className={`rounded-lg px-1 py-1.5 text-xs font-semibold transition ${hr === a.hr && rr === a.rr ? 'bg-brand-600 text-white' : 'bg-paper hover:bg-brand-50 dark:bg-ink-950 dark:hover:bg-ink-700'}`}>{a.label}</button>)}
            </div>
            <Slider label="Denyut jantung (HR)" value={hr} min={40} max={180} unit="bpm" onChange={setHr} />
            <Slider label="Volume sekuncup (SV)" value={sv} min={50} max={120} unit="mL" onChange={setSv} />
            <Slider label="Frekuensi napas" value={rr} min={8} max={40} unit="/mnt" onChange={setRr} />
            <Readout items={[['Curah jantung', `${co.toFixed(2)} L/mnt`], ['Detak/hari', `${(hr * 1440).toLocaleString('id-ID')}`], ['Napas/hari', `${(rr * 1440).toLocaleString('id-ID')}`]]} />
            <p className="flex items-start gap-1.5 text-[11px] text-slate-500"><Info size={13} className="shrink-0" /> CO = HR × SV. Nilai disederhanakan untuk orang dewasa sehat.</p>
          </div>
        </Panel>
      </aside>
    </div>
  );
}

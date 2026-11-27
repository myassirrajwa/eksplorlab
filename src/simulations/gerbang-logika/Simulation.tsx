import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, SlidersHorizontal, Table2, XCircle } from 'lucide-react';
import Panel from '../../components/sim/Panel';
import Segmented from '../../components/sim/Segmented';
import Toggles from '../../components/sim/Toggles';
import Insight from '../../components/sim/Insight';

type Gate = 'AND' | 'OR' | 'XOR' | 'NOT';
const BASE: Record<Gate, (a: number, b: number) => number> = {
  AND: (a, b) => a & b,
  OR: (a, b) => a | b,
  XOR: (a, b) => a ^ b,
  NOT: (a) => 1 - a,
};
const NAMES: Record<string, string> = { AND: 'AND', OR: 'OR', XOR: 'XOR', NOT: 'NOT', 'AND+NOT': 'NAND', 'OR+NOT': 'NOR', 'XOR+NOT': 'XNOR' };
const EXPR: Record<string, string> = { AND: 'Y = A · B', OR: 'Y = A + B', XOR: 'Y = A ⊕ B', NOT: 'Y = Ā', NAND: 'Y = NOT (A · B)', NOR: 'Y = NOT (A + B)', XNOR: 'Y = NOT (A ⊕ B)' };
const DESC: Record<string, string> = {
  AND: 'Keluaran 1 hanya jika A dan B sama-sama 1. Seperti dua saklar yang dipasang seri.',
  OR: 'Keluaran 1 jika minimal satu input bernilai 1. Seperti dua saklar yang dipasang paralel.',
  XOR: 'Keluaran 1 jika kedua input berbeda. Dipakai pada rangkaian penjumlah biner.',
  NOT: 'Membalik nilai input: 1 menjadi 0, 0 menjadi 1.',
  NAND: 'Kebalikan AND. Gerbang universal: semua gerbang lain bisa dibuat hanya dari NAND.',
  NOR: 'Kebalikan OR. Keluaran 1 hanya jika kedua input 0.',
  XNOR: 'Kebalikan XOR. Keluaran 1 jika kedua input sama, berguna untuk membandingkan bit.',
};
const ON = '#22c55e', OFF = '#94a3b8';
const GX = 270, GY = 110; // pojok kiri atas simbol gerbang (90 × 80)

function Switch({ y, v, label, onClick }: { y: number; v: number; label: string; onClick: () => void }) {
  return (
    <g onClick={onClick} className="cursor-pointer" role="button" aria-label={`Input ${label} = ${v}, klik untuk mengubah`} tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick()}>
      <rect x="40" y={y - 22} width="76" height="44" rx="22" fill={v ? ON : '#cbd5e1'} style={{ transition: 'fill 0.2s' }} />
      <circle cx={v ? 94 : 62} cy={y} r="17" fill="white" style={{ transition: 'cx 0.2s' }} />
      <text x="20" y={y + 6} textAnchor="middle" className="fill-ink-900 text-[18px] font-extrabold dark:fill-white">{label}</text>
      <text x={v ? 94 : 62} y={y + 6} textAnchor="middle" className="fill-ink-900 font-mono text-[15px] font-bold" style={{ transition: 'x 0.2s' }}>{v}</text>
    </g>
  );
}

export default function GerbangLogika() {
  const [gate, setGate] = useState<Gate>('AND');
  const [inv, setInv] = useState(false);
  const [A, setA] = useState(1);
  const [B, setB] = useState(0);
  const [quiz, setQuiz] = useState(false);
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null, null]);
  const [checked, setChecked] = useState(false);
  const [showBinary, setShowBinary] = useState(true);

  const one = gate === 'NOT';
  const name = NAMES[inv && !one ? `${gate}+NOT` : gate];
  const out = (a: number, b: number) => { const y = BASE[gate](a, b); return inv && !one ? 1 - y : y; };
  const Y = out(A, B);
  const mid = BASE[gate](A, B);
  const rows = one ? [[0, 0], [1, 0]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
  useEffect(() => { setAnswers([null, null, null, null]); setChecked(false); }, [gate, inv, quiz]);
  const score = rows.filter(([a, b], i) => answers[i] === out(a, b)).length;

  const gatePath = gate === 'AND' ? 'M0,0 H45 A40,40 0 0 1 45,80 H0 Z' : gate === 'NOT' ? 'M0,0 L78,40 L0,80 Z' : 'M0,0 Q45,0 90,40 Q45,80 0,80 Q22,40 0,0 Z';
  const outX = GX + (gate === 'AND' ? 85 : gate === 'NOT' ? 78 : 90);
  const bubble = inv && !one;
  const wireEnd = outX + (bubble ? 14 : 0) + (gate === 'NOT' ? 12 : 0);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <Panel title={`Gerbang ${name}`} icon={<Eye size={16} />} actions={<span className="font-mono text-xs font-semibold text-brand-700 dark:text-leaf-300">{EXPR[name]}</span>}>
          <svg viewBox="0 0 640 300" className="w-full rounded-xl bg-paper dark:bg-ink-950" role="img" aria-label={`Gerbang ${name} dengan input A ${A}${one ? '' : ` dan B ${B}`}, keluaran ${Y}.`}>
            {/* kabel input */}
            {one ? (
              <path d={`M116 100 H190 V150 H${GX}`} fill="none" stroke={A ? ON : OFF} strokeWidth="5" strokeLinejoin="round" />
            ) : (
              <>
                <path d={`M116 100 H200 V130 H${GX + 6}`} fill="none" stroke={A ? ON : OFF} strokeWidth="5" strokeLinejoin="round" />
                <path d={`M116 200 H200 V170 H${GX + 6}`} fill="none" stroke={B ? ON : OFF} strokeWidth="5" strokeLinejoin="round" />
              </>
            )}
            <Switch y={100} v={A} label="A" onClick={() => setA((v) => 1 - v)} />
            {!one && <Switch y={200} v={B} label="B" onClick={() => setB((v) => 1 - v)} />}
            {/* gerbang */}
            <g transform={`translate(${GX} ${GY})`}>
              {gate === 'XOR' && <path d="M-12,0 Q10,40 -12,80" fill="none" className="stroke-ink-900 dark:stroke-slate-200" strokeWidth="4" />}
              <path d={gatePath} className="fill-surface stroke-ink-900 dark:fill-ink-800 dark:stroke-slate-200" strokeWidth="4" strokeLinejoin="round" />
              <text x={gate === 'NOT' ? 26 : 38} y="46" textAnchor="middle" className="fill-ink-900 text-[13px] font-extrabold dark:fill-white">{gate}</text>
            </g>
            {gate === 'NOT' && <circle cx={outX + 6} cy="150" r="6" className="fill-surface stroke-ink-900 dark:fill-ink-800 dark:stroke-slate-200" strokeWidth="3" />}
            {bubble && <circle cx={outX + 7} cy="150" r="7" className="fill-surface stroke-ink-900 dark:fill-ink-800 dark:stroke-slate-200" strokeWidth="3" />}
            {bubble && showBinary && <text x={outX - 6} y="104" textAnchor="middle" className="fill-slate-500 font-mono text-[11px]">{gate}: {mid}</text>}
            {/* kabel keluaran & lampu */}
            <line x1={wireEnd} x2="520" y1="150" y2="150" stroke={Y ? ON : OFF} strokeWidth="5" />
            {Y === 1 && <circle cx="550" cy="150" r="50" fill="url(#lg-glow)" />}
            <circle cx="550" cy="150" r="28" fill={Y ? '#fde047' : '#e2e8f0'} className="stroke-ink-900 dark:stroke-slate-300" strokeWidth="3" style={{ transition: 'fill 0.2s' }} />
            <text x="550" y="157" textAnchor="middle" className="fill-ink-900 font-mono text-[20px] font-extrabold">{Y}</text>
            <text x="550" y="206" textAnchor="middle" className="fill-slate-500 text-[12px] font-semibold">Y = {Y} ({Y ? 'menyala' : 'mati'})</text>
            {showBinary && (
              <g className="fill-slate-500 font-mono text-[11px]">
                <text x="150" y="92">{A ? 'HIGH' : 'LOW'}</text>
                {!one && <text x="150" y="192">{B ? 'HIGH' : 'LOW'}</text>}
              </g>
            )}
            <defs><radialGradient id="lg-glow"><stop offset="0%" stopColor="#fde047" stopOpacity="0.8" /><stop offset="100%" stopColor="#fde047" stopOpacity="0" /></radialGradient></defs>
          </svg>
          <p className="mt-2 text-xs text-slate-500">Klik saklar A{one ? '' : ' atau B'} untuk mengubah input. Kabel hijau berarti logika 1 (tegangan tinggi).</p>
        </Panel>
        <Insight title={name}>{DESC[name]}</Insight>
      </div>

      <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Segmented label="Jenis gerbang" value={gate} onChange={setGate} options={[{ id: 'AND', label: 'AND' }, { id: 'OR', label: 'OR' }, { id: 'XOR', label: 'XOR' }, { id: 'NOT', label: 'NOT' }]} />
            <label className={`flex items-start gap-2 text-sm ${one ? 'opacity-50' : 'cursor-pointer'}`}>
              <input type="checkbox" disabled={one} className="mt-0.5 h-4 w-4 accent-brand-600" checked={inv && !one} onChange={(e) => setInv(e.target.checked)} />
              <span>Pasang NOT di keluaran<span className="block text-xs text-slate-500">AND → NAND, OR → NOR, XOR → XNOR</span></span>
            </label>
            <Toggles items={[['Tampilkan nilai perantara', showBinary, setShowBinary], ['Mode latihan tabel kebenaran', quiz, setQuiz]]} />
          </div>
        </Panel>
        <Panel title="Tabel Kebenaran" icon={<Table2 size={16} />}>
          <table className="w-full text-center font-mono text-sm">
            <thead><tr className="text-xs text-slate-500"><th className="pb-2">A</th>{!one && <th className="pb-2">B</th>}<th className="pb-2">Y = {name}</th></tr></thead>
            <tbody>
              {rows.map(([a, b], i) => {
                const cur = a === A && (one || b === B);
                const correct = out(a, b);
                const ans = answers[i];
                return (
                  <tr key={i} className={`border-t border-surface-line dark:border-ink-600 ${cur ? 'bg-brand-50 font-bold dark:bg-ink-950' : ''}`}>
                    <td className="py-2">{a}</td>{!one && <td>{b}</td>}
                    <td>
                      {quiz ? (
                        <button type="button" onClick={() => { setChecked(false); setAnswers((x) => x.map((v, j) => (j === i ? (v === 1 ? 0 : 1) : v))); }}
                          className={`inline-flex h-8 w-12 items-center justify-center gap-1 rounded-lg border text-sm font-bold ${checked ? (ans === correct ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10' : 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-500/10') : 'border-surface-line bg-paper dark:border-ink-600 dark:bg-ink-950'}`}
                          aria-label={`Jawaban untuk A=${a}${one ? '' : `, B=${b}`}`}>
                          {ans ?? '?'}{checked && (ans === correct ? <CheckCircle2 size={12} /> : <XCircle size={12} />)}
                        </button>
                      ) : <span className={correct ? 'text-emerald-600' : 'text-slate-400'}>{correct}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {quiz && (
            <div className="mt-3 space-y-2">
              <button type="button" onClick={() => setChecked(true)} disabled={answers.slice(0, rows.length).some((a) => a === null)} className="btn-primary w-full disabled:opacity-50">Periksa jawaban</button>
              {checked && <p className={`text-center text-sm font-bold ${score === rows.length ? 'text-emerald-600' : 'text-rose-600'}`}>{score === rows.length ? 'Sempurna! Semua benar.' : `Benar ${score} dari ${rows.length}. Coba lagi!`}</p>}
              <p className="text-[11px] text-slate-500">Klik kotak "?" untuk mengisi 0 atau 1. Ubah saklar di atas untuk menguji tebakanmu.</p>
            </div>
          )}
        </Panel>
      </aside>
    </div>
  );
}

import { useState } from 'react';
import { Atom, CheckCircle2, Eye, FlaskConical, Minus, Plus, RotateCcw, SlidersHorizontal, Scale } from 'lucide-react';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import Insight from '../../components/sim/Insight';
import { ATOMS, ELS, REACTIONS, findMolecule, formulaOf, molById, mr, type El, type Molecule } from './molecules';

export function MoleculeDraw({ m, x, y, s = 1, pop = false }: { m: Molecule; x: number; y: number; s?: number; pop?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className={pop ? 'animate-[lk-pop_0.5s_ease-out]' : undefined} style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
      {m.bonds.map(([a, b, order], i) => {
        const A = m.atoms[a], B = m.atoms[b];
        const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
        const offs = order === 1 ? [0] : order === 2 ? [-4, 4] : [-6.5, 0, 6.5];
        return <g key={i}>{offs.map((o) => <line key={o} x1={A.x + nx * o} y1={A.y + ny * o} x2={B.x + nx * o} y2={B.y + ny * o} className="stroke-slate-500 dark:stroke-slate-300" strokeWidth="3.5" strokeLinecap="round" />)}</g>;
      })}
      {m.atoms.map((a, i) => (
        <g key={i}>
          <circle cx={a.x} cy={a.y} r={ATOMS[a.el].r} fill={ATOMS[a.el].color} stroke="#0f172a" strokeWidth="1.5" />
          <circle cx={a.x - ATOMS[a.el].r * 0.35} cy={a.y - ATOMS[a.el].r * 0.35} r={ATOMS[a.el].r * 0.3} fill="white" opacity="0.35" />
          <text x={a.x} y={a.y + 5} textAnchor="middle" className="text-[14px] font-extrabold" fill={ATOMS[a.el].text}>{a.el}</text>
        </g>
      ))}
    </g>
    </g>
  );
}

function Builder() {
  const [count, setCount] = useState<Record<El, number>>({ H: 2, C: 0, N: 0, O: 1 });
  const total = ELS.reduce((s, e) => s + count[e], 0);
  const mol = findMolecule(count);
  const change = (e: El, d: number) => setCount((c) => ({ ...c, [e]: Math.max(0, Math.min(6, c[e] + d)) }));
  const loose = ELS.flatMap((e) => Array.from({ length: count[e] }, () => e));
  const bondsNeeded = ELS.reduce((s, e) => s + count[e] * ATOMS[e].valence, 0);
  const hint = total === 0 ? 'Tambahkan atom dari panel kontrol untuk mulai menyusun molekul.'
    : mol ? `${mol.name} (${mol.formula}) terbentuk! ${mol.info}`
      : total === 1 ? `Satu atom ${ATOMS[loose[0]].name} belum stabil sendirian. Ia butuh ${ATOMS[loose[0]].valence} ikatan.`
        : bondsNeeded % 2 === 1 ? `Jumlah "tangan" ikatan (${bondsNeeded}) ganjil, jadi pasti ada atom yang tidak kebagian pasangan. Tambah atau kurangi satu atom.`
          : 'Belum ada molekul stabil yang cocok di lab ini. Coba H₂O, CO₂, CH₄, NH₃, atau C₂H₄.';
  const valenceDots = (el: El, cx: number, cy: number) => Array.from({ length: ATOMS[el].valence }, (_, k) => {
    const a = (2 * Math.PI * k) / ATOMS[el].valence - Math.PI / 2;
    const R = ATOMS[el].r + 8;
    return <circle key={k} cx={cx + R * Math.cos(a)} cy={cy + R * Math.sin(a)} r="3.5" fill="#f59e0b" />;
  });

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <Panel title="Meja Kerja" icon={<Eye size={16} />} actions={<span className="font-mono text-xs font-semibold text-brand-700 dark:text-leaf-300">{formulaOf(count) || '—'}</span>}>
          <svg viewBox="0 0 640 340" className="w-full rounded-xl bg-paper grid-bg dark:bg-ink-950" role="img" aria-label={mol ? `Molekul ${mol.name} terbentuk` : `${total} atom terpisah`}>
            {mol ? (
              <>
                <MoleculeDraw key={mol.id} m={mol} x={320} y={160} s={1.6} pop />
                <text x="320" y="310" textAnchor="middle" className="fill-ink-900 text-[18px] font-extrabold dark:fill-white">{mol.formula} · {mol.name}</text>
              </>
            ) : (
              loose.map((el, i) => {
                const cols = Math.min(6, loose.length), row = Math.floor(i / cols), col = i % cols;
                const cx = 320 + (col - (cols - 1) / 2) * 90, cy = 120 + row * 110 + (col % 2) * 18;
                return (
                  <g key={i}>
                    {valenceDots(el, cx, cy)}
                    <circle cx={cx} cy={cy} r={ATOMS[el].r * 1.2} fill={ATOMS[el].color} stroke="#0f172a" strokeWidth="1.5" />
                    <text x={cx} y={cy + 6} textAnchor="middle" className="text-[16px] font-extrabold" fill={ATOMS[el].text}>{el}</text>
                  </g>
                );
              })
            )}
            {!mol && total > 0 && <text x="320" y="320" textAnchor="middle" className="fill-slate-500 text-[12px]">Titik oranye = jumlah ikatan yang dibutuhkan tiap atom (valensi)</text>}
          </svg>
          <style>{'@keyframes lk-pop{from{transform:scale(0.6);opacity:0}to{transform:scale(1);opacity:1}}'}</style>
          <div className="mt-4"><Readout items={[['Jumlah atom', `${total}`], ['Mr', `${mr(count)}`], ['Status', mol ? 'Stabil ✓' : 'Belum stabil']]} /></div>
        </Panel>
        <Insight>{hint}</Insight>
      </div>
      <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Pilih Atom" icon={<SlidersHorizontal size={16} />}>
          <ul className="space-y-2">
            {ELS.map((e) => (
              <li key={e} className="flex items-center gap-3 rounded-xl bg-paper p-2 dark:bg-ink-950">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-slate-400 text-sm font-extrabold" style={{ background: ATOMS[e].color, color: ATOMS[e].text }}>{e}</span>
                <span className="flex-1 text-sm leading-tight">{ATOMS[e].name}<span className="block text-[11px] text-slate-500">Ar {ATOMS[e].Ar} · valensi {ATOMS[e].valence}</span></span>
                <button type="button" onClick={() => change(e, -1)} className="grid h-8 w-8 place-items-center rounded-lg bg-surface hover:bg-brand-50 dark:bg-ink-800" aria-label={`Kurangi ${ATOMS[e].name}`}><Minus size={14} /></button>
                <span className="w-4 text-center font-mono font-bold">{count[e]}</span>
                <button type="button" onClick={() => change(e, 1)} className="grid h-8 w-8 place-items-center rounded-lg bg-surface hover:bg-brand-50 dark:bg-ink-800" aria-label={`Tambah ${ATOMS[e].name}`}><Plus size={14} /></button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setCount({ H: 0, C: 0, N: 0, O: 0 })} className="btn-ghost mt-4 w-full"><RotateCcw size={16} /> Kosongkan meja</button>
        </Panel>
        <Panel title="Molekul yang bisa dibuat" icon={<Atom size={16} />}>
          <div className="flex flex-wrap gap-1.5">
            {['H2O', 'CO2', 'CH4', 'NH3', 'O2', 'N2', 'H2', 'CO', 'H2O2', 'HCN', 'C2H4'].map((id) => {
              const m = molById(id);
              return <button key={id} type="button" onClick={() => setCount({ H: 0, C: 0, N: 0, O: 0, ...m.count })} className={`chip ${mol?.id === id ? 'bg-brand-600 text-white' : 'bg-paper hover:bg-brand-50 dark:bg-ink-950'}`}>{m.formula}</button>;
            })}
          </div>
          <p className="mt-2 text-[11px] text-slate-500">Klik untuk mengisi atom otomatis, atau coba susun sendiri.</p>
        </Panel>
      </aside>
    </div>
  );
}

function Balancer() {
  const [rid, setRid] = useState(REACTIONS[0].id);
  const R = REACTIONS.find((r) => r.id === rid)!;
  const species = [...R.left, ...R.right];
  const [coef, setCoef] = useState<number[]>(species.map(() => 1));
  const pick = (id: string) => { setRid(id); setCoef(REACTIONS.find((r) => r.id === id)!.left.concat(REACTIONS.find((r) => r.id === id)!.right).map(() => 1)); };
  const side = (ids: string[], off: number) => {
    const c: Record<El, number> = { H: 0, C: 0, N: 0, O: 0 };
    ids.forEach((id, i) => { const m = molById(id); ELS.forEach((e) => { c[e] += (m.count[e] ?? 0) * coef[off + i]; }); });
    return c;
  };
  const L = side(R.left, 0), Rt = side(R.right, R.left.length);
  const used = ELS.filter((e) => L[e] || Rt[e]);
  const balanced = used.every((e) => L[e] === Rt[e]);
  const massL = R.left.reduce((s, id, i) => s + mr(molById(id).count) * coef[i], 0);
  const massR = R.right.reduce((s, id, i) => s + mr(molById(id).count) * coef[R.left.length + i], 0);
  const term = (id: string, k: number) => `${coef[k] > 1 ? coef[k] : ''}${molById(id).formula}`;
  const eq = `${R.left.map((id, i) => term(id, i)).join(' + ')} → ${R.right.map((id, i) => term(id, R.left.length + i)).join(' + ')}`;

  // gambar molekul sesuai koefisien
  const draws: { id: string; x: number; y: number }[] = [];
  const lay = (ids: string[], off: number, x0: number, x1: number) => {
    const all = ids.flatMap((id, i) => Array.from({ length: coef[off + i] }, () => id));
    all.forEach((id, j) => { const cols = Math.ceil(all.length / 3); const c = Math.floor(j / 3), r = j % 3; draws.push({ id, x: x0 + ((c + 0.5) / cols) * (x1 - x0), y: 70 + r * 100 }); });
  };
  lay(R.left, 0, 20, 290); lay(R.right, R.left.length, 350, 620);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <Panel title={R.name} icon={<FlaskConical size={16} />} actions={balanced ? <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600"><CheckCircle2 size={14} /> Setara</span> : <span className="text-xs font-semibold text-rose-600">Belum setara</span>}>
          <p className="mb-3 text-center font-mono text-lg font-bold sm:text-xl">{eq}</p>
          <svg viewBox="0 0 640 330" className="w-full rounded-xl bg-paper dark:bg-ink-950" role="img" aria-label={`Persamaan ${eq}, ${balanced ? 'sudah setara' : 'belum setara'}`}>
            <text x="155" y="24" textAnchor="middle" className="fill-slate-500 text-[12px] font-bold">PEREAKSI</text>
            <text x="485" y="24" textAnchor="middle" className="fill-slate-500 text-[12px] font-bold">HASIL REAKSI</text>
            <path d="M300 170 H340" stroke={balanced ? '#16a34a' : '#94a3b8'} strokeWidth="4" markerEnd="url(#lk-ah)" />
            <defs><marker id="lk-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill={balanced ? '#16a34a' : '#94a3b8'} /></marker></defs>
            {draws.map((d, i) => <MoleculeDraw key={`${i}-${d.id}`} m={molById(d.id)} x={d.x} y={d.y} s={draws.length > 8 ? 0.42 : 0.62} />)}
          </svg>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-center text-sm">
              <thead><tr className="text-xs text-slate-500"><th className="pb-2 text-left font-medium">Atom</th><th className="pb-2 font-medium">Kiri</th><th className="pb-2 font-medium">Kanan</th><th className="pb-2 font-medium">Status</th></tr></thead>
              <tbody className="font-mono">
                {used.map((e) => (
                  <tr key={e} className="border-t border-surface-line dark:border-ink-600">
                    <td className="py-1.5 text-left font-sans font-semibold">{ATOMS[e].name} ({e})</td><td>{L[e]}</td><td>{Rt[e]}</td>
                    <td className={L[e] === Rt[e] ? 'text-emerald-600' : 'text-rose-600'}>{L[e] === Rt[e] ? '✓' : L[e] > Rt[e] ? 'kanan kurang' : 'kiri kurang'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Insight>{balanced ? `Setara! Jumlah tiap jenis atom di kiri dan kanan sama, sehingga massa pereaksi (${massL}) sama dengan massa hasil (${massR}). Inilah Hukum Kekekalan Massa (Lavoisier).` : 'Atom tidak boleh hilang atau muncul begitu saja. Ubah koefisien (angka di depan rumus) sampai jumlah tiap atom di kiri dan kanan sama. Jangan mengubah indeks kecil di dalam rumus!'}</Insight>
      </div>
      <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Panel Kontrol" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-4">
            <div>
              <label htmlFor="rx" className="text-sm font-semibold">Reaksi</label>
              <select id="rx" value={rid} onChange={(e) => pick(e.target.value)} className="mt-2 w-full rounded-lg border border-surface-line bg-paper px-3 py-2 text-sm dark:border-ink-600 dark:bg-ink-950">
                {REACTIONS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <p className="text-sm font-semibold">Koefisien</p>
            {species.map((id, k) => (
              <div key={`${rid}-${k}`} className="flex items-center gap-3 rounded-xl bg-paper p-2 dark:bg-ink-950">
                <span className="flex-1 font-mono font-bold">{molById(id).formula}<span className="ml-2 font-sans text-[11px] font-normal text-slate-500">{k < R.left.length ? 'pereaksi' : 'hasil'}</span></span>
                <button type="button" onClick={() => setCoef((c) => c.map((v, j) => (j === k ? Math.max(1, v - 1) : v)))} className="grid h-8 w-8 place-items-center rounded-lg bg-surface hover:bg-brand-50 dark:bg-ink-800" aria-label={`Kurangi koefisien ${molById(id).formula}`}><Minus size={14} /></button>
                <span className="w-4 text-center font-mono font-bold">{coef[k]}</span>
                <button type="button" onClick={() => setCoef((c) => c.map((v, j) => (j === k ? Math.min(6, v + 1) : v)))} className="grid h-8 w-8 place-items-center rounded-lg bg-surface hover:bg-brand-50 dark:bg-ink-800" aria-label={`Tambah koefisien ${molById(id).formula}`}><Plus size={14} /></button>
              </div>
            ))}
            <button type="button" onClick={() => setCoef(species.map(() => 1))} className="btn-ghost w-full"><RotateCcw size={16} /> Reset koefisien</button>
          </div>
        </Panel>
        <Panel title="Kekekalan Massa" icon={<Scale size={16} />}>
          <Readout items={[['Massa kiri', `${massL}`], ['Massa kanan', `${massR}`], ['Selisih', `${massL - massR}`]]} />
          <p className="mt-2 text-[11px] text-slate-500">Dalam satuan massa atom relatif (Ar H = 1, C = 12, N = 14, O = 16).</p>
        </Panel>
      </aside>
    </div>
  );
}

export default function LabKimia() {
  const [tab, setTab] = useState<'susun' | 'reaksi'>('susun');
  const tabs = [{ id: 'susun' as const, label: 'Susun Molekul', desc: 'Gabungkan atom menjadi molekul', icon: Atom }, { id: 'reaksi' as const, label: 'Setarakan Reaksi', desc: 'Atur koefisien persamaan kimia', icon: FlaskConical }];
  return (
    <div>
      <div role="tablist" aria-label="Pilih eksperimen" className="mb-5 grid gap-2 sm:grid-cols-2">
        {tabs.map((t) => {
          const on = tab === t.id, Icon = t.icon;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => setTab(t.id)}
              className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${on ? 'border-brand-600 bg-brand-600 text-white shadow-soft' : 'border-surface-line bg-surface hover:border-brand-400 dark:border-ink-600 dark:bg-ink-800'}`}>
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${on ? 'bg-white/15' : 'bg-paper text-brand-600 dark:bg-ink-950'}`}><Icon size={20} /></span>
              <span><span className="block text-sm font-bold">{t.label}</span><span className={`block text-xs ${on ? 'text-white/80' : 'text-slate-500'}`}>{t.desc}</span></span>
            </button>
          );
        })}
      </div>
      <div role="tabpanel">{tab === 'susun' ? <Builder /> : <Balancer />}</div>
    </div>
  );
}

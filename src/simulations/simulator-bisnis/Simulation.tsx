import { useMemo, useState } from 'react';
import { CalendarDays, Gauge, LineChart as ChartIcon, RotateCcw, SlidersHorizontal, Store, Trophy } from 'lucide-react';
import Slider from '../../components/sim/Slider';
import Panel from '../../components/sim/Panel';
import Readout from '../../components/sim/Readout';
import Insight from '../../components/sim/Insight';
import LineChart from '../../components/sim/LineChart';
import { fmtID } from '../../utils/path';

const FC = 25_000_000; // biaya tetap per bulan (sewa + gaji)
const VC = 5_000; // biaya bahan per botol
const DAYS = 30, START_CASH = 50_000_000;
const EVENTS = [
  { name: 'Bulan biasa', mult: 1, note: 'Tidak ada kejadian khusus.' },
  { name: 'Musim kemarau', mult: 1.25, note: 'Cuaca panas, orang lebih sering membeli minuman dingin.' },
  { name: 'Musim hujan', mult: 0.8, note: 'Cuaca dingin menurunkan minat membeli minuman.' },
  { name: 'Festival kota', mult: 1.4, note: 'Ada festival, pengunjung ramai!' },
  { name: 'Pesaing baru', mult: 0.85, note: 'Kedai baru di dekatmu menarik sebagian pelanggan.' },
  { name: 'Viral di medsos', mult: 1.3, note: 'Produkmu viral, banyak orang penasaran.' },
];

/** Permintaan harian: turun saat harga naik (elastisitas 1,6), naik dengan promosi (efek jenuh). */
export const demand = (price: number, promo: number, mult = 1) => 300 * (8000 / price) ** 1.6 * (1 + 0.6 * (1 - Math.exp(-promo / 4_000_000))) * mult;
export const monthResult = (price: number, prod: number, promo: number, mult = 1) => {
  const dem = demand(price, promo, mult);
  const sold = Math.min(prod, dem) * DAYS;
  const TR = price * sold;
  const TC = FC + VC * prod * DAYS + promo;
  return { dem, sold, TR, TC, profit: TR - TC, waste: Math.max(0, prod - dem) * DAYS, lost: Math.max(0, dem - prod) * DAYS };
};
const rp = (v: number) => `${v < 0 ? '−' : ''}Rp${fmtID(Math.abs(Math.round(v)))}`;
const jt = (v: number) => `${v < 0 ? '−' : ''}${fmtID(Math.abs(v) / 1e6, 1)} jt`;

interface Month { n: number; price: number; prod: number; promo: number; event: string; note: string; sold: number; TR: number; TC: number; profit: number; cash: number; waste: number; lost: number }

export default function SimulatorBisnis() {
  const [price, setPrice] = useState(10000);
  const [prod, setProd] = useState(300);
  const [promo, setPromo] = useState(2_000_000);
  const [hist, setHist] = useState<Month[]>([]);
  const cash = hist.length ? hist[hist.length - 1].cash : START_CASH;
  const bankrupt = cash < 0;
  let streak = 0;
  for (let i = hist.length - 1; i >= 0 && hist[i].profit > 0; i--) streak++;
  const won = streak >= 3;

  const plan = monthResult(price, prod, promo);
  const bep = price > VC ? (FC + promo) / (price - VC) : Infinity;
  const curve = useMemo(() => Array.from({ length: 29 }, (_, i) => { const p = 6000 + i * 500; const d = demand(p, promo); return { x: p / 1000, y: monthResult(p, Math.round(d), promo).profit / 1e6 }; }), [promo]);
  const best = curve.reduce((a, b) => (b.y > a.y ? b : a));

  const run = () => {
    if (bankrupt) return;
    const ev = hist.length === 0 ? EVENTS[0] : EVENTS[Math.floor(Math.random() * EVENTS.length)];
    const noise = 0.92 + Math.random() * 0.16;
    const r = monthResult(price, prod, promo, ev.mult * noise);
    setHist((h) => [...h, { n: h.length + 1, price, prod, promo, event: ev.name, note: ev.note, sold: r.sold, TR: r.TR, TC: r.TC, profit: r.profit, cash: cash + r.profit, waste: r.waste, lost: r.lost }]);
  };
  const last = hist[hist.length - 1];

  const insight = bankrupt ? 'Kas habis, perusahaan bangkrut. Coba reset dan cari harga yang membuat laba positif sebelum menambah produksi.'
    : won ? `Selamat! Kamu mencetak laba ${streak} bulan berturut-turut. Kuncinya: harga di atas biaya, produksi sesuai permintaan, dan promosi secukupnya.`
      : last && last.waste > last.sold * 0.15 ? `Bulan lalu ${fmtID(last.waste)} botol tidak terjual dan terbuang. Produksi terlalu banyak dibanding permintaan, jadi biaya bahan sia-sia.`
        : last && last.lost > last.sold * 0.15 ? `Bulan lalu ada sekitar ${fmtID(last.lost)} pembeli yang tidak kebagian. Produksi terlalu sedikit, sebagian pendapatan hilang.`
          : price <= VC ? 'Harga jual di bawah biaya bahan per botol. Makin banyak terjual, makin besar ruginya!'
            : `Dengan harga ${rp(price)}, kamu perlu menjual minimal ${fmtID(Math.ceil(bep))} botol per bulan (titik impas, termasuk promosi). Perkiraan laba tertinggi ada di harga sekitar ${rp(best.x * 1000)}.`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5 lg:col-start-1 lg:row-start-1">
        <Panel title="Kedai Minuman Segar" icon={<Store size={16} />} actions={<span className="font-mono text-xs text-slate-500">bulan ke-{hist.length + 1}</span>}>
          <div className="grid gap-4 md:grid-cols-[1fr_1.2fr]">
            <div className="rounded-xl bg-paper p-4 dark:bg-ink-950">
              <p className="text-xs text-slate-500">Kas perusahaan</p>
              <p className={`font-mono text-3xl font-extrabold ${cash < START_CASH * 0.3 ? 'text-rose-600' : ''}`}>{jt(cash)}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface dark:bg-ink-800"><div className={`h-full ${cash >= START_CASH ? 'bg-brand-600' : 'bg-amber-500'}`} style={{ width: `${Math.max(0, Math.min(100, (cash / (START_CASH * 2)) * 100))}%` }} /></div>
              <p className="mt-4 text-xs text-slate-500">Target: laba 3 bulan berturut-turut</p>
              <div className="mt-2 flex gap-2">{[0, 1, 2].map((i) => <span key={i} className={`grid h-9 w-9 place-items-center rounded-full ${i < Math.min(3, streak) ? 'bg-brand-600 text-white' : 'bg-surface text-slate-400 dark:bg-ink-800'}`}><Trophy size={16} /></span>)}</div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-bold">Perkiraan bulan ini (tanpa kejadian khusus)</p>
              <Readout items={[['Permintaan/hari', `${fmtID(plan.dem)} botol`], ['Terjual/bulan', fmtID(plan.sold)], ['Pendapatan (TR)', jt(plan.TR)], ['Total biaya', jt(plan.TC)], ['Laba (π)', jt(plan.profit)], ['Titik impas', Number.isFinite(bep) ? `${fmtID(Math.ceil(bep))} btl` : '—']]} />
            </div>
          </div>
          {last && (
            <div className="mt-4 rounded-xl border border-surface-line p-4 dark:border-ink-600">
              <p className="flex items-center gap-2 text-sm font-bold"><CalendarDays size={16} className="text-brand-600" /> Laporan bulan ke-{last.n}: {last.event}</p>
              <p className="mt-1 text-xs text-slate-500">{last.note}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                <div><p className="text-[11px] text-slate-500">Terjual</p><p className="font-mono font-semibold">{fmtID(last.sold)}</p></div>
                <div><p className="text-[11px] text-slate-500">Pendapatan</p><p className="font-mono font-semibold">{jt(last.TR)}</p></div>
                <div><p className="text-[11px] text-slate-500">Biaya</p><p className="font-mono font-semibold">{jt(last.TC)}</p></div>
                <div><p className="text-[11px] text-slate-500">Laba</p><p className={`font-mono font-bold ${last.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{jt(last.profit)}</p></div>
              </div>
            </div>
          )}
        </Panel>
        <Insight>{insight}</Insight>
      </div>

      <aside className="space-y-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Keputusan Bulan Ini" icon={<SlidersHorizontal size={16} />}>
          <div className="space-y-5">
            <Slider label="Harga jual (P)" value={price} min={3000} max={20000} step={500} unit="Rp" onChange={setPrice} />
            <Slider label="Produksi per hari" value={prod} min={0} max={1200} step={10} unit="botol" onChange={setProd} />
            <Slider label="Promosi per bulan" value={promo / 1e6} min={0} max={10} step={0.5} decimals={1} unit="jt" onChange={(v) => setPromo(v * 1e6)} />
            <div className="rounded-xl bg-paper p-3 text-xs text-slate-500 dark:bg-ink-950">Biaya tetap {rp(FC)}/bulan · biaya bahan {rp(VC)}/botol. Minuman yang tidak terjual hari itu dibuang.</div>
            <button type="button" onClick={run} disabled={bankrupt} className="btn-primary w-full disabled:opacity-50"><CalendarDays size={16} /> Jalankan 1 bulan</button>
            <button type="button" onClick={() => setHist([])} className="btn-ghost w-full"><RotateCcw size={16} /> Mulai ulang usaha</button>
          </div>
        </Panel>
        {hist.length > 0 && (
          <Panel title="Riwayat" icon={<Gauge size={16} />}>
            <div className="max-h-64 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-surface dark:bg-ink-800"><tr className="text-left text-slate-500"><th className="pb-1 font-medium">Bln</th><th className="pb-1 font-medium">Harga</th><th className="pb-1 font-medium">Laba</th><th className="pb-1 font-medium">Kas</th></tr></thead>
                <tbody className="font-mono">
                  {[...hist].reverse().map((m) => (
                    <tr key={m.n} className="border-t border-surface-line dark:border-ink-600"><td className="py-1">{m.n}</td><td>{fmtID(m.price / 1000, 1)}k</td><td className={m.profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}>{jt(m.profit)}</td><td>{jt(m.cash)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}
      </aside>

      <Panel className="lg:col-start-1 lg:row-start-2" title="Grafik Keuangan" icon={<ChartIcon size={16} />}>
        <div className="grid gap-4 md:grid-cols-2">
          <LineChart xLabel="harga jual (ribu Rp)" yLabel="laba per bulan (juta Rp)" xMax={20}
            series={[{ name: 'Perkiraan laba (produksi = permintaan)', color: '#2E6F40', points: curve }, { name: 'Harga sekarang', color: '#e11d48', points: [{ x: price / 1000, y: Math.min(...curve.map((c) => c.y)) }, { x: price / 1000, y: Math.max(...curve.map((c) => c.y)) }] }]} />
          <LineChart xLabel="bulan" yLabel="juta Rp" xMax={Math.max(3, hist.length)}
            series={[{ name: 'Pendapatan', color: '#2563eb', points: [{ x: 0, y: 0 }, ...hist.map((m) => ({ x: m.n, y: m.TR / 1e6 }))] }, { name: 'Biaya', color: '#d97706', points: [{ x: 0, y: 0 }, ...hist.map((m) => ({ x: m.n, y: m.TC / 1e6 }))] }, { name: 'Laba', color: '#2E6F40', points: [{ x: 0, y: 0 }, ...hist.map((m) => ({ x: m.n, y: m.profit / 1e6 }))] }]} />
        </div>
        <p className="mt-2 text-xs text-slate-500">Grafik kiri: harga terlalu murah membuat margin tipis, terlalu mahal membuat pembeli kabur. Laba tertinggi ada di tengah.</p>
      </Panel>
    </div>
  );
}

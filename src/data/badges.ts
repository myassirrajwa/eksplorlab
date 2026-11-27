import { Award, BookOpenCheck, CalendarCheck, Compass, Crown, FlaskConical, Footprints, Hourglass, NotebookPen, Trophy, type LucideIcon } from 'lucide-react';
import { SIMULATIONS } from './simulations';
import { CONTENT } from './content';

export interface ProgressSnapshot {
  visits: Record<string, unknown>;
  steps: Record<string, number[]>;
  seconds: Record<string, number>;
  days: Record<string, number>;
  challenges: Record<string, { best: number; total: number }>;
  notes: Record<string, unknown>;
}
export interface Badge { id: string; name: string; desc: string; icon: LucideIcon; check: (p: ProgressSnapshot) => [number, number] }

const tried = (p: ProgressSnapshot) => SIMULATIONS.filter((s) => p.visits[s.slug]).length;
const perfect = (p: ProgressSnapshot) => Object.values(p.challenges).filter((c) => c.best === c.total).length;
const allSteps = (p: ProgressSnapshot) => SIMULATIONS.filter((s) => CONTENT[s.slug] && (p.steps[s.slug]?.length ?? 0) >= CONTENT[s.slug].steps.length).length;
const subjects = (p: ProgressSnapshot) => new Set(SIMULATIONS.filter((s) => p.visits[s.slug]).map((s) => s.subject)).size;
const minutes = (p: ProgressSnapshot) => Object.values(p.seconds).reduce((a, b) => a + b, 0) / 60;
const activeDays = (p: ProgressSnapshot) => Object.keys(p.days).length;

/** Setiap lencana mengembalikan [nilai sekarang, target]. */
export const BADGES: Badge[] = [
  { id: 'pertama', name: 'Langkah Pertama', desc: 'Buka simulasi pertamamu', icon: Footprints, check: (p) => [Math.min(1, tried(p)), 1] },
  { id: 'ilmuwan', name: 'Ilmuwan Muda', desc: 'Coba 5 simulasi berbeda', icon: FlaskConical, check: (p) => [Math.min(5, tried(p)), 5] },
  { id: 'lintas', name: 'Lintas Ilmu', desc: 'Jelajahi 5 bidang ilmu', icon: Compass, check: (p) => [Math.min(5, subjects(p)), 5] },
  { id: 'master', name: 'Master Lab', desc: `Coba semua ${SIMULATIONS.length} simulasi`, icon: Crown, check: (p) => [tried(p), SIMULATIONS.length] },
  { id: 'terpandu', name: 'Pengikut Petunjuk', desc: 'Selesaikan semua langkah di 1 simulasi', icon: BookOpenCheck, check: (p) => [Math.min(1, allSteps(p)), 1] },
  { id: 'tantangan', name: 'Pemecah Tantangan', desc: 'Skor sempurna di 1 tantangan', icon: Award, check: (p) => [Math.min(1, perfect(p)), 1] },
  { id: 'juara', name: 'Juara Tantangan', desc: 'Skor sempurna di 5 tantangan', icon: Trophy, check: (p) => [Math.min(5, perfect(p)), 5] },
  { id: 'penulis', name: 'Penulis Lab', desc: 'Tulis catatan di 3 simulasi', icon: NotebookPen, check: (p) => [Math.min(3, Object.keys(p.notes).length), 3] },
  { id: 'tekun', name: 'Tekun Belajar', desc: 'Belajar di 3 hari berbeda', icon: CalendarCheck, check: (p) => [Math.min(3, activeDays(p)), 3] },
  { id: 'fokus', name: 'Fokus 30 Menit', desc: 'Total waktu eksperimen 30 menit', icon: Hourglass, check: (p) => [Math.min(30, Math.floor(minutes(p))), 30] },
];

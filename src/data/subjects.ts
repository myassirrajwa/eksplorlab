import type { LucideIcon } from 'lucide-react';
import { Atom, Calculator, Cpu, Dna, FlaskConical, Globe2, HeartPulse, Orbit, TrendingUp, Wrench } from 'lucide-react';

export type SubjectId = 'kesehatan' | 'fisika' | 'kimia' | 'biologi' | 'matematika' | 'geografi' | 'teknologi' | 'ekonomi' | 'astronomi' | 'teknik';

export interface Subject {
  id: SubjectId;
  name: string;
  short: string;
  icon: LucideIcon;
  topics: string[];
  chip: string; // kelas warna chip
  accent: string; // gradien aksen kartu
}

export const SUBJECTS: Subject[] = [
  { id: 'kesehatan', name: 'Kesehatan & Ilmu Medis', short: 'Kesehatan', icon: HeartPulse, topics: ['Sistem organ manusia', 'Peredaran darah', 'Pernapasan', 'Pencernaan', 'Ekskresi', 'Rangka'], chip: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300', accent: 'from-rose-500 to-pink-400' },
  { id: 'fisika', name: 'Fisika', short: 'Fisika', icon: Atom, topics: ['Gravitasi & jatuh bebas', 'Gerak parabola', 'Rangkaian listrik', 'Hukum Newton', 'Bidang miring', 'Energi'], chip: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300', accent: 'from-blue-500 to-sky-400' },
  { id: 'kimia', name: 'Kimia', short: 'Kimia', icon: FlaskConical, topics: ['Molekul & ikatan', 'Persamaan reaksi', 'Skala pH', 'Indikator', 'Netralisasi', 'Kekekalan massa'], chip: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300', accent: 'from-violet-500 to-fuchsia-400' },
  { id: 'biologi', name: 'Biologi', short: 'Biologi', icon: Dna, topics: ['Ekosistem', 'Predator & mangsa', 'Daya dukung', 'Populasi', 'Rantai makanan'], chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300', accent: 'from-emerald-500 to-teal-400' },
  { id: 'matematika', name: 'Matematika', short: 'Matematika', icon: Calculator, topics: ['Grafik fungsi', 'Peluang', 'Trigonometri', 'Fungsi kuadrat', 'Frekuensi relatif'], chip: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', accent: 'from-amber-500 to-orange-400' },
  { id: 'geografi', name: 'Geografi & Ilmu Bumi', short: 'Geografi', icon: Globe2, topics: ['Siklus air', 'Hujan orografis', 'Hidrosfer', 'Cuaca & angin'], chip: 'bg-lime-100 text-lime-700 dark:bg-lime-500/15 dark:text-lime-300', accent: 'from-lime-500 to-emerald-400' },
  { id: 'teknologi', name: 'Teknologi & Ilmu Komputer', short: 'Teknologi', icon: Cpu, topics: ['Gerbang logika', 'Tabel kebenaran', 'Logika biner', 'Rangkaian digital'], chip: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300', accent: 'from-cyan-500 to-sky-400' },
  { id: 'ekonomi', name: 'Ekonomi & Bisnis', short: 'Ekonomi', icon: TrendingUp, topics: ['Simulasi bisnis', 'Biaya & laba', 'Titik impas', 'Permintaan & harga'], chip: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300', accent: 'from-sky-500 to-indigo-400' },
  { id: 'astronomi', name: 'Astronomi & Antariksa', short: 'Astronomi', icon: Orbit, topics: ['Tata surya', 'Orbit planet', 'Hukum Kepler', 'Periode revolusi'], chip: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300', accent: 'from-indigo-500 to-violet-400' },
  { id: 'teknik', name: 'Teknik', short: 'Teknik', icon: Wrench, topics: ['Roda gigi mekanik', 'Rasio putaran', 'Torsi', 'Transmisi'], chip: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300', accent: 'from-orange-500 to-amber-400' },
];

export const subjectById = (id: SubjectId) => SUBJECTS.find((s) => s.id === id)!;

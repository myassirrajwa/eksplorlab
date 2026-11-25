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
  { id: 'kesehatan', name: 'Kesehatan & Ilmu Medis', short: 'Kesehatan', icon: HeartPulse, topics: ['Anatomi tubuh', 'Sistem peredaran darah', 'Sistem pernapasan', 'Sistem pencernaan', 'Sistem rangka', 'Simulasi P3K'], chip: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300', accent: 'from-rose-500 to-pink-400' },
  { id: 'fisika', name: 'Fisika', short: 'Fisika', icon: Atom, topics: ['Gravitasi', 'Hukum Newton', 'Gerak & kecepatan', 'Rangkaian listrik', 'Gelombang & optik', 'Perubahan energi'], chip: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300', accent: 'from-blue-500 to-sky-400' },
  { id: 'kimia', name: 'Kimia', short: 'Kimia', icon: FlaskConical, topics: ['Tabel periodik', 'Struktur atom', 'Ikatan molekul', 'Reaksi kimia', 'Skala pH', 'Wujud zat'], chip: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300', accent: 'from-violet-500 to-fuchsia-400' },
  { id: 'biologi', name: 'Biologi', short: 'Biologi', icon: Dna, topics: ['Struktur sel', 'DNA', 'Fotosintesis', 'Ekosistem', 'Rantai makanan', 'Genetika'], chip: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300', accent: 'from-emerald-500 to-teal-400' },
  { id: 'matematika', name: 'Matematika', short: 'Matematika', icon: Calculator, topics: ['Grafik fungsi', 'Geometri 3D', 'Peluang', 'Statistika', 'Trigonometri', 'Aljabar'], chip: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', accent: 'from-amber-500 to-orange-400' },
  { id: 'geografi', name: 'Geografi & Ilmu Bumi', short: 'Geografi', icon: Globe2, topics: ['Struktur bumi', 'Gunung berapi', 'Siklus air', 'Gempa bumi', 'Perubahan iklim', 'Tata surya'], chip: 'bg-lime-100 text-lime-700 dark:bg-lime-500/15 dark:text-lime-300', accent: 'from-lime-500 to-emerald-400' },
  { id: 'teknologi', name: 'Teknologi & Ilmu Komputer', short: 'Teknologi', icon: Cpu, topics: ['Visualisasi algoritma', 'Jaringan komputer', 'Logika pemrograman', 'Gerbang logika', 'Basis data', 'Dasar AI'], chip: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300', accent: 'from-cyan-500 to-sky-400' },
  { id: 'ekonomi', name: 'Ekonomi & Bisnis', short: 'Ekonomi', icon: TrendingUp, topics: ['Simulasi bisnis', 'Perencanaan keuangan', 'Permintaan & penawaran', 'Simulasi pasar', 'Manajemen perusahaan', 'Strategi pemasaran'], chip: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300', accent: 'from-sky-500 to-indigo-400' },
  { id: 'astronomi', name: 'Astronomi & Antariksa', short: 'Astronomi', icon: Orbit, topics: ['Tata surya 3D', 'Orbit planet', 'Fase bulan', 'Gerhana', 'Eksplorasi planet', 'Gravitasi luar angkasa'], chip: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300', accent: 'from-indigo-500 to-violet-400' },
  { id: 'teknik', name: 'Teknik', short: 'Teknik', icon: Wrench, topics: ['Roda gigi mekanik', 'Robotika dasar', 'Sistem hidrolik', 'Teknik struktur', 'Energi terbarukan', 'Rangkaian elektronik'], chip: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300', accent: 'from-orange-500 to-amber-400' },
];

export const subjectById = (id: SubjectId) => SUBJECTS.find((s) => s.id === id)!;

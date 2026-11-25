// Metadata katalog simulasi. Logika & konten lengkap dibangun di fase berikutnya.
import type { SubjectId } from './subjects';

export type Level = 'Dasar' | 'Menengah' | 'Lanjut';

export interface SimulationMeta {
  slug: string;
  title: string;
  subject: SubjectId;
  level: Level;
  minutes: number; // estimasi durasi belajar
  summary: string;
  concepts: string[];
  featured?: boolean;
}

export const SIMULATIONS: SimulationMeta[] = [
  // Simulasi unggulan
  { slug: 'penjelajah-anatomi', title: 'Penjelajah Anatomi Tubuh', subject: 'kesehatan', level: 'Dasar', minutes: 15, featured: true, summary: 'Putar model tubuh manusia 3D, pilih organ, dan pelajari fungsinya.', concepts: ['Organ', 'Sistem tubuh', 'Fisiologi'] },
  { slug: 'taman-gravitasi', title: 'Taman Gravitasi', subject: 'fisika', level: 'Dasar', minutes: 10, featured: true, summary: 'Ubah besar gravitasi dan amati bagaimana benda jatuh, memantul, dan meluncur.', concepts: ['Gravitasi', 'Percepatan', 'Hukum Newton'] },
  { slug: 'lab-kimia', title: 'Lab Kimia Virtual', subject: 'kimia', level: 'Menengah', minutes: 15, featured: true, summary: 'Susun atom menjadi molekul dan lihat reaksi kimia terjadi secara visual.', concepts: ['Atom', 'Ikatan kimia', 'Reaksi'] },
  { slug: 'tata-surya', title: 'Penjelajah Tata Surya', subject: 'astronomi', level: 'Dasar', minutes: 12, featured: true, summary: 'Jelajahi planet dalam 3D dan atur kecepatan orbitnya mengelilingi Matahari.', concepts: ['Orbit', 'Planet', 'Revolusi'] },
  { slug: 'simulator-ekosistem', title: 'Simulator Ekosistem', subject: 'biologi', level: 'Menengah', minutes: 12, featured: true, summary: 'Atur jumlah predator, mangsa, dan makanan, lalu amati keseimbangan populasi.', concepts: ['Rantai makanan', 'Populasi', 'Keseimbangan'] },
  { slug: 'simulator-bisnis', title: 'Simulator Bisnis', subject: 'ekonomi', level: 'Menengah', minutes: 15, featured: true, summary: 'Kelola perusahaan virtual, atur harga dan biaya, lalu lihat dampaknya pada laba.', concepts: ['Laba rugi', 'Harga', 'Keputusan bisnis'] },
  // Simulasi pendukung
  { slug: 'gerak-parabola', title: 'Gerak Parabola', subject: 'fisika', level: 'Dasar', minutes: 8, summary: 'Atur sudut dan kecepatan awal, amati lintasan proyektil terbentuk real-time.', concepts: ['Kinematika', 'Vektor'] },
  { slug: 'rangkaian-listrik', title: 'Rangkaian Listrik', subject: 'fisika', level: 'Menengah', minutes: 10, summary: 'Susun rangkaian seri dan paralel, atur tegangan dan hambatan, lihat lampu menyala.', concepts: ['Hukum Ohm', 'Arus', 'Daya'] },
  { slug: 'skala-ph', title: 'Skala pH', subject: 'kimia', level: 'Dasar', minutes: 8, summary: 'Campurkan larutan asam dan basa, amati perubahan pH dan warna indikator.', concepts: ['Asam basa', 'Indikator'] },
  { slug: 'grafik-fungsi', title: 'Grafik Fungsi', subject: 'matematika', level: 'Dasar', minutes: 8, summary: 'Geser koefisien fungsi, grafiknya berubah seketika lengkap dengan titik penting.', concepts: ['Fungsi', 'Titik puncak'] },
  { slug: 'peluang', title: 'Simulasi Peluang', subject: 'matematika', level: 'Dasar', minutes: 8, summary: 'Lempar koin dan dadu ribuan kali, bandingkan hasil dengan peluang teoretis.', concepts: ['Peluang', 'Frekuensi relatif'] },
  { slug: 'siklus-air', title: 'Siklus Air', subject: 'geografi', level: 'Dasar', minutes: 8, summary: 'Atur suhu dan angin, amati penguapan, kondensasi, hingga hujan.', concepts: ['Evaporasi', 'Presipitasi'] },
  { slug: 'gerbang-logika', title: 'Gerbang Logika', subject: 'teknologi', level: 'Dasar', minutes: 10, summary: 'Rangkai gerbang AND, OR, NOT dan lihat tabel kebenarannya terbentuk.', concepts: ['Logika boolean', 'Tabel kebenaran'] },
  { slug: 'roda-gigi', title: 'Roda Gigi Mekanik', subject: 'teknik', level: 'Menengah', minutes: 10, summary: 'Hubungkan roda gigi dengan ukuran berbeda dan hitung rasio putarannya.', concepts: ['Rasio gigi', 'Torsi'] },
];

export const FEATURED = SIMULATIONS.filter((s) => s.featured);

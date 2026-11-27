// Pemetaan simulasi ke Capaian Pembelajaran (CP) Kurikulum Merdeka jenjang SMA/MA.
// Fase E = umumnya kelas X, Fase F = umumnya kelas XI–XII.
// Ini ringkasan keterkaitan topik, bukan kutipan resmi. Guru tetap menyesuaikan dengan ATP sekolah.
export type Fase = 'E' | 'F';
export interface CurriculumLink { fase: Fase[]; mapel: string; elemen: string; topik: string }

export const FASE_LABEL: Record<Fase, string> = { E: 'Fase E · kelas X', F: 'Fase F · kelas XI–XII' };

export const CURRICULUM: Record<string, CurriculumLink[]> = {
  'penjelajah-anatomi': [{ fase: ['F'], mapel: 'Biologi', elemen: 'Pemahaman Biologi', topik: 'Struktur dan fungsi sistem organ manusia: peredaran darah, pernapasan, pencernaan, ekskresi, saraf, dan rangka.' }],
  'taman-gravitasi': [{ fase: ['F'], mapel: 'Fisika', elemen: 'Pemahaman Fisika', topik: 'Kinematika dan dinamika gerak: gerak jatuh bebas, hukum Newton, gaya gesek pada bidang miring, serta perubahan energi.' }],
  'gerak-parabola': [{ fase: ['F'], mapel: 'Fisika', elemen: 'Pemahaman Fisika', topik: 'Vektor dan kinematika: analisis posisi, kecepatan, dan percepatan pada gerak parabola.' }],
  'rangkaian-listrik': [{ fase: ['F'], mapel: 'Fisika', elemen: 'Pemahaman Fisika', topik: 'Kelistrikan: hukum Ohm, rangkaian seri dan paralel, serta daya listrik pada rangkaian arus searah.' }],
  'roda-gigi': [{ fase: ['F'], mapel: 'Fisika', elemen: 'Pemahaman Fisika', topik: 'Kinematika gerak melingkar: kecepatan sudut dan hubungan roda-roda yang bersinggungan.' }],
  'tata-surya': [
    { fase: ['F'], mapel: 'Fisika', elemen: 'Pemahaman Fisika', topik: 'Dinamika: gravitasi dan Hukum Kepler pada gerak planet.' },
    { fase: ['E'], mapel: 'Geografi', elemen: 'Pemahaman konsep', topik: 'Jagat raya dan tata surya sebagai ruang kehidupan.' },
  ],
  'lab-kimia': [
    { fase: ['E'], mapel: 'Kimia', elemen: 'Pemahaman Kimia', topik: 'Struktur atom, hukum dasar kimia (kekekalan massa), dan penyetaraan persamaan reaksi.' },
    { fase: ['F'], mapel: 'Kimia', elemen: 'Pemahaman Kimia', topik: 'Ikatan kimia dan bentuk molekul sederhana.' },
  ],
  'skala-ph': [{ fase: ['F'], mapel: 'Kimia', elemen: 'Pemahaman Kimia', topik: 'Larutan asam-basa: konsep pH, indikator, dan reaksi netralisasi (titrasi).' }],
  'simulator-ekosistem': [{ fase: ['E'], mapel: 'Biologi', elemen: 'Pemahaman Biologi', topik: 'Komponen ekosistem, interaksi antarkomponen, dan perubahan lingkungan.' }],
  'grafik-fungsi': [{ fase: ['E', 'F'], mapel: 'Matematika', elemen: 'Aljabar dan Fungsi', topik: 'Memodelkan situasi dengan fungsi linear, kuadrat, dan trigonometri, termasuk membaca grafik dan titik pentingnya.' }],
  'peluang': [{ fase: ['E'], mapel: 'Matematika', elemen: 'Analisis Data dan Peluang', topik: 'Peluang kejadian, frekuensi relatif, dan frekuensi harapan.' }],
  'siklus-air': [{ fase: ['E'], mapel: 'Geografi', elemen: 'Pemahaman konsep', topik: 'Dinamika hidrosfer: siklus hidrologi dan pengaruh relief terhadap curah hujan.' }],
  'gerbang-logika': [{ fase: ['E', 'F'], mapel: 'Informatika', elemen: 'Sistem Komputer', topik: 'Representasi biner dan logika dasar (gerbang AND, OR, NOT, NAND) penyusun prosesor.' }],
  'simulator-bisnis': [
    { fase: ['E'], mapel: 'Ekonomi', elemen: 'Pemahaman konsep', topik: 'Permintaan, harga, biaya produksi, pendapatan, dan laba.' },
    { fase: ['E', 'F'], mapel: 'Prakarya dan Kewirausahaan', elemen: 'Kewirausahaan', topik: 'Perhitungan titik impas dan pengambilan keputusan usaha.' },
  ],
};

export const fasesOf = (slug: string): Fase[] => [...new Set((CURRICULUM[slug] ?? []).flatMap((c) => c.fase))].sort() as Fase[];

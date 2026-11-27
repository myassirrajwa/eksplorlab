// Materi pendamping tiap simulasi: konsep, rumus, langkah terpandu, dan contoh nyata.
export interface Formula { name: string; expr: string; note: string }
export interface SimContent {
  intro: string;
  concepts: string[];
  formulas: Formula[];
  steps: string[];
  realWorld: string;
}

export const CONTENT: Record<string, SimContent> = {
  'penjelajah-anatomi': {
    intro: 'Tubuh manusia tersusun atas sistem organ yang bekerja sama menjaga kita tetap hidup. Di sini kamu bisa mengenali letak dan fungsi organ utama, serta mengamati jantung dan paru-paru bekerja.',
    concepts: [
      'Organ adalah kumpulan jaringan yang menjalankan fungsi tertentu, misalnya jantung memompa darah dan paru-paru menukar gas.',
      'Beberapa organ membentuk sistem organ, seperti sistem peredaran darah, pernapasan, pencernaan, dan rangka.',
      'Konten ini bersifat edukatif tentang anatomi dan fisiologi, bukan alat diagnosis atau pengobatan medis.',
    ],
    formulas: [{ name: 'Curah jantung', expr: 'CO = HR × SV', note: 'CO: curah jantung (mL/menit), HR: denyut per menit, SV: volume darah per denyut (mL).' }],
    steps: ['Klik jantung dan baca fungsinya.', 'Tampilkan hanya sistem pernapasan, lalu sistem pencernaan.', 'Pilih aktivitas Lari dan bandingkan curah jantungnya dengan Tidur.', 'Coba Mode Tebak Organ dan kumpulkan skor 5/5.'],
    realWorld: 'Dokter dan tenaga kesehatan mempelajari anatomi tiga dimensi untuk memahami posisi organ sebelum pemeriksaan.',
  },
  'taman-gravitasi': {
    intro: 'Gravitasi menarik semua benda ke bawah dengan percepatan yang sama, berapa pun massanya, jika hambatan udara diabaikan. Di taman ini kamu bisa menjatuhkan bola di empat dunia berbeda dan meluncurkan balok di bidang miring.',
    concepts: [
      'Percepatan gravitasi di Bumi sekitar 9,8 m/s². Di Bulan hanya sekitar 1,6 m/s², sedangkan di Jupiter sekitar 24,8 m/s².',
      'Benda yang dijatuhkan bebas bergerak makin cepat secara teratur karena kecepatannya bertambah sebesar g setiap detik.',
      'Tanpa hambatan udara, massa tidak memengaruhi waktu jatuh. Dengan hambatan udara, benda ringan lebih terpengaruh sehingga jatuh lebih lambat.',
      'Pada pantulan, sebagian energi hilang sehingga pantulan berikutnya lebih rendah. Besarnya ditentukan koefisien restitusi (e).',
      'Di bidang miring, hanya komponen berat yang sejajar lereng (mg sin θ) yang mendorong balok, sementara gaya gesek menahannya.',
    ],
    formulas: [
      { name: 'Kecepatan jatuh bebas', expr: 'v = g · t', note: 'v: kecepatan (m/s), g: percepatan gravitasi (m/s²), t: waktu (s).' },
      { name: 'Jarak jatuh', expr: 'h = ½ · g · t²', note: 'h: ketinggian yang ditempuh (m).' },
      { name: 'Tinggi pantulan', expr: "h' = e² · h", note: "e: koefisien restitusi (0–1), h': tinggi pantulan berikutnya (m)." },
      { name: 'Percepatan di bidang miring', expr: 'a = g (sin θ − μ cos θ)', note: 'θ: sudut kemiringan, μ: koefisien gesek. Balok bergerak jika tan θ > μ.' },
      { name: 'Hukum II Newton', expr: 'ΣF = m · a', note: 'ΣF: gaya total (N), m: massa (kg), a: percepatan (m/s²).' },
    ],
    steps: [
      'Jatuhkan bola A di Bumi dan bola B di Bulan, lalu bandingkan waktunya.',
      'Pilih planet yang sama untuk kedua bola dan beri massa berbeda. Apakah waktu jatuhnya berubah?',
      'Nyalakan hambatan udara dengan massa 0,1 kg vs 10 kg. Apa yang berbeda sekarang?',
      'Atur koefisien pantul dan bandingkan tinggi pantulan pertama dengan nilai teori.',
      'Pindah ke Bidang Miring, lalu naikkan sudut sedikit demi sedikit sampai balok mulai meluncur.',
    ],
    realWorld: 'Astronaut di Bulan bisa melompat jauh lebih tinggi karena gravitasinya hanya sekitar seperenam gravitasi Bumi. Insinyur jalan juga menghitung gaya di lereng agar kendaraan tidak tergelincir di tanjakan.',
  },
  'lab-kimia': {
    intro: 'Semua zat tersusun atas atom. Saat atom-atom berikatan, terbentuklah molekul dengan sifat yang sama sekali baru.',
    concepts: [
      'Atom terdiri dari proton dan neutron di inti, serta elektron yang mengelilinginya.',
      'Ikatan kovalen terbentuk saat atom berbagi pasangan elektron, contohnya pada molekul air (H₂O).',
      'Dalam reaksi kimia, atom tidak hilang. Atom hanya tersusun ulang menjadi zat baru (hukum kekekalan massa).',
    ],
    formulas: [
      { name: 'Pembentukan air', expr: '2H₂ + O₂ → 2H₂O', note: 'Dua molekul hidrogen bereaksi dengan satu molekul oksigen.' },
      { name: 'Massa molekul relatif', expr: 'Mr = Σ (jumlah atom × Ar)', note: 'Ar: massa atom relatif tiap unsur.' },
    ],
    steps: ['Pilih atom hidrogen dan oksigen.', 'Gabungkan menjadi molekul air.', 'Coba bentuk molekul CO₂ dan CH₄.', 'Buka Setarakan Reaksi, lalu samakan jumlah atom kiri dan kanan.'],
    realWorld: 'Pembakaran gas di kompor adalah reaksi kimia yang mengubah metana dan oksigen menjadi karbon dioksida dan air.',
  },
  'tata-surya': {
    intro: 'Delapan planet mengorbit Matahari dengan jarak dan kecepatan berbeda. Semakin jauh dari Matahari, semakin lama satu tahun di planet itu.',
    concepts: [
      'Orbit planet berbentuk elips hampir bulat dengan Matahari di salah satu titik fokusnya.',
      'Periode revolusi adalah waktu satu kali mengelilingi Matahari. Bumi memerlukan sekitar 365 hari.',
      'Hukum III Kepler menghubungkan periode orbit dengan jarak rata-rata planet ke Matahari.',
    ],
    formulas: [{ name: 'Hukum III Kepler', expr: 'T² ∝ a³', note: 'T: periode orbit, a: jarak rata-rata ke Matahari.' }],
    steps: ['Percepat waktu orbit.', 'Pilih Bumi dan Mars, lalu bandingkan periodenya.', 'Perhatikan planet yang paling cepat mengorbit.', 'Klik sebuah planet untuk melihat datanya.'],
    realWorld: 'Peluncuran wahana ke Mars dijadwalkan saat posisi Bumi dan Mars paling menguntungkan, kira-kira setiap 26 bulan.',
  },
  'simulator-ekosistem': {
    intro: 'Dalam ekosistem, populasi predator dan mangsa saling memengaruhi sehingga jumlahnya naik turun secara bergantian.',
    concepts: [
      'Saat mangsa melimpah, predator mendapat banyak makanan sehingga populasinya meningkat.',
      'Predator yang banyak membuat mangsa berkurang, lalu predator kekurangan makanan dan ikut menurun.',
      'Model Lotka–Volterra menggambarkan siklus ini secara matematis.',
    ],
    formulas: [
      { name: 'Perubahan mangsa', expr: 'dM/dt = αM − βMP', note: 'M: mangsa, P: predator, α: laju kelahiran mangsa, β: laju pemangsaan.' },
      { name: 'Perubahan predator', expr: 'dP/dt = δMP − γP', note: 'δ: efisiensi predator, γ: laju kematian predator.' },
    ],
    steps: ['Jalankan simulasi dengan nilai awal.', 'Tambah jumlah predator, lalu amati populasi mangsa.', 'Kurangi makanan mangsa.', 'Cari kondisi agar kedua populasi tetap stabil.'],
    realWorld: 'Data perdagangan bulu di Kanada menunjukkan siklus naik-turun populasi lynx dan kelinci salju sekitar setiap 10 tahun.',
  },
  'simulator-bisnis': {
    intro: 'Kelola perusahaan minuman virtual. Setiap keputusan harga, produksi, dan promosi memengaruhi penjualan dan laba.',
    concepts: [
      'Pendapatan adalah harga jual dikalikan jumlah barang yang terjual.',
      'Laba adalah pendapatan dikurangi seluruh biaya, yaitu biaya tetap dan biaya variabel.',
      'Harga yang terlalu tinggi menurunkan permintaan, sedangkan harga terlalu rendah bisa membuat rugi.',
    ],
    formulas: [
      { name: 'Pendapatan', expr: 'TR = P × Q', note: 'P: harga per unit, Q: jumlah terjual.' },
      { name: 'Laba', expr: 'π = TR − (FC + VC × Q)', note: 'FC: biaya tetap, VC: biaya variabel per unit.' },
      { name: 'Titik impas', expr: 'Q* = FC ÷ (P − VC)', note: 'Jumlah penjualan minimum agar tidak rugi.' },
    ],
    steps: ['Tentukan harga jual awal.', 'Atur jumlah produksi harian.', 'Tambahkan anggaran promosi.', 'Capai laba positif selama 3 bulan berturut-turut.'],
    realWorld: 'Pemilik usaha kecil menghitung titik impas sebelum membuka toko untuk mengetahui target penjualan minimum.',
  },
  'gerak-parabola': {
    intro: 'Gerak parabola adalah gabungan gerak lurus beraturan di arah horizontal dan gerak jatuh bebas di arah vertikal.',
    concepts: [
      'Kecepatan horizontal tetap karena tidak ada gaya di arah mendatar (hambatan udara diabaikan).',
      'Kecepatan vertikal berkurang saat naik dan bertambah saat turun akibat gravitasi.',
      'Jarak terjauh dicapai pada sudut 45°. Pasangan sudut yang jumlahnya 90°, misalnya 30° dan 60°, menghasilkan jarak yang sama.',
    ],
    formulas: [
      { name: 'Posisi horizontal', expr: 'x = v₀ · cos θ · t', note: 'v₀: kecepatan awal (m/s), θ: sudut elevasi.' },
      { name: 'Posisi vertikal', expr: 'y = v₀ · sin θ · t − ½ · g · t²', note: 'g: percepatan gravitasi (m/s²).' },
      { name: 'Tinggi maksimum', expr: 'h = (v₀ · sin θ)² ÷ (2g)', note: 'Dicapai saat kecepatan vertikal = 0.' },
      { name: 'Jarak terjauh', expr: 'R = v₀² · sin 2θ ÷ g', note: 'Berlaku jika titik awal dan akhir sama tinggi.' },
    ],
    steps: ['Tembakkan proyektil dengan sudut 30°.', 'Ubah sudut ke 60°, lalu bandingkan jaraknya.', 'Cari sudut yang menghasilkan jarak terjauh.', 'Pindah ke gravitasi Bulan dan amati perubahannya.'],
    realWorld: 'Pemain basket secara alami menggunakan prinsip gerak parabola untuk memperkirakan sudut tembakan ke ring.',
  },
  'rangkaian-listrik': {
    intro: 'Arus listrik mengalir saat ada beda potensial dalam rangkaian tertutup. Besarnya dipengaruhi tegangan dan hambatan.',
    concepts: [
      'Hukum Ohm: arus berbanding lurus dengan tegangan dan berbanding terbalik dengan hambatan.',
      'Pada rangkaian seri, hambatan dijumlahkan dan arus di setiap komponen sama.',
      'Pada rangkaian paralel, tegangan di setiap cabang sama dan hambatan totalnya lebih kecil.',
    ],
    formulas: [
      { name: 'Hukum Ohm', expr: 'V = I × R', note: 'V: tegangan (volt), I: arus (ampere), R: hambatan (ohm).' },
      { name: 'Seri', expr: 'Rₜ = R₁ + R₂ + …', note: 'Hambatan total rangkaian seri.' },
      { name: 'Paralel', expr: '1/Rₜ = 1/R₁ + 1/R₂ + …', note: 'Hambatan total rangkaian paralel.' },
      { name: 'Daya', expr: 'P = V × I', note: 'P: daya (watt). Semakin besar daya, semakin terang lampu.' },
    ],
    steps: ['Naikkan tegangan baterai dan lihat lampu.', 'Tambah hambatan dan amati arusnya.', 'Ganti susunan ke paralel.', 'Bandingkan terang lampu seri dan paralel.'],
    realWorld: 'Instalasi listrik rumah memakai rangkaian paralel agar satu lampu mati tidak membuat lampu lain ikut padam.',
  },
  'skala-ph': {
    intro: 'pH menunjukkan tingkat keasaman larutan dari 0 sampai 14. Nilai 7 netral, di bawah 7 asam, di atas 7 basa.',
    concepts: [
      'Larutan asam memiliki banyak ion H⁺, sedangkan larutan basa memiliki banyak ion OH⁻.',
      'Skala pH bersifat logaritmik. Turun 1 angka berarti 10 kali lebih asam.',
      'Indikator alami seperti ekstrak kubis ungu berubah warna sesuai pH.',
    ],
    formulas: [{ name: 'Definisi pH', expr: 'pH = −log [H⁺]', note: '[H⁺]: konsentrasi ion hidrogen (mol/L).' }],
    steps: ['Teteskan cuka dan amati pH.', 'Tambahkan larutan sabun.', 'Netralkan larutan hingga pH 7.', 'Amati perubahan warna indikator.'],
    realWorld: 'Petani mengukur pH tanah untuk menentukan jenis tanaman yang cocok dan kebutuhan kapur.',
  },
  'grafik-fungsi': {
    intro: 'Fungsi menghubungkan setiap nilai x dengan satu nilai y. Grafik membantu kita melihat perilaku fungsi secara langsung.',
    concepts: [
      'Pada fungsi linear y = mx + c, m menentukan kemiringan dan c titik potong sumbu y.',
      'Pada fungsi kuadrat y = ax² + bx + c, tanda a menentukan parabola terbuka ke atas atau ke bawah.',
      'Fungsi trigonometri seperti y = A sin(Bx) berulang secara periodik dengan amplitudo A.',
    ],
    formulas: [
      { name: 'Titik puncak', expr: 'xₚ = −b ÷ 2a', note: 'Absis titik puncak fungsi kuadrat.' },
      { name: 'Diskriminan', expr: 'D = b² − 4ac', note: 'D > 0: dua akar, D = 0: satu akar, D < 0: tidak memotong sumbu x.' },
      { name: 'Periode sinus', expr: 'T = 2π ÷ B', note: 'Panjang satu gelombang penuh.' },
    ],
    steps: ['Ubah nilai m dan lihat kemiringan garis.', 'Ganti ke fungsi kuadrat dan buat a negatif.', 'Cari nilai agar grafik menyentuh sumbu x di satu titik.', 'Ubah amplitudo fungsi sinus.'],
    realWorld: 'Lintasan air mancur dan jembatan lengkung dirancang menggunakan fungsi kuadrat.',
  },
  'peluang': {
    intro: 'Peluang mengukur seberapa mungkin suatu kejadian terjadi. Semakin banyak percobaan, hasilnya semakin mendekati peluang teoretis.',
    concepts: [
      'Peluang teoretis dihitung dari banyak kejadian dibagi banyak kemungkinan.',
      'Frekuensi relatif adalah hasil percobaan sebenarnya yang bisa berbeda di awal.',
      'Hukum bilangan besar: makin banyak percobaan, frekuensi relatif makin dekat ke peluang teoretis.',
    ],
    formulas: [
      { name: 'Peluang', expr: 'P(A) = n(A) ÷ n(S)', note: 'n(A): banyak kejadian A, n(S): banyak ruang sampel.' },
      { name: 'Frekuensi harapan', expr: 'Fh = P(A) × n', note: 'n: banyak percobaan.' },
    ],
    steps: ['Lempar koin 10 kali.', 'Lempar 1.000 kali dan bandingkan hasilnya.', 'Ganti ke dadu dan amati sebarannya.', 'Hitung frekuensi harapan angka 6.'],
    realWorld: 'Prakiraan cuaca menggunakan peluang, misalnya "peluang hujan 70%".',
  },
  'siklus-air': {
    intro: 'Air di Bumi terus berputar melalui penguapan, pengembunan, hujan, dan aliran kembali ke laut.',
    concepts: [
      'Evaporasi: panas matahari mengubah air laut menjadi uap air.',
      'Kondensasi: uap air mendingin di ketinggian dan membentuk awan.',
      'Presipitasi: titik air di awan menjadi berat lalu jatuh sebagai hujan.',
    ],
    formulas: [{ name: 'Neraca air', expr: 'P = E + R + ΔS', note: 'P: presipitasi, E: evaporasi, R: limpasan, ΔS: perubahan simpanan air.' }],
    steps: ['Naikkan suhu matahari.', 'Amati awan yang terbentuk.', 'Tambah kecepatan angin.', 'Lihat di mana hujan turun.'],
    realWorld: 'Siklus air menjelaskan kenapa musim hujan di Indonesia dipengaruhi angin muson dari laut.',
  },
  'gerbang-logika': {
    intro: 'Komputer bekerja dengan logika biner: 1 (menyala) dan 0 (mati). Gerbang logika adalah dasar seluruh rangkaian digital.',
    concepts: [
      'AND menghasilkan 1 hanya jika semua input bernilai 1.',
      'OR menghasilkan 1 jika minimal satu input bernilai 1.',
      'NOT membalik nilai input.',
    ],
    formulas: [
      { name: 'AND', expr: 'Y = A · B', note: '1 · 1 = 1, selain itu 0.' },
      { name: 'OR', expr: 'Y = A + B', note: '0 + 0 = 0, selain itu 1.' },
      { name: 'NOT', expr: 'Y = Ā', note: 'Kebalikan dari A.' },
    ],
    steps: ['Nyalakan input A dan B pada gerbang AND.', 'Ganti ke gerbang OR.', 'Tambahkan NOT setelah gerbang AND (NAND).', 'Lengkapi tabel kebenaran.'],
    realWorld: 'Prosesor di HP berisi miliaran transistor yang membentuk gerbang logika.',
  },
  'roda-gigi': {
    intro: 'Roda gigi memindahkan putaran dan gaya. Perbandingan jumlah gigi menentukan kecepatan dan kekuatan putaran.',
    concepts: [
      'Roda gigi kecil yang memutar roda gigi besar menghasilkan putaran lebih lambat tetapi lebih kuat.',
      'Dua roda gigi yang bersinggungan berputar berlawanan arah.',
      'Rasio gigi digunakan pada sepeda, jam, dan mesin kendaraan.',
    ],
    formulas: [
      { name: 'Rasio gigi', expr: 'i = N₂ ÷ N₁', note: 'N: jumlah gigi roda penggerak (1) dan yang digerakkan (2).' },
      { name: 'Kecepatan putar', expr: 'ω₂ = ω₁ ÷ i', note: 'ω: kecepatan putar (rpm).' },
    ],
    steps: ['Putar roda gigi penggerak.', 'Perbesar roda gigi kedua.', 'Hitung rasio putarannya.', 'Tambah roda gigi ketiga dan amati arahnya.'],
    realWorld: 'Saat menanjak, pesepeda memilih gir belakang besar agar mengayuh terasa lebih ringan.',
  },
};

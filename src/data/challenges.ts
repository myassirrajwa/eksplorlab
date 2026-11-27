// Tantangan berbasis eksperimen: 3 soal per simulasi. Jawaban bisa dibuktikan langsung di simulasinya.
export interface Challenge { q: string; options: string[]; answer: number; explain: string }

export const CHALLENGES: Record<string, Challenge[]> = {
  'taman-gravitasi': [
    { q: 'Jatuhkan bola dari ketinggian 20 m di Bumi tanpa hambatan udara. Berapa lama sampai menyentuh tanah?', options: ['1,02 s', '2,02 s', '4,08 s', '4,97 s'], answer: 1, explain: 't = √(2h/g) = √(40/9,8) ≈ 2,02 s.' },
    { q: 'Bola 1 kg dan bola 10 kg dijatuhkan bersamaan di Bulan dari 20 m. Mana yang sampai duluan?', options: ['Bola 10 kg', 'Bola 1 kg', 'Sampai bersamaan', 'Tergantung ukurannya'], answer: 2, explain: 'Bulan tidak punya udara, jadi percepatan semua benda sama (g) dan waktunya sama.' },
    { q: 'Bola dijatuhkan dari 20 m dengan koefisien pantul e = 0,5. Berapa tinggi pantulan pertamanya?', options: ['10 m', '5 m', '2,5 m', '15 m'], answer: 1, explain: "h' = e² × h = 0,25 × 20 = 5 m." },
  ],
  'gerak-parabola': [
    { q: 'Dengan kecepatan awal yang sama, sudut berapa yang menghasilkan jarak terjauh?', options: ['30°', '45°', '60°', '75°'], answer: 1, explain: 'R = v₀² sin 2θ / g maksimum saat sin 2θ = 1, yaitu θ = 45°.' },
    { q: 'Tembakkan proyektil dengan v₀ = 20 m/s dan θ = 30° di Bumi. Berapa jarak terjauhnya?', options: ['20,4 m', '35,3 m', '40,8 m', '17,7 m'], answer: 1, explain: 'R = 20² × sin 60° / 9,8 ≈ 35,3 m.' },
    { q: 'Bandingkan tembakan 30° dan 60° dengan v₀ sama. Apa yang benar?', options: ['Jaraknya sama, 60° lebih tinggi', '60° lebih jauh', '30° lebih tinggi', 'Keduanya identik'], answer: 0, explain: 'sin 60° = sin 120°, jadi jaraknya sama. Sudut 60° punya komponen vertikal lebih besar sehingga lebih tinggi.' },
  ],
  'rangkaian-listrik': [
    { q: 'Dua lampu 12 Ω dirangkai seri dengan baterai 12 V. Berapa arusnya?', options: ['0,5 A', '1 A', '2 A', '0,25 A'], answer: 0, explain: 'Rₜ = 24 Ω, I = V / Rₜ = 12 / 24 = 0,5 A.' },
    { q: 'Tiga lampu 12 Ω dirangkai paralel. Berapa hambatan totalnya?', options: ['36 Ω', '12 Ω', '4 Ω', '3 Ω'], answer: 2, explain: '1/Rₜ = 3/12, jadi Rₜ = 4 Ω.' },
    { q: 'Pada rangkaian seri, satu lampu putus. Apa yang terjadi pada lampu lain?', options: ['Tetap menyala', 'Makin terang', 'Ikut padam', 'Berkedip'], answer: 2, explain: 'Rangkaian seri hanya punya satu jalur arus. Jika putus, arus berhenti di seluruh rangkaian.' },
  ],
  'skala-ph': [
    { q: 'Larutan pH 3 dibanding larutan pH 5 lebih asam berapa kali?', options: ['2 kali', '10 kali', '100 kali', '1.000 kali'], answer: 2, explain: 'Skala pH logaritmik: selisih 2 berarti 10² = 100 kali konsentrasi H⁺.' },
    { q: 'Apa warna fenolftalein di dalam larutan cuka?', options: ['Merah muda', 'Tidak berwarna', 'Biru', 'Kuning'], answer: 1, explain: 'Fenolftalein baru berubah merah muda di atas pH 8,2.' },
    { q: 'Saat asam dinetralkan basa, ion apa yang bergabung membentuk air?', options: ['H⁺ dan OH⁻', 'Na⁺ dan Cl⁻', 'H⁺ dan Cl⁻', 'OH⁻ dan Na⁺'], answer: 0, explain: 'H⁺ + OH⁻ → H₂O. Inilah reaksi netralisasi.' },
  ],
  'grafik-fungsi': [
    { q: 'Di mana titik puncak y = x² − 4x + 3?', options: ['(2, −1)', '(−2, 15)', '(4, 3)', '(1, 0)'], answer: 0, explain: 'xₚ = −b/2a = 4/2 = 2, lalu y = 4 − 8 + 3 = −1.' },
    { q: 'Berapa banyak titik potong y = x² + 2x + 1 dengan sumbu x?', options: ['0', '1', '2', '3'], answer: 1, explain: 'D = 4 − 4 = 0, jadi parabola hanya menyinggung sumbu x di satu titik (x = −1).' },
    { q: 'Berapa periode fungsi y = 3 sin(2x)?', options: ['2π', 'π', '3', 'π/2'], answer: 1, explain: 'T = 2π / B = 2π / 2 = π ≈ 3,14.' },
  ],
  'peluang': [
    { q: 'Dua dadu dilempar. Berapa peluang jumlah matanya 7?', options: ['1/12', '1/6', '7/36', '1/11'], answer: 1, explain: 'Ada 6 pasangan dari 36 kemungkinan: 6/36 = 1/6.' },
    { q: 'Sebuah dadu dilempar 600 kali. Berapa frekuensi harapan muncul angka 6?', options: ['60', '100', '120', '600'], answer: 1, explain: 'Fh = P × n = 1/6 × 600 = 100.' },
    { q: 'Apa yang terjadi pada frekuensi relatif saat jumlah lemparan makin banyak?', options: ['Makin acak', 'Makin dekat ke peluang teoretis', 'Selalu tepat 50%', 'Tidak berubah'], answer: 1, explain: 'Itulah hukum bilangan besar.' },
  ],
  'siklus-air': [
    { q: 'Proses uap air berubah menjadi awan disebut…', options: ['Evaporasi', 'Kondensasi', 'Presipitasi', 'Infiltrasi'], answer: 1, explain: 'Uap air mendingin di ketinggian lalu mengembun (kondensasi).' },
    { q: 'Kenapa hujan sering turun di lereng gunung yang menghadap laut?', options: ['Gunung menarik awan', 'Udara naik dan mendingin', 'Angin berhenti di gunung', 'Matahari lebih panas'], answer: 1, explain: 'Udara terdorong naik oleh gunung, mendingin, lalu uapnya cepat menjadi hujan (hujan orografis).' },
    { q: 'Di simulasi, atur angin ke 0 m/s. Di mana sebagian besar hujan turun?', options: ['Di puncak gunung', 'Di laut', 'Di sungai', 'Tidak ada hujan'], answer: 1, explain: 'Tanpa angin, awan tidak terbawa ke darat sehingga hujan jatuh kembali ke laut.' },
  ],
  'gerbang-logika': [
    { q: 'Gerbang NAND dengan input A = 1 dan B = 1 menghasilkan…', options: ['0', '1', 'Tergantung', '2'], answer: 0, explain: 'AND menghasilkan 1, lalu dibalik oleh NOT menjadi 0.' },
    { q: 'Gerbang XOR bernilai 1 jika…', options: ['Kedua input 1', 'Kedua input 0', 'Kedua input berbeda', 'Salah satu input 0'], answer: 2, explain: 'XOR (exclusive OR) hanya 1 saat inputnya tidak sama.' },
    { q: 'Gerbang mana yang hanya punya satu input?', options: ['AND', 'OR', 'NOT', 'XOR'], answer: 2, explain: 'NOT membalik satu input.' },
  ],
  'roda-gigi': [
    { q: 'Roda 12 gigi berputar 30 rpm dan memutar roda 36 gigi. Berapa rpm roda kedua?', options: ['90 rpm', '30 rpm', '10 rpm', '15 rpm'], answer: 2, explain: 'Rasio i = 36/12 = 3, jadi ω₂ = 30 / 3 = 10 rpm.' },
    { q: 'Roda penggerak berputar searah jarum jam. Roda yang bersinggungan dengannya berputar…', options: ['Searah jarum jam', 'Berlawanan jarum jam', 'Tidak berputar', 'Bergantian arah'], answer: 1, explain: 'Dua roda gigi yang bersinggungan selalu berputar berlawanan arah.' },
    { q: 'Susunan roda 12 → 30 → 24 gigi. Berapa rasio totalnya?', options: ['2', '2,5', '0,8', '5'], answer: 0, explain: 'Roda tengah hanya perantara. Rasio total = 24 / 12 = 2.' },
  ],
  'tata-surya': [
    { q: 'Planet mana yang paling cepat mengelilingi Matahari?', options: ['Bumi', 'Venus', 'Merkurius', 'Mars'], answer: 2, explain: 'Merkurius paling dekat sehingga periodenya hanya ±88 hari.' },
    { q: 'Sebuah planet berjarak 4 SA dari Matahari. Berapa periodenya menurut Hukum III Kepler?', options: ['4 tahun', '8 tahun', '16 tahun', '64 tahun'], answer: 1, explain: 'T² = a³ = 64, jadi T = 8 tahun.' },
    { q: 'Saat Bumi menyelesaikan 1 putaran, kira-kira berapa putaran yang ditempuh Mars?', options: ['0,53', '1', '1,88', '2'], answer: 0, explain: 'Periode Mars 687 hari, jadi 365 / 687 ≈ 0,53 putaran.' },
  ],
  'simulator-ekosistem': [
    { q: 'Apa yang terjadi pada predator setelah mangsa melimpah?', options: ['Ikut bertambah', 'Langsung punah', 'Tidak berubah', 'Pindah tempat'], answer: 0, explain: 'Makanan melimpah membuat predator lebih banyak bertahan hidup dan berkembang biak.' },
    { q: 'Dengan γ = 0,6 dan δ = 0,01, berapa jumlah mangsa di titik setimbang?', options: ['6', '60', '600', '0,6'], answer: 1, explain: 'M* = γ / δ = 0,6 / 0,01 = 60.' },
    { q: 'Jika semua predator punah, populasi mangsa akan…', options: ['Ikut punah', 'Naik terus tanpa batas', 'Naik sampai dibatasi makanan', 'Tetap sama'], answer: 2, explain: 'Tanpa pemangsa, mangsa bertambah sampai mencapai daya dukung makanan (K).' },
  ],
  'simulator-bisnis': [
    { q: 'Harga Rp10.000 dan terjual 500 botol. Berapa pendapatannya?', options: ['Rp500.000', 'Rp5.000.000', 'Rp50.000.000', 'Rp10.500'], answer: 1, explain: 'TR = P × Q = 10.000 × 500 = Rp5.000.000.' },
    { q: 'Biaya tetap Rp25 juta, harga Rp10.000, biaya bahan Rp5.000. Berapa titik impasnya?', options: ['2.500 botol', '5.000 botol', '10.000 botol', '25.000 botol'], answer: 1, explain: 'Q* = FC / (P − VC) = 25.000.000 / 5.000 = 5.000 botol.' },
    { q: 'Produksi jauh lebih banyak dari permintaan. Apa akibatnya?', options: ['Laba naik', 'Barang terbuang dan biaya sia-sia', 'Harga otomatis naik', 'Tidak ada pengaruh'], answer: 1, explain: 'Barang tak terjual tetap memakan biaya bahan sehingga laba berkurang.' },
  ],
  'lab-kimia': [
    { q: 'Berapa massa molekul relatif (Mr) air, H₂O?', options: ['10', '17', '18', '20'], answer: 2, explain: 'Mr = 2 × 1 + 16 = 18.' },
    { q: 'N₂ + ☐H₂ → 2NH₃. Berapa koefisien H₂ agar setara?', options: ['1', '2', '3', '6'], answer: 2, explain: 'Kanan ada 6 atom H, jadi butuh 3H₂ di kiri.' },
    { q: 'Berapa banyak ikatan yang dibutuhkan atom karbon agar stabil?', options: ['1', '2', '3', '4'], answer: 3, explain: 'Karbon bervalensi 4, contohnya pada CH₄.' },
  ],
  'penjelajah-anatomi': [
    { q: 'Denyut jantung 70 bpm dan volume sekuncup 70 mL. Berapa curah jantungnya?', options: ['1,4 L/menit', '4,9 L/menit', '7 L/menit', '49 L/menit'], answer: 1, explain: 'CO = 70 × 70 mL = 4.900 mL ≈ 4,9 L per menit.' },
    { q: 'Di organ mana oksigen masuk ke dalam darah?', options: ['Jantung', 'Paru-paru', 'Hati', 'Lambung'], answer: 1, explain: 'Pertukaran gas terjadi di alveolus paru-paru.' },
    { q: 'Organ yang menyaring darah dan menghasilkan urine adalah…', options: ['Ginjal', 'Usus besar', 'Hati', 'Kandung kemih'], answer: 0, explain: 'Ginjal menyaring darah. Kandung kemih hanya menampung urine.' },
  ],
};

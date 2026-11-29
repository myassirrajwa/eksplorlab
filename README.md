# EksplorLab — Laboratorium Virtual Interaktif

> Belajar sains, matematika, dan ilmu sosial dengan **mencoba**, bukan menghafal.

**🌐 Demo langsung:** _(isi tautan Vercel setelah deploy)_
**📦 Repositori:** https://github.com/myassirrajwa/eksplorlab

Karya untuk **HORIZON 2026 — Website Development** dengan tema *Crack The Egg*.
**Sub-tema yang dipilih:** *Membangun Platform Pembelajaran Digital Interaktif melalui Visualisasi dan Simulasi.*

![Beranda EksplorLab](docs/screenshots/beranda.jpg)

---

## Latar Belakang

Banyak konsep di SMA sulit dipahami karena sifatnya **abstrak**: gaya gravitasi, ion H⁺ dalam larutan, orbit planet, atau aliran arus listrik. Siswa biasanya hanya bertemu rumus dan gambar diam di buku.

Masalah ini diperparah oleh beberapa kondisi:

1. **Laboratorium terbatas.** Tidak semua sekolah memiliki alat praktikum lengkap, dan sebagian percobaan mahal atau berbahaya.
2. **Belajar satu arah.** Siswa lebih banyak mendengar daripada mencoba, sehingga pemahaman cepat hilang.
3. **Akses internet tidak merata.** Banyak sekolah dan siswa bergantung pada kuota terbatas atau sinyal yang tidak stabil.

## Tujuan

EksplorLab dibuat untuk:

- **Memvisualisasikan konsep abstrak** lewat simulasi yang bisa diubah dan diamati secara langsung.
- **Menggantikan sebagian praktikum** yang mahal, berbahaya, atau tidak tersedia di sekolah.
- **Mengajak siswa menemukan konsep sendiri** melalui langkah terpandu, tantangan, dan refleksi.
- **Membuka akses yang setara**: gratis, tanpa akun, ringan, bisa dipakai offline, dan bisa dioperasikan dengan keyboard.

Tujuan ini mendukung **SDG 4: Pendidikan Berkualitas**, yaitu menjamin pendidikan yang inklusif dan merata serta meningkatkan kesempatan belajar sepanjang hayat untuk semua.

## Fitur

### 14 simulasi interaktif dari 10 bidang ilmu

| Simulasi | Bidang | Keterkaitan Kurikulum Merdeka | Yang bisa dilakukan |
|---|---|---|---|
| Penjelajah Anatomi Tubuh | Kesehatan & Ilmu Medis | Biologi · Fase F | Jelajahi model tubuh manusia, pilih organ, dan amati kerja jantung serta paru-paru. |
| Taman Gravitasi | Fisika | Fisika · Fase F | Ubah besar gravitasi dan amati bagaimana benda jatuh, memantul, dan meluncur. |
| Lab Kimia Virtual | Kimia | Kimia · Fase E/F | Susun atom menjadi molekul dan setarakan persamaan reaksi kimia. |
| Penjelajah Tata Surya | Astronomi & Antariksa | Fisika, Geografi · Fase E/F | Amati planet mengorbit Matahari dari berbagai sudut pandang dan atur kecepatan waktunya. |
| Simulator Ekosistem | Biologi | Biologi · Fase E | Atur jumlah predator, mangsa, dan makanan, lalu amati keseimbangan populasi. |
| Simulator Bisnis | Ekonomi & Bisnis | Ekonomi, Prakarya dan Kewirausahaan · Fase E/F | Kelola perusahaan virtual, atur harga dan biaya, lalu lihat dampaknya pada laba. |
| Gerak Parabola | Fisika | Fisika · Fase F | Atur sudut dan kecepatan awal, amati lintasan proyektil terbentuk real-time. |
| Rangkaian Listrik | Fisika | Fisika · Fase F | Susun rangkaian seri dan paralel, atur tegangan dan hambatan, lihat lampu menyala. |
| Skala pH | Kimia | Kimia · Fase F | Campurkan larutan asam dan basa, amati perubahan pH dan warna indikator. |
| Grafik Fungsi | Matematika | Matematika · Fase E/F | Geser koefisien fungsi, grafiknya berubah seketika lengkap dengan titik penting. |
| Simulasi Peluang | Matematika | Matematika · Fase E | Lempar koin dan dadu ribuan kali, bandingkan hasil dengan peluang teoretis. |
| Siklus Air | Geografi & Ilmu Bumi | Geografi · Fase E | Atur suhu dan angin, amati penguapan, kondensasi, hingga hujan. |
| Gerbang Logika | Teknologi & Ilmu Komputer | Informatika · Fase E/F | Coba gerbang AND, OR, XOR, NOT, dan NAND, lalu lengkapi tabel kebenarannya. |
| Roda Gigi Mekanik | Teknik | Fisika · Fase F | Hubungkan roda gigi dengan ukuran berbeda dan hitung rasio putarannya. |

![Contoh simulasi: Taman Gravitasi](docs/screenshots/simulasi.jpg)

### Di setiap simulasi

- **Panel kontrol**: slider dan tombol untuk mengubah variabel; hasilnya langsung terlihat.
- **Grafik real-time** yang digambar dari data percobaan.
- **Pengamatan otomatis** yang menjelaskan apa yang sedang terjadi dengan bahasa sederhana.
- **Materi singkat**: konsep kunci, rumus, dan contoh di kehidupan nyata.
- **Langkah terpandu** yang bisa dicentang.
- **Mode Tantangan**: 3 soal berbasis eksperimen (total 42 soal) yang jawabannya bisa dibuktikan di simulasi.
- **Lab Notebook**: catat temuan (tersimpan otomatis), unduh catatan, dan simpan gambar visualisasi sebagai PNG.
- **Keterkaitan Kurikulum Merdeka**: fase, mata pelajaran, dan elemen Capaian Pembelajaran.

### Fitur platform

- **Dashboard Progres**: simulasi yang sudah dicoba, waktu belajar, aktivitas 14 hari, skor tantangan, 10 lencana, dan ekspor CSV.
- **Glosarium & Rumus**: 70 istilah dan 34 rumus yang bisa dicari dan difilter per bidang.
- **Bisa dipakai offline (PWA)**: setelah dibuka sekali, seluruh simulasi tetap berjalan tanpa internet, dan bisa dipasang seperti aplikasi.
- **Responsif dan mode gelap**: nyaman di HP, tablet, dan laptop.
- **Aksesibel**: semua kontrol bisa dipakai dengan keyboard, visualisasi punya deskripsi untuk pembaca layar, dan animasi dikurangi bila pengguna memilih "kurangi gerakan".
- **Privasi**: tanpa akun dan tanpa server penyimpan data. Progres hanya tersimpan di browser pengguna dan bisa dihapus kapan saja.

![Tampilan di HP](docs/screenshots/hp.jpg)

## Tech Stack

| Teknologi | Kegunaan |
|---|---|
| [React 18](https://react.dev) + [TypeScript](https://www.typescriptlang.org) | Antarmuka dan logika simulasi dengan tipe yang ketat |
| [Vite 6](https://vite.dev) | Build tool; setiap simulasi dimuat terpisah (*code splitting*) agar halaman awal ringan |
| [Tailwind CSS 3](https://tailwindcss.com) | Desain responsif dan mode gelap |
| [React Router 6](https://reactrouter.com) | Navigasi antarhalaman |
| [Zustand 5](https://zustand.docs.pmnd.rs) | State global dan penyimpanan progres di `localStorage` |
| [Framer Motion](https://motion.dev) | Animasi antarmuka |
| [Lucide](https://lucide.dev) | Ikon |
| SVG + `requestAnimationFrame` | Seluruh visualisasi dan grafik dibuat sendiri tanpa library grafik |
| Service Worker + Web App Manifest | Mode offline dan instalasi PWA (dibuat tanpa library tambahan) |
| [Vitest](https://vitest.dev) | Pengujian otomatis |

Seluruh perhitungan fisika, kimia, matematika, dan ekonomi berjalan langsung di browser. Website ini tidak memiliki backend.

## Cara Penggunaan

1. Buka website, lalu pilih **Jelajahi Simulasi** atau buka **Katalog**.
2. Cari simulasi berdasarkan bidang ilmu, tingkat, atau fase kurikulum (Fase E = kelas X, Fase F = kelas XI–XII).
3. Di halaman simulasi, ubah variabel di **Panel Kontrol** lalu tekan tombol mulai (misalnya *Jatuhkan*, *Luncurkan*, atau *Jalankan*).
4. Amati visualisasi, grafik, dan kotak **Pengamatan**.
5. Ikuti **Langkah Terpandu**, lalu jawab **Mode Tantangan**.
6. Tulis kesimpulan di **Lab Notebook**.
7. Pantau perkembangan belajar di **Dashboard**.
8. *(Opsional)* Klik **Pasang aplikasi** di bagian bawah halaman agar EksplorLab bisa dibuka seperti aplikasi, termasuk saat offline.

## Menjalankan di Komputer Sendiri

Prasyarat: [Node.js](https://nodejs.org) 18 atau lebih baru.

```bash
npm install        # pasang dependensi
npm run dev        # mode pengembangan di http://localhost:5173
npm test           # jalankan 109 pengujian otomatis
npm run build      # build produksi ke folder dist/
npm run preview    # coba hasil build (mode offline/PWA aktif di sini)
```

## Struktur Folder

```
eksplorlab/
├── public/              # ikon aplikasi, manifest PWA, favicon
├── pwa/                 # templat service worker (dibuat otomatis saat build)
├── src/
│   ├── components/      # komponen UI, kontrol simulasi, Lab Notebook, Tantangan
│   ├── data/            # katalog, materi, tantangan, glosarium, kurikulum, lencana
│   ├── pages/           # Beranda, Katalog, Simulasi, Dashboard, Glosarium, Tentang, Privasi
│   ├── simulations/     # 14 simulasi (logika fisika dipisah dari tampilan agar bisa dites)
│   ├── store/           # state progres, tema, dan status PWA
│   └── utils/           # rumus fisika, aksesibilitas, unduhan
├── tests/               # pengujian otomatis (Vitest)
└── docs/                # laporan pengujian dan screenshot
```

## Pengujian

- **109 pengujian otomatis lulus**: rumus tiap simulasi dibandingkan dengan perhitungan manual, konsistensi data dan kunci jawaban, serta uji render ke-14 simulasi.
- **Uji lintas perangkat**: 20 halaman diuji di HP, tablet, laptop, dan mode gelap tanpa error.
- **Uji aksesibilitas keyboard** dan **uji mode offline** (14/14 simulasi berjalan tanpa internet).

Hasil lengkap, termasuk daftar masalah yang ditemukan dan diperbaiki, ada di **[docs/PENGUJIAN.md](docs/PENGUJIAN.md)**.

## Penggunaan AI

Sesuai ketentuan lomba, penggunaan AI diperbolehkan selama bertanggung jawab. Dalam proyek ini:

- Asisten AI (Claude) digunakan untuk membantu menulis dan merapikan kode, menyusun draf konten edukasi, serta membantu pengujian.
- Seluruh konsep, arah fitur, dan keputusan desain ditentukan oleh tim. Setiap hasil ditinjau dan diuji sebelum dipakai, termasuk mencocokkan rumus dan kunci jawaban dengan perhitungan manual (lihat `tests/`).
- Website ini **tidak** mengirim data pengguna ke layanan AI mana pun dan tidak memakai AI saat dijalankan.
- Seluruh visualisasi digambar dengan kode SVG buatan sendiri. Tidak ada gambar atau materi berhak cipta pihak lain. Ikon memakai Lucide (lisensi ISC) dan huruf dari Google Fonts (lisensi SIL Open Font License).

## Privasi & Keamanan

- Tidak ada akun, formulir data pribadi, cookie pelacak, atau analitik.
- Progres belajar disimpan hanya di `localStorage` browser dan bisa dihapus dari halaman **Privasi**.
- Satu-satunya layanan pihak ketiga adalah Google Fonts untuk memuat huruf. Penjelasannya tersedia di halaman Privasi.

## Tim

| Nama | Peran |
|---|---|
| Muhammad Yassir Rajwa | Frontend Developer |
| Muhammad Qaishar Dwi Syahputra | Frontend Developer |

---

Dibuat untuk HORIZON 2026 · Website Development.

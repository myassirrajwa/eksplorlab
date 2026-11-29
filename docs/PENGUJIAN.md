# Laporan Pengujian EksplorLab

Terakhir diuji: **29 November 2026**. Pengujian dilakukan pada hasil build produksi (`npm run build` lalu `npm run preview`).

## 1. Pengujian otomatis (unit test)

Dijalankan dengan [Vitest](https://vitest.dev) melalui perintah:

```bash
npm test
```

Hasil: **3 file tes, 109 kasus uji, semuanya lulus.**

| File | Yang diuji | Jumlah kasus |
|---|---|---|
| `tests/rumus.test.ts` | Rumus inti tiap simulasi dibandingkan dengan perhitungan manual/buku teks: gerak parabola, jatuh bebas & bidang miring, hukum Ohm (seri/paralel), pH & indikator, rasio roda gigi, titik setimbang Lotka–Volterra, laba & permintaan, Hukum III Kepler (8 planet), total peluang, fungsi linear/kuadrat/sinus, Mr dan valensi molekul, kesetaraan kunci reaksi | 57 |
| `tests/data.test.ts` | Kelengkapan 14 simulasi (komponen, materi, 3 tantangan, pemetaan kurikulum), validitas kunci jawaban tantangan, jawaban numerik dicek ulang dengan rumus simulasi, keterkaitan glosarium, fase kurikulum | 37 |
| `tests/render.test.tsx` | Uji asap: ke-14 simulasi dapat dirender tanpa error dan menghasilkan visualisasi SVG | 15 |

Contoh pengujian rumus:
- Bola dijatuhkan dari 20 m di Bumi: teori t = 2,02 s, v = 19,8 m/s. Hasil simulasi numerik selisihnya < 1%.
- Dua lampu 12 Ω seri pada 12 V menghasilkan arus 0,5 A, sedangkan tiga lampu paralel menghasilkan hambatan total 4 Ω.
- Kedelapan planet memenuhi T²/a³ ≈ 1 dengan galat < 2%.

## 2. Pengujian lintas perangkat (otomatis di browser Chromium)

Seluruh 20 halaman (Beranda, Katalog, Dashboard, Glosarium, Tentang, Privasi, dan 14 halaman simulasi) dibuka di setiap ukuran layar.

| Ukuran layar | Halaman diuji | Error JavaScript | Tata letak melebar (horizontal scroll) |
|---|---|---|---|
| HP (375 × 812, mode sentuh) | 20 | 0 | 0 |
| Tablet (768 × 1024) | 20 | 0 | 0 |
| Laptop (1366 × 900) | 20 | 0 | 0 |
| Mode gelap (1366 × 900) | 20 | 0 | – |

## 3. Pengujian fungsi utama

| Skenario | Hasil |
|---|---|
| Menjalankan, menjeda, dan mereset setiap simulasi | ✅ Lulus |
| Langkah terpandu tersimpan setelah halaman dimuat ulang | ✅ Lulus |
| Menjawab 3 tantangan → skor terbaik tersimpan dan muncul di Dashboard | ✅ Lulus |
| Lab Notebook: catatan tersimpan otomatis, unduh .txt, simpan gambar visualisasi (PNG) | ✅ Lulus |
| Dashboard: statistik, lencana, aktivitas 14 hari, ekspor CSV | ✅ Lulus |
| Data progres versi lama (v1) tetap terbaca setelah pembaruan (migrasi) | ✅ Lulus |
| Hapus semua data dari halaman Privasi | ✅ Lulus |
| Glosarium: pencarian, filter bidang, tab rumus | ✅ Lulus |
| Katalog: filter bidang, tingkat, dan fase kurikulum | ✅ Lulus |

## 4. Pengujian aksesibilitas

| Skenario | Hasil |
|---|---|
| Elemen SVG interaktif (organ anatomi, saklar rangkaian, planet, input gerbang logika, batang diagram peluang) bisa difokus dengan Tab | ✅ Lulus |
| Elemen tersebut aktif dengan Enter atau Spasi | ✅ Lulus (diuji: organ paru-paru, saklar, planet Jupiter) |
| Penanda fokus terlihat jelas (outline hijau) | ✅ Lulus |
| Setiap visualisasi punya deskripsi teks untuk pembaca layar (`aria-label`) | ✅ Lulus |
| Animasi CSS dimatikan bila pengguna memilih "kurangi gerakan" (prefers-reduced-motion) | ✅ Lulus |

## 5. Pengujian mode offline (PWA)

| Skenario | Hasil |
|---|---|
| Kunjungan pertama menyimpan seluruh file aplikasi ke cache | ✅ 27 file hasil build tersimpan |
| Koneksi diputus → ke-14 simulasi tetap bisa dibuka, termasuk yang belum pernah dikunjungi | ✅ 14/14 |
| Rilis versi baru → muncul notifikasi "Versi baru tersedia", lalu memuat ulang ke versi terbaru | ✅ Lulus |

## 6. Masalah yang ditemukan dan diperbaiki

| No | Masalah | Ditemukan lewat | Perbaikan |
|---|---|---|---|
| 1 | Simulasi gagal dimuat saat offline karena server mengirim header `Vary: Origin`, sehingga file di cache tidak cocok | Uji offline | Pencocokan cache memakai `ignoreVary` |
| 2 | Molekul CO melanggar aturan valensi karbon (hanya 3 ikatan) | Unit test | Dijelaskan sebagai pengecualian (ikatan kovalen koordinasi) di info molekul |
| 3 | Elemen SVG yang bisa diklik tidak bisa dipakai dengan keyboard | Audit aksesibilitas | Ditambah `role="button"`, `tabIndex`, Enter/Spasi, dan outline fokus |
| 4 | Label nilai lampu pada rangkaian paralel saling tumpang tindih dan tertutup kabel | Uji visual | Label dipindah ke samping lampu |
| 5 | Label "Angka" pada koin terpotong | Uji visual | Ukuran kanvas SVG diperbesar |
| 6 | Teks roda gigi terlalu besar saat roda berukuran kecil | Uji visual | Lebar kanvas minimum ditetapkan |
| 7 | Pada sudut kecil, label gaya "mg cos θ" bertumpuk dengan "mg" dan panah gaya menembus tanah | Uji visual | Label komponen digeser ke samping dan adegan dinaikkan otomatis |
| 8 | Panah gaya gesek tertutup oleh balok | Uji visual | Panah digambar dari bidang sentuh balok |
| 9 | Notasi NAND/NOR dengan garis atas sulit dibaca | Uji visual | Diganti menjadi "NOT (A · B)" |

## 7. Keterbatasan yang diketahui

- Model fisika, kimia, dan ekonomi disederhanakan untuk tujuan belajar, bukan untuk perhitungan teknis.
- Pada layar HP yang sangat kecil, beberapa label angka di dalam gambar SVG berukuran kecil. Nilai yang sama selalu ditampilkan juga di kartu angka di bawah visualisasi.
- Huruf dari Google Fonts belum tersimpan untuk offline pada kunjungan pertama. Tampilan memakai huruf bawaan sistem sementara, sedangkan simulasi tetap berjalan normal.

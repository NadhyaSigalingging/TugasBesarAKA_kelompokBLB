# Perbandingan Efisiensi Algoritma Longest Common Subsequence (LCS) Iteratif dan Rekursif

Tugas Besar Mata Kuliah **Analisis Kompleksitas Algoritma (AKA)** — Semester Ganjil 2026/2027, Fakultas Informatika, Telkom University.

## Anggota Kelompok
- Arya Stefhani Sinaga (103012680002)
- Nadhya Sigalingging (103012680001)

## Studi Kasus & Simulasi Data
Aplikasi ini mengukur kemiripan urutan pola jawaban ujian (huruf `A`, `B`, `C`, `D`) menggunakan **Longest Common Subsequence (LCS)**—bukan pencocokan per nomor soal.
- Dataset dasar: *Students Performance in Exams* (Kaggle), dimuat melalui `js/data-siswa.js` (dengan cadangan pembacaan CSV di `ui.js`).
- Simulasi pola (`js/simulasi.js`) menggunakan `seed` tetap (`2026` pada simulasi kemiripan, `2026 + n` pada pengujian waktu) dan membagi soal ke kelompok Math, Reading, dan Writing.

## Algoritma yang Diimplementasikan (`js/algoritma.js`)
1. **Iteratif (`lcsIteratif`)**: DP *bottom-up* dengan 2 baris array (`prev`, `curr`). Kompleksitas waktu $\Theta(n \cdot m)$, memori hemat.
2. **Rekursif Murni (`lcsRekursif`)**: pemanggilan rekursif langsung tanpa tabel simpan. Kasus terbaik $\Theta(n)$, kasus terburuk eksponensial.
3. **Rekursif + Memoization (`lcsMemo`)**: menyimpan hasil submasalah di tabel `memo` untuk menurunkan waktu ke $\Theta(n \cdot m)$ (dibatasi `n + m <= 5000`).
4. **Detail Subsequence (`lcsDetail`)**: membangun tabel DP penuh dan *backtracking* untuk menampilkan urutan huruf serta posisinya.

## Struktur Proyek
- `index.html`, `css/style.css` — antarmuka utama (Bagian A: Simulasi Kemiripan, Bagian B: Uji Waktu).
- `js/data-siswa.js` — data nilai siswa.
- `js/simulasi.js` — pembangkit kunci, pola, dan skenario (`terbaik`, `terburuk`, `acak`).
- `js/algoritma.js` — implementasi LCS.
- `js/benchmark.js` — pengukuran waktu (`performance.now()`), batas pengaman, dan perbandingan hasil.
- `js/ui.js` — kontrol DOM, tabel, grafik Chart.js (skala linear/log), ekspor CSV, dan riwayat.
- `uji-algoritma.html`, `uji-benchmark.html`, `uji-simulasi.html` — pengujian mandiri tiap modul.

## Cara Menjalankan
1. Buka folder proyek di VS Code.
2. Jalankan `index.html` melalui **Live Server** (disarankan agar tidak ada kendala *browser*).
3. Untuk cek modul terpisah, buka `uji-algoritma.html`, `uji-simulasi.html`, atau `uji-benchmark.html`.


## Pengujian, Batasan & Catatan Teknis
- Batas pengaman di `js/benchmark.js`: rekursif murni dibatasi `n <= 25` (skenario lain) / `n <= 2000` (terbaik) dan maksimal 40 juta panggilan; ukuran input maksimal `10000`.
- Catatan kejujuran teknis: periksa keselarasan bagian eksperimen yang masih belum lengkap di laporan serta status `return` pada `lcsRekursif` di `js/algoritma.js` sebelum pemeriksaan dosen.

## Referensi
1. Cormen, T. H., et al. *Introduction to Algorithms* (3rd ed.). MIT Press.
2. Levitin, A. *Introduction to the Design and Analysis of Algorithms* (3rd ed.). Pearson.
3. Kaggle — *Students Performance in Exams*.
4. Chart.js Documentation.
5. PapaParse Documentation.
6. MDN Web Docs — `performance.now()`.

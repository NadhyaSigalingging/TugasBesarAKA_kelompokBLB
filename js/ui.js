/* =====================================================================
   js/ui.js  (milik Orang B)
   BAGIAN 1: dasar, tema, membaca CSV, studi kasus (bagian A halaman)
   ===================================================================== */
"use strict";

const SEED = 2026;           // seed tetap -> simulasi selalu konsisten
const App = { siswa: [] };   // data siswa: [{ nomor, math, reading, writing }]
const $ = (id) => document.getElementById(id);

/* ---------- Utilitas ---------- */
function esc(teks) {
  return String(teks).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

function buatIkon() {
  if (window.lucide) lucide.createIcons();
}

function bersihPesan(id) {
  $(id).innerHTML = "";
}

// Menambah pesan ramah. tipe: "info" | "warn" | "error"
function tampilPesan(id, tipe, judul, teks) {
  const gaya = {
    info: "border-primary/30 bg-primary/10",
    warn: "border-accent/50 bg-accent/15",
    error: "border-bad/40 bg-bad/10",
  }[tipe];
  const ikon = { info: "info", warn: "alert-triangle", error: "alert-circle" }[tipe];
  const div = document.createElement("div");
  div.className = "fade-in flex gap-3 rounded-xl border p-4 text-sm " + gaya;
  div.setAttribute("role", tipe === "error" ? "alert" : "status");
  div.innerHTML =
    '<i data-lucide="' + ikon + '" class="w-5 h-5 shrink-0 mt-0.5"></i>' +
    '<div><p class="font-semibold">' + esc(judul) + '</p><p class="mt-0.5">' + esc(teks) + "</p></div>";
  $(id).appendChild(div);
  buatIkon();
}

/* ---------- Mode gelap ---------- */
function setTema(gelap) {
  document.documentElement.classList.toggle("dark", gelap);
  try { localStorage.setItem("tema", gelap ? "dark" : "light"); } catch (e) {}
  if (typeof renderUlangGrafik === "function") renderUlangGrafik(); // warna grafik ikut berubah
}

/* ---------- Membaca CSV ---------- */
function muatCsv() {
  tampilPesan("pesanA", "info", "Memuat dataset…", "Membaca data/StudentsPerformance.csv");
  Papa.parse("data/StudentsPerformance.csv", {
    download: true,
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
    complete: prosesCsv,
    error: gagalCsv,
  });
}

function gagalCsv() {
  bersihPesan("pesanA");
  tampilPesan(
    "pesanA", "error", "Dataset tidak bisa dimuat",
    "Buka halaman lewat Live Server (bukan dobel-klik), dan pastikan file data/StudentsPerformance.csv ada. " +
    "Sebagai cadangan, pilih file CSV secara manual di bawah ini."
  );
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".csv";
  input.className = "input mt-1";
  input.setAttribute("aria-label", "Pilih file CSV manual");
  input.addEventListener("change", () => {
    if (!input.files[0]) return;
    Papa.parse(input.files[0], {
      header: true, skipEmptyLines: true, dynamicTyping: true, complete: prosesCsv,
    });
  });
  $("pesanA").appendChild(input);
}

function prosesCsv(hasil) {
  bersihPesan("pesanA");
  const kolom = (hasil.meta && hasil.meta.fields) || [];
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z]/g, "");
  const cari = (kata) => kolom.find((k) => norm(k).includes(kata));
  const kMath = cari("math"), kRead = cari("reading"), kWrite = cari("writing");

  if (!kMath || !kRead || !kWrite) {
    tampilPesan(
      "pesanA", "error", "Kolom nilai tidak ditemukan",
      "Dibutuhkan kolom math, reading, dan writing. Kolom yang terbaca: " + (kolom.join(", ") || "(kosong)")
    );
    return;
  }

  const batas = (x) => Math.max(0, Math.min(100, x));
  App.siswa = [];
  hasil.data.forEach((baris, i) => {
    const m = Number(baris[kMath]), r = Number(baris[kRead]), w = Number(baris[kWrite]);
    if (Number.isFinite(m) && Number.isFinite(r) && Number.isFinite(w)) {
      App.siswa.push({ nomor: i + 1, math: batas(m), reading: batas(r), writing: batas(w) });
    }
  });

  if (App.siswa.length < 2) {
    tampilPesan("pesanA", "error", "Data siswa kurang", "Ditemukan " + App.siswa.length + " baris valid; minimal 2.");
    return;
  }
  isiPilihan();
  renderKasus();
}

/* ---------- Studi kasus (bagian A) ---------- */
function isiPilihan() {
  const opsi = App.siswa
    .map((s, i) =>
      '<option value="' + i + '">#' + s.nomor + " · Math " + s.math +
      " · Reading " + s.reading + " · Writing " + s.writing + "</option>"
    ).join("");
  $("selSiswa1").innerHTML = opsi;
  $("selSiswa2").innerHTML = opsi;
  $("selSiswa1").value = "0";
  $("selSiswa2").value = "1";
}

function ambilPasangan() {
  return {
    s1: App.siswa[parseInt($("selSiswa1").value, 10)],
    s2: App.siswa[parseInt($("selSiswa2").value, 10)],
  };
}

function acakPasangan() {
  const N = App.siswa.length;
  if (N < 2) return;
  const i = Math.floor(Math.random() * N);
  let j;
  do { j = Math.floor(Math.random() * N); } while (j === i);
  $("selSiswa1").value = String(i);
  $("selSiswa2").value = String(j);
  renderKasus();
}

function barNilai(nama, nilai) {
  return (
    '<div class="mt-3"><div class="flex justify-between text-sm">' +
    '<span class="text-muted">' + nama + '</span><span class="font-semibold tabular-nums">' + nilai + "</span></div>" +
    '<div class="mt-1 h-2 rounded-full bg-line"><div class="h-2 rounded-full bg-primary" style="width:' + nilai + '%"></div></div></div>'
  );
}

function kartuSiswa(s, label) {
  return (
    '<div class="fade-in rounded-xl border border-line p-4">' +
    '<p class="text-xs font-semibold uppercase tracking-wider text-muted">' + label + "</p>" +
    '<p class="text-lg font-bold">Mahasiswa #' + s.nomor + "</p>" +
    barNilai("Math", s.math) + barNilai("Reading", s.reading) + barNilai("Writing", s.writing) +
    "</div>"
  );
}

function barisPola(label, teks, posisi) {
  const set = new Set(posisi);
  const b = Simulasi.bagian(teks.length);
  let h = "";
  for (let i = 0; i < teks.length; i++) {
    const kelas = "huruf" + (set.has(i) ? " huruf-lcs" : "") + (i === b.k1 || i === b.k2 ? " huruf-gap" : "");
    h += '<span class="' + kelas + '">' + teks[i] + "</span>";
  }
  return '<div class="fade-in"><p class="text-sm font-semibold text-muted mb-1">' + esc(label) +
    '</p><div class="flex flex-wrap">' + h + "</div></div>";
}

function renderKasus() {
  bersihPesan("pesanA");
  if (App.siswa.length < 2) return;

  const n = parseInt($("inputSoal").value, 10);
  if (!Number.isInteger(n) || n < 6 || n > 100) {
    tampilPesan("pesanA", "warn", "Jumlah soal belum sesuai", "Isi bilangan bulat 6 sampai 100 agar pola terbaca jelas di layar.");
    return;
  }
  const { s1, s2 } = ambilPasangan();
  if (s1.nomor === s2.nomor) {
    tampilPesan("pesanA", "info", "Dua mahasiswa yang sama", "Kemiripan pasti 100%. Pilih dua mahasiswa berbeda agar studi kasus bermakna.");
  }

  const kasus = Simulasi.buatKasus("acak", n, s1, s2, SEED);
  const d = Algoritma.lcsDetail(kasus.a, kasus.b);
  const persen = Simulasi.hitungKemiripan(d.panjang, n);
  const b = Simulasi.bagian(n);

  $("kartuSiswa").innerHTML = kartuSiswa(s1, "Mahasiswa 1") + kartuSiswa(s2, "Mahasiswa 2");
  $("polaJawaban").innerHTML =
    barisPola("Mahasiswa #" + s1.nomor, kasus.a, d.posisiA) +
    barisPola("Mahasiswa #" + s2.nomor, kasus.b, d.posisiB) +
    '<p class="text-xs text-muted">Soal 1–' + b.k1 + ": Math · " + (b.k1 + 1) + "–" + b.k2 +
    ": Reading · " + (b.k2 + 1) + "–" + n + ": Writing</p>";

  $("statLcs").textContent = d.panjang;
  $("ketLcs").textContent = "dari " + n + " soal";
  $("statMirip").textContent = persen.toFixed(1) + "%";
  $("statSub").textContent = d.subsequence || "(kosong)";
}

/* ---------- Pasang semua pendengar ---------- */
document.addEventListener("DOMContentLoaded", () => {
  $("btnTema").addEventListener("click", () =>
    setTema(!document.documentElement.classList.contains("dark"))
  );
  $("selSiswa1").addEventListener("change", renderKasus);
  $("selSiswa2").addEventListener("change", renderKasus);
  $("inputSoal").addEventListener("input", renderKasus);
  $("btnAcak").addEventListener("click", acakPasangan);
  buatIkon();
  muatCsv();
});

/* ===================== AKHIR BAGIAN 1 ===================== */
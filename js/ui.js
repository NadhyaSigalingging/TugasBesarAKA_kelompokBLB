
"use strict";

const SEED = 2026;           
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

/* =====================================================================
   BAGIAN 2: benchmark (bagian B halaman), tabel, grafik, riwayat, CSV
   ===================================================================== */

const KUNCI_RIWAYAT = "lcs_riwayat_v1";
const NAMA_SKENARIO = { acak: "Acak (dataset)", terbaik: "Terbaik", terburuk: "Terburuk" };
let grafik = null;        // objek Chart.js yang sedang tampil
let hasilTerakhir = null; // { baris, skenario, ukuran, algo, ulangi }

/* ---------- Format angka ---------- */
function fmtMs(v) {
  if (v === null || v === undefined) return "—";
  if (v >= 100) return v.toFixed(1);
  if (v >= 1) return v.toFixed(3);
  if (v >= 0.001) return v.toFixed(4);
  return v.toFixed(6);
}

/* ---------- Validasi input ---------- */
function parseUkuran(teks) {
  const bagian = teks.split(/[,\s;]+/).filter(Boolean);
  if (!bagian.length) return { error: "Isi minimal satu ukuran input, contoh: 5, 8, 10." };
  const angka = [];
  for (const b of bagian) {
    if (!/^\d+$/.test(b)) return { error: '"' + b + '" bukan bilangan bulat positif. Contoh yang benar: 5, 8, 10.' };
    const v = parseInt(b, 10);
    if (v < 1 || v > Benchmark.BATAS.UKURAN_MAKS) {
      return { error: "Ukuran " + v + " di luar batas. Gunakan 1 sampai " + Benchmark.BATAS.UKURAN_MAKS + "." };
    }
    angka.push(v);
  }
  const unik = Array.from(new Set(angka)).sort((x, y) => x - y);
  if (unik.length > 15) return { error: "Maksimal 15 ukuran input sekaligus." };
  return { angka: unik };
}

function buatPeringatan(algo, ukuran, skenario) {
  const w = [];
  if (algo.includes("rekursif")) {
    const maks = skenario === "terbaik" ? Benchmark.BATAS.REKURSIF_TERBAIK : Benchmark.BATAS.REKURSIF_LAIN;
    const lewat = ukuran.filter((n) => n > maks);
    if (lewat.length) {
      w.push("Rekursif murni akan dilewati untuk n = " + lewat.join(", ") + " (batas n = " + maks +
        "). Waktunya tumbuh eksponensial dan bisa membuat browser hang. Ini justru bahan analisis yang bagus.");
    }
    if (skenario !== "terbaik" && ukuran.some((n) => n >= 14 && n <= maks)) {
      w.push("Rekursif murni pada n ≥ 14 bisa memakan beberapa detik per ukuran. Mohon tunggu sampai selesai.");
    }
  }
  if (algo.includes("memo")) {
    const lewat = ukuran.filter((n) => 2 * n > Algoritma.BATAS_MEMO);
    if (lewat.length) {
      w.push("Memoization akan dilewati untuk n = " + lewat.join(", ") + " karena kedalaman rekursi terlalu besar (risiko stack overflow).");
    }
  }
  return w;
}

/* ---------- Tombol Jalankan ---------- */
function setSibuk(sibuk) {
  $("btnJalankan").disabled = sibuk;
  $("spinner").classList.toggle("hidden", !sibuk);
  $("ikonJalan").classList.toggle("hidden", sibuk);
  $("teksJalankan").textContent = sibuk ? "Mengukur…" : "Jalankan";
  $("progressWrap").classList.toggle("hidden", !sibuk);
  if (sibuk) {
    $("barProgress").style.width = "0%";
    $("teksProgress").textContent = "0%";
  }
}

async function klikJalankan() {
  bersihPesan("pesanB");
  if (App.siswa.length < 2) {
    tampilPesan("pesanB", "error", "Dataset belum dimuat", "Tunggu dataset selesai dimuat (lihat bagian A), lalu coba lagi.");
    return;
  }
  const algo = [];
  if ($("chkIter").checked) algo.push("iteratif");
  if ($("chkRek").checked) algo.push("rekursif");
  if ($("chkMemo").checked) algo.push("memo");
  if (!algo.length) {
    tampilPesan("pesanB", "warn", "Belum ada algoritma dipilih", "Centang minimal satu algoritma.");
    return;
  }
  const u = parseUkuran($("inputUkuran").value);
  if (u.error) {
    tampilPesan("pesanB", "warn", "Ukuran input belum sesuai", u.error);
    return;
  }

  const skenario = $("selSkenario").value;
  const ulangi = parseInt($("selUlangi").value, 10);
  const { s1, s2 } = ambilPasangan();
  buatPeringatan(algo, u.angka, skenario).forEach((t) => tampilPesan("pesanB", "warn", "Perhatian", t));

  setSibuk(true);
  // beri waktu browser menggambar spinner sebelum perhitungan berat
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
  try {
    const hasil = await Benchmark.jalankan({
      algoritma: algo, ukuran: u.angka, skenario: skenario,
      siswa1: s1, siswa2: s2, ulangi: ulangi, seed: SEED,
      onProgress: (selesai, total) => {
        const p = Math.round((selesai / total) * 100);
        $("barProgress").style.width = p + "%";
        $("teksProgress").textContent = p + "%";
      },
    });
    hasilTerakhir = { baris: hasil.baris, skenario: skenario, ukuran: u.angka, algo: algo, ulangi: ulangi };
    tampilHasil(hasilTerakhir);
    simpanRiwayat(hasilTerakhir);
  } catch (e) {
    tampilPesan("pesanB", "error", "Terjadi kesalahan saat mengukur", e.message || String(e));
  } finally {
    setSibuk(false);
  }
}

/* ---------- Menampilkan hasil ---------- */
function tampilHasil(h) {
  const wadah = $("hasilB");
  wadah.classList.remove("hidden");
  wadah.classList.remove("fade-in");
  void wadah.offsetWidth; // memicu ulang animasi
  wadah.classList.add("fade-in");

  $("metaHasil").textContent =
    "Skenario: " + NAMA_SKENARIO[h.skenario] + " · Algoritma: " +
    h.algo.map((a) => Benchmark.NAMA[a]).join(", ") + " · Rata-rata dari " + h.ulangi + " putaran ukur";

  renderKartu(h.baris);
  renderTabel(h.baris);
  renderGrafik(h.baris);
  buatIkon();
}

function renderKartu(baris) {
  const ref = baris.slice().reverse().find((r) => r.iteratifMs != null && r.rekursifMs != null);
  if (ref) {
    $("statIter").textContent = fmtMs(ref.iteratifMs) + " ms";
    $("ketIter").textContent = "pada n = " + ref.n;
    $("statRek").textContent = fmtMs(ref.rekursifMs) + " ms";
    $("ketRek").textContent = "pada n = " + ref.n;
    const rasio = ref.rekursifMs / ref.iteratifMs;
    $("statRasio").textContent = (rasio >= 10 ? rasio.toFixed(0) : rasio.toFixed(1)) + "×";
    $("ketRasio").textContent = rasio >= 1 ? "dibanding rekursif murni (n = " + ref.n + ")" : "rekursif murni lebih cepat di n = " + ref.n;
  } else {
    ["statIter", "statRek", "statRasio"].forEach((id) => ($(id).textContent = "—"));
    $("ketIter").textContent = "Pilih iteratif dan rekursif murni";
    $("ketRek").textContent = "dan pastikan n masih dalam batas";
    $("ketRasio").textContent = "untuk melihat perbandingan";
  }
}

function sel(v, kelas) {
  return '<td class="px-3 py-2.5 text-right tabular-nums ' + kelas + '">' + fmtMs(v) + "</td>";
}

function renderTabel(baris) {
  const kunci = ["iteratifMs", "rekursifMs", "memoMs"];
  $("tabelBody").innerHTML = baris.map((r) => {
    const ada = kunci.map((k) => r[k]).filter((v) => v != null);
    const min = Math.min.apply(null, ada);
    const max = Math.max.apply(null, ada);
    const bandingkan = ada.length >= 2 && max > min;
    const kelas = (v) => {
      if (v == null || !bandingkan) return "";
      if (v === min) return "text-good font-semibold bg-good/10";
      if (v === max) return "text-bad font-semibold bg-bad/10";
      return "";
    };
    const sama = r.sama
      ? '<span class="text-good font-semibold">✓ Ya</span>'
      : '<span class="text-bad font-semibold">✗ Tidak</span>';
    return (
      '<tr class="border-b border-line last:border-0">' +
      '<td class="px-3 py-2.5 text-right font-semibold tabular-nums">' + r.n + "</td>" +
      sel(r.iteratifMs, kelas(r.iteratifMs)) + sel(r.rekursifMs, kelas(r.rekursifMs)) + sel(r.memoMs, kelas(r.memoMs)) +
      '<td class="px-3 py-2.5 text-right tabular-nums">' + r.lcs + "</td>" +
      '<td class="px-3 py-2.5 text-center">' + sama + "</td>" +
      '<td class="px-3 py-2.5 text-xs text-muted min-w-[14rem]">' + esc(r.catatan) + "</td></tr>"
    );
  }).join("");
}

/* ---------- Grafik (Chart.js) ---------- */
// Mengubah variabel CSS "79 70 229" menjadi warna "rgba(79, 70, 229, alpha)"
function warnaCss(nama, alpha) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(nama).trim().split(/\s+/);
  return "rgba(" + v.join(", ") + ", " + (alpha == null ? 1 : alpha) + ")";
}

function renderGrafik(baris) {
  const log = $("chkLog").checked;
  const def = [
    ["iteratifMs", "Iteratif O(n·m)", "--c-iter"],
    ["rekursifMs", "Rekursif murni", "--c-rek"],
    ["memoMs", "Rekursif + memoization", "--c-memo"],
  ];
  const datasets = def.map((d) => ({
    label: d[1],
    data: baris.filter((r) => r[d[0]] != null).map((r) => ({ x: r.n, y: Math.max(r[d[0]], 1e-6) })),
    borderColor: warnaCss(d[2], 1),
    backgroundColor: warnaCss(d[2], 0.15),
    borderWidth: 2.5, pointRadius: 4, pointHoverRadius: 6, tension: 0.2,
  })).filter((d) => d.data.length > 0);

  if (grafik) { grafik.destroy(); grafik = null; }
  $("pesanGrafik").textContent = datasets.length
    ? (log ? "Skala log: garis lurus naik pada sumbu Y log menandakan pertumbuhan eksponensial."
           : "Aktifkan skala logaritmik agar algoritma cepat dan lambat sama-sama terlihat.")
    : "Tidak ada data waktu untuk digambar.";
  if (!datasets.length) return;

  const teks = warnaCss("--muted", 1);
  const garis = warnaCss("--line", 1);
  grafik = new Chart($("canvasGrafik"), {
    type: "line",
    data: { datasets: datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "nearest", axis: "x", intersect: false },
      plugins: {
        legend: { position: "top", labels: { color: warnaCss("--ink", 1), usePointStyle: true, font: { family: "Plus Jakarta Sans", weight: "600" } } },
        tooltip: {
          callbacks: {
            title: (items) => "n = " + items[0].parsed.x,
            label: (c) => " " + c.dataset.label + ": " + fmtMs(c.parsed.y) + " ms",
          },
        },
      },
      scales: {
        x: {
          type: "linear",
          title: { display: true, text: "Ukuran input (n = jumlah soal)", color: teks, font: { weight: "600" } },
          ticks: { color: teks, precision: 0 }, grid: { color: garis },
        },
        y: {
          type: log ? "logarithmic" : "linear",
          title: { display: true, text: "Waktu rata-rata (ms)" + (log ? ", skala log" : ""), color: teks, font: { weight: "600" } },
          ticks: { color: teks, callback: (v) => fmtMs(Number(v)) }, grid: { color: garis },
        },
      },
    },
  });
}

function renderUlangGrafik() {
  if (hasilTerakhir) renderGrafik(hasilTerakhir.baris);
}

/* ---------- Unduh CSV ---------- */
function csvSel(v) {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function unduhCsv() {
  if (!hasilTerakhir) return;
  const kepala = ["n", "iteratif_ms", "rekursif_ms", "memo_ms", "lcs", "hasil_sama", "catatan", "skenario"];
  const isi = hasilTerakhir.baris.map((r) =>
    [r.n, r.iteratifMs, r.rekursifMs, r.memoMs, r.lcs, r.sama ? "ya" : "tidak", r.catatan, hasilTerakhir.skenario]
      .map(csvSel).join(",")
  );
  const teks = "\uFEFF" + [kepala.join(",")].concat(isi).join("\r\n");
  const url = URL.createObjectURL(new Blob([teks], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "hasil-benchmark-" + hasilTerakhir.skenario + ".csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ---------- Riwayat (localStorage) ---------- */
function bacaRiwayat() {
  try { return JSON.parse(localStorage.getItem(KUNCI_RIWAYAT) || "[]"); } catch (e) { return []; }
}

function simpanRiwayat(h) {
  const daftar = bacaRiwayat();
  daftar.unshift({
    waktu: new Date().toLocaleString("id-ID"),
    skenario: h.skenario, ukuran: h.ukuran, algo: h.algo, ulangi: h.ulangi, baris: h.baris,
  });
  try { localStorage.setItem(KUNCI_RIWAYAT, JSON.stringify(daftar.slice(0, 10))); } catch (e) {}
  renderRiwayat();
}

function renderRiwayat() {
  const daftar = bacaRiwayat();
  $("daftarRiwayat").innerHTML = daftar.length
    ? daftar.map((r, i) =>
        '<li class="flex flex-wrap items-center justify-between gap-2 py-3">' +
        "<div><p class=\"font-semibold\">" + esc(r.waktu) + " · " + NAMA_SKENARIO[r.skenario] + "</p>" +
        '<p class="text-muted">n = ' + esc(r.ukuran.join(", ")) + " · " + r.algo.map((a) => Benchmark.NAMA[a]).join(", ") + "</p></div>" +
        '<button type="button" class="btn btn-sekunder !py-1.5 !px-3 !text-sm" data-riwayat="' + i + '">Tampilkan</button></li>'
      ).join("")
    : '<li class="py-3 text-muted">Belum ada riwayat. Jalankan benchmark terlebih dahulu.</li>';
}

/* ---------- Pasang pendengar bagian B ---------- */
document.addEventListener("DOMContentLoaded", () => {
  $("btnJalankan").addEventListener("click", klikJalankan);
  $("btnCsv").addEventListener("click", unduhCsv);
  $("chkLog").addEventListener("change", renderUlangGrafik);
  document.querySelectorAll("[data-preset]").forEach((tombol) =>
    tombol.addEventListener("click", () => { $("inputUkuran").value = tombol.dataset.preset; })
  );
  $("daftarRiwayat").addEventListener("click", (e) => {
    const tombol = e.target.closest("[data-riwayat]");
    if (!tombol) return;
    const r = bacaRiwayat()[parseInt(tombol.dataset.riwayat, 10)];
    if (!r) return;
    hasilTerakhir = { baris: r.baris, skenario: r.skenario, ukuran: r.ukuran, algo: r.algo, ulangi: r.ulangi };
    tampilHasil(hasilTerakhir);
    $("benchmark").scrollIntoView({ behavior: "smooth" });
  });
  $("btnHapusRiwayat").addEventListener("click", () => {
    try { localStorage.removeItem(KUNCI_RIWAYAT); } catch (e) {}
    renderRiwayat();
  });
  renderRiwayat();
});

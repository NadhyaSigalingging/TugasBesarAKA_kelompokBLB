const Benchmark = (function () {
  "use strict";

  const BATAS = {
    PANGGILAN_REKURSIF: 40000000, 
    REKURSIF_LAIN: 25,            
    REKURSIF_TERBAIK: 2000,       
    UKURAN_MAKS: 3000,            
  };

  const NAMA = {
    iteratif: "Iteratif",
    rekursif: "Rekursif murni",
    memo: "Rekursif + memoization",
  };

 
  function tunda() {
    return new Promise(function (selesai) { setTimeout(selesai, 0); });
  }

  function ukurWaktu(fn, ulangi) {
    let t0 = performance.now();
    fn();
    const t1 = performance.now() - t0;
    if (t1 > 300) return t1; 

    const dalam = Math.max(1, Math.min(20000, Math.ceil(2 / Math.max(t1, 0.0005))));
    let total = 0;
    for (let k = 0; k < ulangi; k++) {
      const mulai = performance.now();
      for (let q = 0; q < dalam; q++) fn();
      total += (performance.now() - mulai) / dalam;
    }
    return total / ulangi;
  }

  function pesanError(nama, e) {
    if (e && e.kode === "BATAS_PANGGILAN") {
      return NAMA[nama] + " dihentikan: melebihi " + (BATAS.PANGGILAN_REKURSIF / 1000000) + " juta panggilan (terlalu lambat)";
    }
    if (e && e.kode === "BATAS_MEMO") {
      return NAMA[nama] + " dilewati: n + m > " + Algoritma.BATAS_MEMO + " (risiko stack overflow)";
    }
    if (e instanceof RangeError || (e && e.kode === "STACK_OVERFLOW")) {
      return NAMA[nama] + ": stack overflow (rekursi terlalu dalam)";
    }
    return NAMA[nama] + ": " + (e && e.message ? e.message : "kesalahan tidak dikenal");
  }

  async function jalankan(opsi) {
    const urutan = ["iteratif", "rekursif", "memo"].filter(function (x) {
      return opsi.algoritma.indexOf(x) !== -1;
    });
    const ulangi = opsi.ulangi || 5;
    const seed = opsi.seed != null ? opsi.seed : 42;
    const skenario = opsi.skenario || "acak";
    const total = opsi.ukuran.length * urutan.length;
    let selesai = 0;
    const baris = [];

    for (const n of opsi.ukuran) {
      const kasus = Simulasi.buatKasus(skenario, n, opsi.siswa1, opsi.siswa2, seed + n);
      const a = kasus.a;
      const b = kasus.b;
      const acuan = Algoritma.lcsIteratif(a, b); // nilai pembanding (tidak diukur)

      const fungsi = {
        iteratif: function () { return Algoritma.lcsIteratif(a, b); },
        rekursif: function () { return Algoritma.lcsRekursif(a, b, { batasPanggilan: BATAS.PANGGILAN_REKURSIF }); },
        memo: function () { return Algoritma.lcsMemo(a, b); },
      };

      const row = { n: n, iteratifMs: null, rekursifMs: null, memoMs: null, lcs: acuan, sama: true, catatan: "" };
      const catatan = [];

      for (const nama of urutan) {
        await tunda();
        try {
          if (nama === "rekursif") {
            const maks = skenario === "terbaik" ? BATAS.REKURSIF_TERBAIK : BATAS.REKURSIF_LAIN;
            if (n > maks) {
              catatan.push("Rekursif murni dilewati (n > " + maks + ", terlalu lambat/dalam)");
              continue;
            }
          }
          const nilai = fungsi[nama]();          
          if (nilai !== acuan) row.sama = false;
          row[nama + "Ms"] = ukurWaktu(fungsi[nama], ulangi);
        } catch (e) {
          catatan.push(pesanError(nama, e));
        } finally {
          selesai++;
          if (opsi.onProgress) opsi.onProgress(selesai, total);
        }
      }
      row.catatan = catatan.join("; ");
      baris.push(row);
    }
    return { baris: baris };
  }

  return { BATAS: BATAS, NAMA: NAMA, jalankan: jalankan };
})();
const Simulasi = (function (){
    "use strict";

    const HURUF = ["A", "B", "C", "D"];

    function buatRandom(seed){
        let a = seed >> 0;
        return function () {
            a = (a + 0x6d2b79f5) >>> 0;
            let t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function bagian(n) {
    const k = Math.floor(n / 3);
    return { k1: k, k2: 2 * k };
  }

  function buatKunci(n, seed) {
    const r = buatRandom(seed);
    let s = "";
    for (let i = 0; i < n; i++) s += HURUF[Math.floor(r() * 4)];
    return s;
  }

  function skorSoal(i, n, siswa) {
    const b = bagian(n);
    if (i < b.k1) return siswa.math;
    if (i < b.k2) return siswa.reading;
    return siswa.writing;
  }

  function buatPola(kunci, siswa, seed) {
    const n = kunci.length;
    const r = buatRandom(seed);
    let s = "";
    for (let i = 0; i < n; i++) {
      const peluangBenar = skorSoal(i, n, siswa) / 100;
      if (r() < peluangBenar) {
        s += kunci[i];
      } else {
        const salah = HURUF.filter(function (h) { return h !== kunci[i]; });
        s += salah[Math.floor(r() * 3)];
      }
    }
    return s;
  }

  function buatKasus(skenario, n, siswa1, siswa2, seed) {
    if (skenario === "terbaik") {
      const k = buatKunci(n, seed);
      return { a: k, b: k };
    }
    if (skenario === "terburuk") {
      return { a: "A".repeat(n), b: "B".repeat(n) };
    }
    const kunci = buatKunci(n, seed); // kunci sama untuk semua siswa
    const id1 = siswa1.nomor != null ? siswa1.nomor : 1;
    const id2 = siswa2.nomor != null ? siswa2.nomor : 2;
    return {
      a: buatPola(kunci, siswa1, seed * 1000003 + id1 * 7919),
      b: buatPola(kunci, siswa2, seed * 1000003 + id2 * 7919),
    };
  }

   function hitungKemiripan(panjangLcs, n) {
    if (!n) return 0;
    return Math.round((panjangLcs / n) * 10000) / 100;
  }

  return {
    bagian: bagian,
    buatKunci: buatKunci,
    buatPola: buatPola,
    buatKasus: buatKasus,
    hitungKemiripan: hitungKemiripan,
  };

})  ();
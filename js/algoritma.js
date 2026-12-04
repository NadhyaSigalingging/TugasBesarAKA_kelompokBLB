/* =====================================================================
   js/algoritma.js  (milik Orang A)
   Tiga versi Longest Common Subsequence (LCS):
   1. lcsIteratif : DP bottom-up dengan tabel           -> O(n*m)
   2. lcsRekursif : rekursif murni (naif)               -> eksponensial
   3. lcsMemo     : rekursif + memoization              -> O(n*m)
   Ditambah lcsDetail : mengembalikan isi subsequence + posisinya
   (dipakai Orang B untuk highlight huruf yang termasuk LCS).
   ===================================================================== */

const Algoritma = (function () {
  "use strict";

  // Batas aman untuk versi memo: kedalaman rekursi maksimal = n + m.
  // Browser punya batas tumpukan (stack); terlalu dalam -> RangeError.
  const BATAS_MEMO = 5000;

  // Membuat error dengan "kode" supaya mudah dikenali oleh benchmark/UI.
  function buatError(kode, pesan) {
    const e = new Error(pesan);
    e.kode = kode;
    return e;
  }

  // Membangun tabel DP. dp[i][j] = panjang LCS dari a[0..i-1] dan b[0..j-1].
  function bangunTabel(a, b) {
    const n = a.length;
    const m = b.length;
    const dp = [];
    for (let i = 0; i <= n; i++) dp.push(new Int32Array(m + 1)); // awalnya 0 semua
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        if (a[i - 1] === b[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1; // huruf sama: perpanjang diagonal
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); // ambil yang terbesar
        }
      }
    }
    return dp;
  }
  // ---------- 1. ITERATIF (DP bottom-up) : waktu O(n*m) ----------
  // Hanya menyimpan 2 baris tabel (baris sebelumnya + baris sekarang),
  // karena sel dp[i][j] hanya butuh baris i-1 dan i. Memori O(m), bukan O(n*m),
  // sehingga n = 10000 aman. Jumlah sel yang dihitung tetap n*m.
  function lcsIteratif(a, b) {
    a = String(a);
    b = String(b);
    const n = a.length;
    const m = b.length;
    let prev = new Int32Array(m + 1);
    let curr = new Int32Array(m + 1);
    for (let i = 1; i <= n; i++) {
      const ai = a.charCodeAt(i - 1);
      curr[0] = 0;
      for (let j = 1; j <= m; j++) {
        if (ai === b.charCodeAt(j - 1)) {
          curr[j] = prev[j - 1] + 1;                       // huruf sama: perpanjang diagonal
        } else {
          curr[j] = prev[j] > curr[j - 1] ? prev[j] : curr[j - 1]; // ambil yang terbesar
        }
      }
      const tukar = prev; prev = curr; curr = tukar;       // baris sekarang jadi "sebelumnya"
    }
    return prev[m];
  }

  // ---------- 2. REKURSIF MURNI (naif) : eksponensial ----------
  // opsi.batasPanggilan (opsional): jika jumlah panggilan fungsi melebihi batas,
  // lempar error berkode "BATAS_PANGGILAN" agar browser tidak hang.
  function lcsRekursif(a, b, opsi) {
    a = String(a);
    b = String(b);
    const batas = opsi && opsi.batasPanggilan ? opsi.batasPanggilan : Infinity;
    let panggilan = 0;

    function r(i, j) {
      panggilan++;
      if (panggilan > batas) {
        throw buatError(
          "BATAS_PANGGILAN",
          "Rekursif murni dihentikan: jumlah panggilan melebihi batas (" + batas + ")."
        );
      }
      if (i === 0 || j === 0) return 0; // kasus dasar
      if (a[i - 1] === b[j - 1]) return 1 + r(i - 1, j - 1);
      const x = r(i - 1, j); // buang huruf terakhir a
      const y = r(i, j - 1); // buang huruf terakhir b
      return x > y ? x : y;
    }

    return r(a.length, b.length);
  }

  // ---------- 3. REKURSIF + MEMOIZATION : O(n*m) ----------
  function lcsMemo(a, b) {
    a = String(a);
    b = String(b);
    const n = a.length;
    const m = b.length;

    if (n + m > BATAS_MEMO) {
      throw buatError(
        "BATAS_MEMO",
        "Ukuran terlalu besar untuk rekursi (n + m > " + BATAS_MEMO +
          "). Browser bisa kehabisan stack. Gunakan versi iteratif."
      );
    }

    // memo[i][j] = -1 artinya "belum dihitung"
    const memo = [];
    for (let i = 0; i <= n; i++) memo.push(new Int32Array(m + 1).fill(-1));

    function r(i, j) {
      if (i === 0 || j === 0) return 0;
      if (memo[i][j] !== -1) return memo[i][j]; // sudah pernah dihitung -> pakai lagi
      let hasil;
      if (a[i - 1] === b[j - 1]) {
        hasil = 1 + r(i - 1, j - 1);
      } else {
        hasil = Math.max(r(i - 1, j), r(i, j - 1));
      }
      memo[i][j] = hasil; // simpan
      return hasil;
    }

    try {
      return r(n, m);
    } catch (e) {
      if (e instanceof RangeError) {
        throw buatError(
          "STACK_OVERFLOW",
          "Rekursi terlalu dalam (stack overflow). Kurangi ukuran input."
        );
      }
      throw e;
    }
  }

  // ---------- DETAIL: isi subsequence + posisinya ----------
  // Telusuri tabel DP dari pojok kanan bawah ke kiri atas (backtracking).
  // Hasil: { panjang, subsequence, posisiA, posisiB }  (posisi mulai dari 0)
  function lcsDetail(a, b) {
    a = String(a);
    b = String(b);
    const dp = bangunTabel(a, b);
    let i = a.length;
    let j = b.length;
    const huruf = [];
    const posisiA = [];
    const posisiB = [];

    while (i > 0 && j > 0) {
      if (a[i - 1] === b[j - 1]) {
        huruf.push(a[i - 1]);
        posisiA.push(i - 1);
        posisiB.push(j - 1);
        i--;
        j--;
      } else if (dp[i - 1][j] >= dp[i][j - 1]) {
        i--;
      } else {
        j--;
      }
    }

    // Hasil terkumpul dari belakang, jadi dibalik.
    huruf.reverse();
    posisiA.reverse();
    posisiB.reverse();

    return {
      panjang: huruf.length,
      subsequence: huruf.join(""),
      posisiA: posisiA,
      posisiB: posisiB,
    };
  }

  // Objek yang bisa dipakai file lain (sesuai kontrak).
  return {
    BATAS_MEMO: BATAS_MEMO,
    lcsIteratif: lcsIteratif,
    lcsRekursif: lcsRekursif,
    lcsMemo: lcsMemo,
    lcsDetail: lcsDetail,
  };
})();
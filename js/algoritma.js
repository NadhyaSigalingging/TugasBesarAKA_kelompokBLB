
const Algoritma = (function () {
  "use strict";

 
  const BATAS_MEMO = 5000;

  function buatError(kode, pesan) {
    const e = new Error(pesan);
    e.kode = kode;
    return e;
  }

  function bangunTabel(a, b) {
    const n = a.length;
    const m = b.length;
    const dp = [];
    for (let i = 0; i <= n; i++) dp.push(new Int32Array(m + 1)); 
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        if (a[i - 1] === b[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1; 
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); 
        }
      }
    }
    return dp;
  }
 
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
          curr[j] = prev[j - 1] + 1;                      
        } else {
          curr[j] = prev[j] > curr[j - 1] ? prev[j] : curr[j - 1]; 
        }
      }
      const tukar = prev; prev = curr; curr = tukar;       
    }
    return prev[m];
  }
 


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
      const x = r(i - 1, j); 
      const y = r(i, j - 1); 
    }

    return r(a.length, b.length);
  }

  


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

 
    const memo = [];
    for (let i = 0; i <= n; i++) memo.push(new Int32Array(m + 1).fill(-1));

    function r(i, j) {
      if (i === 0 || j === 0) return 0;
      if (memo[i][j] !== -1) return memo[i][j]; 
      let hasil;
      if (a[i - 1] === b[j - 1]) {
        hasil = 1 + r(i - 1, j - 1);
      } else {
        hasil = Math.max(r(i - 1, j), r(i, j - 1));
      }
      memo[i][j] = hasil; 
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

  return {
    BATAS_MEMO: BATAS_MEMO,
    lcsIteratif: lcsIteratif,
    lcsRekursif: lcsRekursif,
    lcsMemo: lcsMemo,
    lcsDetail: lcsDetail,
  };
})();
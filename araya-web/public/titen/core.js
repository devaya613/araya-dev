window.App = {};
;
/* Mesin prediksi stunting — LSTM 1 lapis, dijalankan di peramban.
 * Ditulis supaya hasilnya sama persis dengan PyTorch pada paket model yang
 * sama. Tidak memakai pustaka apa pun.
 *
 * Urutan gerbang LSTM mengikuti PyTorch: i, f, g, o. */

(function (akar) {
  'use strict';

  function keFloat32(b64) {
    var bin;
    if (typeof atob === 'function') {
      var s = atob(b64), n = s.length, u = new Uint8Array(n);
      for (var i = 0; i < n; i++) u[i] = s.charCodeAt(i);
      bin = u;
    } else {
      bin = new Uint8Array(Buffer.from(b64, 'base64'));
    }
    return new Float32Array(bin.buffer, bin.byteOffset, bin.byteLength / 4);
  }

  function sig(x) { return 1 / (1 + Math.exp(-x)); }

  function muatModel(j) {
    var b = {};
    Object.keys(j.bobot).forEach(function (k) {
      b[k] = { bentuk: j.bobot[k].bentuk, data: keFloat32(j.bobot[k].data) };
    });
    return {
      nama: j.nama, versi: j.versi, sidik: j.sidik,
      ambang: j.ambang_operasi, arsitektur: j.arsitektur,
      penskala: j.penskala, nama_statis: j.nama_statis, b: b,
      NL: j.arsitektur.NL, AF: j.arsitektur.AF
    };
  }

  /* y = W x + b ; W bentuk [keluar, masuk] */
  function linear(W, bias, x, keluar, masuk) {
    var y = new Float32Array(keluar);
    for (var o = 0; o < keluar; o++) {
      var s = bias ? bias[o] : 0, baris = o * masuk;
      for (var i = 0; i < masuk; i++) s += W[baris + i] * x[i];
      y[o] = s;
    }
    return y;
  }

  var AKTIVASI = {
    tanh: Math.tanh,
    relu: function (v) { return v > 0 ? v : 0; },
    sigmoid: sig
  };

  /* deret: 3 langkah x 6 fitur, sudah diskalakan
     statis: 26 angka, sudah diskalakan */
  function jalan(m, deret, statis) {
    var H = m.NL, nf = deret[0].length;
    var Wih = m.b['lstm.weight_ih_l0'].data, Whh = m.b['lstm.weight_hh_l0'].data;
    var bih = m.b['lstm.bias_ih_l0'].data, bhh = m.b['lstm.bias_hh_l0'].data;
    var h = new Float32Array(H), c = new Float32Array(H);

    for (var t = 0; t < deret.length; t++) {
      var x = deret[t];
      var gx = linear(Wih, bih, x, 4 * H, nf);
      var gh = linear(Whh, bhh, h, 4 * H, H);
      for (var k = 0; k < H; k++) {
        var i = sig(gx[k] + gh[k]);
        var f = sig(gx[H + k] + gh[H + k]);
        var g = Math.tanh(gx[2 * H + k] + gh[2 * H + k]);
        var o = sig(gx[3 * H + k] + gh[3 * H + k]);
        c[k] = f * c[k] + i * g;
        h[k] = o * Math.tanh(c[k]);
      }
    }

    var gab = new Float32Array(H + statis.length);
    gab.set(h, 0); gab.set(statis, H);

    var K1 = m.b['kepala.1.weight'], K1b = m.b['kepala.1.bias'].data;
    var K4 = m.b['kepala.4.weight'], K4b = m.b['kepala.4.bias'].data;
    var a = linear(K1.data, K1b, gab, K1.bentuk[0], K1.bentuk[1]);
    var akt = AKTIVASI[m.AF] || Math.tanh;
    for (var q = 0; q < a.length; q++) a[q] = akt(a[q]);
    var z = linear(K4.data, K4b, a, K4.bentuk[0], K4.bentuk[1]);
    return sig(z[0]);
  }

  /* Skalakan lalu jalankan. deretMentah: 3x6 angka; statisMentah: 26 angka,
     null/undefined/NaN diisi median data latih. */
  function prediksi(m, deretMentah, statisMentah) {
    var p = m.penskala;
    var deret = deretMentah.map(function (t) {
      return t.map(function (v, i) {
        return (Number(v) - p.rerata_deret[i]) / p.simpangan_deret[i];
      });
    });
    var statis = statisMentah.map(function (v, i) {
      var x = (v === null || v === undefined || Number.isNaN(Number(v)))
        ? p.median_statis[i] : Number(v);
      return (x - p.rerata_statis[i]) / p.simpangan_statis[i];
    });
    var peluang = jalan(m, deret, statis);
    return { peluang: peluang, ambang: m.ambang, positif: peluang >= m.ambang };
  }

  /* Empat kategori dari ambang operasi — KF-05 pada SKPL v2. */
  function kategori(peluang, tau) {
    if (peluang < 0.5 * tau) return { kunci: 'rendah', label: 'Rendah' };
    if (peluang < tau) return { kunci: 'sedang', label: 'Sedang' };
    if (peluang < tau + (1 - tau) / 2) return { kunci: 'tinggi', label: 'Tinggi' };
    return { kunci: 'sangat', label: 'Sangat tinggi' };
  }

  akar.Mesin = { muatModel: muatModel, prediksi: prediksi, jalan: jalan, kategori: kategori };
})(typeof module !== 'undefined' && module.exports ? module.exports : (window.App = window.App || {}));

;

window.App.MODEL = {"nama":"ga","versi":"2026.09.25","sidik":"sha256:0649994ff2611cd704f3d59b4908a67a2b1f3e6c780d05ac0a34a1f9e1bf6d0a","ambang_operasi":0.8021645164489747,"arsitektur":{"HL":1,"NL":16,"AF":"tanh","DO":0.3,"OP":"rmsprop","LR":0.001},"penskala":{"median_statis":[0.0,9.0,3.0999999046325684,1.0,2.0,1.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.0,0.0,1.0,1.0],"rerata_deret":[11.523911476135254,71.56632995605469,8.564180374145508,-0.7242742776870728,-0.4297524392604828,0.16002361476421356],"simpangan_deret":[5.252849578857422,7.188043594360352,1.8110718727111816,1.4030519723892212,1.100644588470459,0.3666389584541321],"rerata_statis":[0.4991142749786377,8.49645709991455,3.120661497116089,0.794065535068512,2.056244373321533,0.865367591381073,0.27147918939590454,1.0757306814193726,0.4273693561553955,0.48715677857398987,0.008414526470005512,0.3060230314731598,0.2559787333011627,0.3348095715045929,0.3286093771457672,0.3060230314731598,0.2736935317516327,0.15234720706939697,0.3215234577655792,0.29052257537841797,0.2604074478149414,0.19796280562877655,3.0279006958007812,0.05447298660874367,0.7311780452728271,0.9495128393173218],"simpangan_statis":[0.5000013113021851,4.675873756408691,0.3703005611896515,0.40438780188560486,1.0330777168273926,0.34133180975914,0.4447205364704132,1.598839282989502,0.4946977496147156,0.4998352527618408,0.09134277701377869,0.460839182138443,0.4364079535007477,0.4719198942184448,0.4697054624557495,0.4608393609523773,0.4458572566509247,0.35935887694358826,0.467056006193161,0.45400428771972656,0.4388555884361267,0.39846065640449524,3.8844645023345947,0.22694909572601318,0.443345844745636,0.21894671022891998]},"nama_statis":["gender_lk","umur_awal","berat_lahir","berat_lahir_ada","anak_ke","anak_ke_ada","imd","asi_eksklusif_bln","asi_ada","vit_a_agustus","vit_a_februari","bcg","hepatitis_b0","dpthb1","dpthb2","dpthb3","campak_mr","polio1","polio2","polio3","polio4","ipv","imunisasi_jumlah","imunisasi_lengkap","ada_catatan_gizi","wilayah_ada"],"bobot":{"lstm.weight_ih_l0":{"bentuk":[64,6],"data":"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"},"lstm.weight_hh_l0":{"bentuk":[64,16],"data":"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"},"lstm.bias_ih_l0":{"bentuk":[64],"data":"pcJvPY1Cbz4tnxg+TSeXPrUrJj5haqU9qyLVPewKerzfYJw+5Gs/PgfV3T20Jng+RGaVPvQAvD61J089b42FvegiTb23i0a+0tv1va5r5b0BsA2+EGzGvew9nT6oDaI9EMRcvcepNz7TCw2+Rtozu+n93z1utiU+hyWkvrqlVD00ewC+W39uO2MUAr73s2i+bCCAvq/u670fdSU+MQ0XPqaQkL6TJCK9FdALPgRFkL6fYsM9J1SEPlgErjxnrzi+6FGZPkGorT4/+t8+bwAaPr0Rmj2296c+68I9PsuCmr0z48Y+vckJPs4HjD5WlxA+7uToPoat0T5YUSQ+fbmAPg=="},"lstm.bias_hh_l0":{"bentuk":[64],"data":"HdI3PjxkyT5/fyi9EXOlPt/L4T1cuKM+X5BBPiLu1r1Xbt4+Kc+aPug7Q70y0k+8n940Psggtz13yyA+8VSTPsUiQb4hiVg+ErRCvjp5L77TKB++P980vhFmyL2Tz5K+WIOwvvCxITy7EXc+iDlEPrUrJj5Nt5i87cGVvaMdP76Tneg90LtnvkhaMD3LBOA8vDyFPYowED4Zeoi9np99PufSXj2vxF8+kXEpPukduz0hefs9c9EUPgZ9Kz7mnyO9CKPPPr+unD6Do8c+g+MGP3kttj5hcQA+Q1oUPmd0nD1WDQk/q9pHPoq0iD6vSKs+pkn0PTr6KT7moNY9lOQpPQ=="},"kepala.1.weight":{"bentuk":[32,42],"data":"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"},"kepala.1.bias":{"bentuk":[32],"data":"43SivHLi1Lytsm69llE8vs2dlrwz0qI9UCEHvRSMUL5JszK+4mCDvQQlo710js29TNyvvKoDnDyZFLI9+5V3vQ34ozxNaIg86Ts3Pglx2zxo2P48RwXYvdrdLLz/GyI+OEazvXF/5r0g22i9glIZPsU/Nj5D+Wo9WHRbPQOygbw="},"kepala.4.weight":{"bentuk":[1,32],"data":"O/Zhvrw5hb5quGm+px05PuYVMr4v3Tk+y9lFPlB1Kj7vPk4+1WdxPjtsXD51IFE+2FeAvmybML7xOCu+3bxePuvuRT6tTko+5CY9vv1+X776E1W+8SpiPmUZYr5RG2e+UEaIPi0aPz6nuu69nLtZvrzCN77/7F8+7HJxvu5kjT4="},"kepala.4.bias":{"bentuk":[1],"data":"q5XYPA=="}}};
window.App.LMS = {"haz_L":[[1.0,49.8842,0.03795],[1.0,54.7244,0.03557],[1.0,58.4249,0.03424],[1.0,61.4292,0.03328],[1.0,63.886,0.03257],[1.0,65.9026,0.03204],[1.0,67.6236,0.03165],[1.0,69.1645,0.03139],[1.0,70.5994,0.03124],[1.0,71.9687,0.03117],[1.0,73.2812,0.03118],[1.0,74.5388,0.03125],[1.0,75.7488,0.03137],[1.0,76.9186,0.03154],[1.0,78.0497,0.03174],[1.0,79.1458,0.03197],[1.0,80.2113,0.03222],[1.0,81.2487,0.0325],[1.0,82.2587,0.03279],[1.0,83.2418,0.0331],[1.0,84.1996,0.03342],[1.0,85.1348,0.03376],[1.0,86.0477,0.0341],[1.0,86.941,0.03445],[1.0,87.1161,0.03507]],"haz_P":[[1.0,49.1477,0.0379],[1.0,53.6872,0.0364],[1.0,57.0673,0.03568],[1.0,59.8029,0.0352],[1.0,62.0899,0.03486],[1.0,64.0301,0.03463],[1.0,65.7311,0.03448],[1.0,67.2873,0.03441],[1.0,68.7498,0.0344],[1.0,70.1435,0.03444],[1.0,71.4818,0.03452],[1.0,72.771,0.03464],[1.0,74.015,0.03479],[1.0,75.2176,0.03496],[1.0,76.3817,0.03514],[1.0,77.5099,0.03534],[1.0,78.6055,0.03555],[1.0,79.671,0.03576],[1.0,80.7079,0.03598],[1.0,81.7182,0.0362],[1.0,82.7036,0.03643],[1.0,83.6654,0.03666],[1.0,84.604,0.03688],[1.0,85.5202,0.03711],[1.0,85.7153,0.03764]],"waz_L":[[0.3487,3.3464,0.14602],[0.2297,4.4709,0.13395],[0.197,5.5675,0.12385],[0.1738,6.3762,0.11727],[0.1553,7.0023,0.11316],[0.1395,7.5105,0.1108],[0.1257,7.934,0.10958],[0.1134,8.297,0.10902],[0.1021,8.6151,0.10882],[0.0917,8.9014,0.10881],[0.082,9.1649,0.10891],[0.073,9.4122,0.10906],[0.0644,9.6479,0.10925],[0.0563,9.8749,0.10949],[0.0487,10.0953,0.10976],[0.0413,10.3108,0.11007],[0.0343,10.5228,0.11041],[0.0275,10.7319,0.11079],[0.0211,10.9385,0.11119],[0.0148,11.143,0.11164],[0.0087,11.3462,0.11211],[0.0029,11.5486,0.11261],[-0.0028,11.7504,0.11314],[-0.0083,11.9514,0.11369],[-0.0137,12.1515,0.11426]],"waz_P":[[0.3809,3.2322,0.14171],[0.1714,4.1873,0.13724],[0.0962,5.1282,0.13],[0.0402,5.8458,0.12619],[-0.005,6.4237,0.12402],[-0.043,6.8985,0.12274],[-0.0756,7.297,0.12204],[-0.1039,7.6422,0.12178],[-0.1288,7.9487,0.12181],[-0.1507,8.2254,0.12199],[-0.17,8.48,0.12223],[-0.1872,8.7192,0.12247],[-0.2024,8.9481,0.12268],[-0.2158,9.1699,0.12283],[-0.2278,9.387,0.12294],[-0.2384,9.6008,0.12299],[-0.2478,9.8124,0.12303],[-0.2562,10.0226,0.12306],[-0.2637,10.2315,0.12309],[-0.2703,10.4393,0.12315],[-0.2762,10.6464,0.12323],[-0.2815,10.8534,0.12335],[-0.2862,11.0608,0.1235],[-0.2903,11.2688,0.12369],[-0.2941,11.4775,0.1239]]};
;
/* Kohor posyandu — logika inti, tanpa tampilan.
 * Membaca berkas CSV penimbangan (satu baris = satu penimbangan), menyusun
 * jendela tiga penimbangan terakhir tiap anak, memeriksa syarat jendela,
 * lalu memprediksi dengan mesin yang sama dengan Panel 1 (App.Mesin).
 * Dapat dijalankan di peramban maupun Node (untuk pengujian). */

(function (akar) {
  'use strict';

  var IMUN = ['bcg', 'hepatitis_b0', 'dpthb1', 'dpthb2', 'dpthb3', 'campak_mr',
              'polio1', 'polio2', 'polio3', 'polio4', 'ipv'];
  var KOLOM_WAJIB = ['id_anak', 'jenis_kelamin', 'tinggi_cm', 'berat_kg'];
  var KOLOM_PILIHAN = ['umur_bulan', 'tanggal_lahir', 'tanggal_ukur', 'berat_lahir',
    'anak_ke', 'imd', 'asi_eksklusif_bln', 'vit_a_agustus', 'vit_a_februari'].concat(IMUN);

  /* ---------- CSV ---------- */
  function pisahBaris(teks) {
    var kepala = teks.split(/\r?\n/)[0] || '';
    var pemisah = (kepala.split(';').length > kepala.split(',').length) ? ';' : ',';
    var baris = [], sel = '', b = [], kutip = false;
    for (var i = 0; i < teks.length; i++) {
      var c = teks[i];
      if (kutip) {
        if (c === '"' && teks[i + 1] === '"') { sel += '"'; i++; }
        else if (c === '"') kutip = false;
        else sel += c;
      } else if (c === '"') kutip = true;
      else if (c === pemisah) { b.push(sel); sel = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && teks[i + 1] === '\n') i++;
        b.push(sel); sel = '';
        if (b.some(function (x) { return x.trim() !== ''; })) baris.push(b);
        b = [];
      } else sel += c;
    }
    b.push(sel);
    if (b.some(function (x) { return x.trim() !== ''; })) baris.push(b);
    return baris;
  }

  function bacaCSV(teks) {
    var b = pisahBaris(teks.replace(/^﻿/, ''));
    if (!b.length) return { galat: 'Berkas kosong.' };
    var kepala = b[0].map(function (h) { return h.trim().toLowerCase(); });
    var kurang = KOLOM_WAJIB.filter(function (k) { return kepala.indexOf(k) < 0; });
    var adaUmur = kepala.indexOf('umur_bulan') >= 0 ||
      (kepala.indexOf('tanggal_lahir') >= 0 && kepala.indexOf('tanggal_ukur') >= 0);
    if (!adaUmur) kurang.push('umur_bulan (atau tanggal_lahir + tanggal_ukur)');
    if (kurang.length) return { galat: 'Kolom wajib tidak ditemukan: ' + kurang.join(', ') + '.' };
    var baris = b.slice(1).map(function (r) {
      var o = {};
      kepala.forEach(function (h, i) { o[h] = (r[i] === undefined ? '' : String(r[i]).trim()); });
      return o;
    });
    return { kepala: kepala, baris: baris };
  }

  /* ---------- angka ---------- */
  function angka(s) {
    if (s === undefined || s === null) return null;
    var t = String(s).trim().replace(',', '.');
    if (t === '' || t === '-' || t.toLowerCase() === 'na') return null;
    var v = Number(t);
    return Number.isFinite(v) ? v : null;
  }
  function biner(s) {
    if (s === undefined || s === null) return null;
    var t = String(s).trim().toLowerCase();
    if (t === '') return null;
    if (['1', 'ya', 'y', 'true', 'sudah'].indexOf(t) >= 0) return 1;
    if (['0', 'tidak', 't', 'n', 'false', 'belum'].indexOf(t) >= 0) return 0;
    return null;
  }
  function umurDariTanggal(lahir, ukur) {
    var a = Date.parse(lahir), b = Date.parse(ukur);
    if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return null;
    return (b - a) / 86400000 / 30.4375;
  }

  /* ---------- z-score WHO (sama dengan Panel 1) ---------- */
  function buatZ(LMS) {
    function lms(indeks, sex, umur) {
      var t = LMS[indeks + '_' + sex];
      if (!t || umur < 0 || umur > 24) return null;
      var lo = Math.floor(umur), hi = Math.min(lo + 1, 24), f = umur - lo;
      var a = t[lo], b = t[hi];
      if (!a || !b) return null;
      return [0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * f; });
    }
    return function zscore(indeks, sex, umur, nilai, ekor) {
      var p = lms(indeks, sex, umur);
      if (!p || !(nilai > 0)) return null;
      var L = p[0], Mm = p[1], Ss = p[2];
      var z = L !== 0 ? (Math.pow(nilai / Mm, L) - 1) / (L * Ss) : Math.log(nilai / Mm) / Ss;
      if (ekor && Math.abs(z) > 3) {
        var sd = function (k) { return Mm * Math.pow(1 + L * Ss * k, 1 / L); };
        z = z > 3 ? 3 + (nilai - sd(3)) / (sd(3) - sd(2))
                  : -3 + (nilai - sd(-3)) / (sd(-2) - sd(-3));
      }
      return z;
    };
  }

  /* ---------- jendela: aturan yang sama dengan pembangunan dataset latih ----------
   * Enam jadwal bergulir: penimbangan di bulan s, s+3, s+6 (s = 0, 3, ..., 15),
   * masing-masing diambil pengukuran terdekat dalam toleransi ±1 bulan, prediksi
   * untuk bulan s+9 (paling lambat 24 bulan). Dipilih jadwal terakhir yang bulan
   * prediksinya masih di depan penimbangan terakhir anak. */
  var TOL = 1.0, MULAI = [15, 12, 9, 6, 3, 0];

  function ambil(kunj, t) {
    var c = kunj.filter(function (x) { return Math.abs(x.umur - t) <= TOL; });
    if (!c.length) return null;
    return c.reduce(function (a, b) { return Math.abs(b.umur - t) < Math.abs(a.umur - t) ? b : a; });
  }

  function pilihJendela(kunj) {
    var lengkap = kunj.filter(function (v) { return v.umur !== null && v.tinggi !== null && v.berat !== null; });
    if (lengkap.length < 3)
      return { tolak: [['KUNJUNGAN_KURANG', 'Baru ' + lengkap.length +
        ' penimbangan lengkap tercatat; dibutuhkan tiga.']] };
    var akhir = lengkap[lengkap.length - 1].umur;
    for (var i = 0; i < MULAI.length; i++) {
      var s = MULAI[i];
      if (s + 9 <= akhir) continue;                       // bulan prediksi sudah lewat
      var p = [s, s + 3, s + 6].map(function (t) { return ambil(lengkap, t); });
      if (p.every(Boolean)) return { s: s, k: p };
    }
    if (akhir >= 23) return { tolak: [['DI_LUAR_1000_HPK', 'Penimbangan terakhir pada umur ' +
      akhir.toFixed(1) + ' bulan. Model hanya memprediksi sampai umur 24 bulan (1000 HPK).']] };
    // Jelaskan jadwal terdekat yang belum lengkap.
    var sDekat = MULAI.filter(function (s) { return s + 9 > akhir; }).pop();
    var hilang = [sDekat, sDekat + 3, sDekat + 6].filter(function (t) { return !ambil(lengkap, t); });
    return { tolak: [['JENDELA_TIDAK_SESUAI', 'Belum ada penimbangan pada umur ' +
      hilang.map(function (t) { return t + '±1'; }).join(', ') + ' bulan untuk jadwal ' +
      sDekat + '–' + (sDekat + 3) + '–' + (sDekat + 6) + ' bulan.']] };
  }

  function periksa(k) {
    var g = [];
    for (var j = 0; j < 3; j++) {
      if (k[j].tinggi < 30 || k[j].tinggi > 110)
        g.push(['NILAI_DI_LUAR_BATAS', 'Tinggi ' + k[j].tinggi + ' cm di luar batas wajar.']);
      if (k[j].berat < 1 || k[j].berat > 30)
        g.push(['NILAI_DI_LUAR_BATAS', 'Berat ' + k[j].berat + ' kg di luar batas wajar.']);
      var hz = k[j].haz, wz = k[j].waz;
      if (hz === null || wz === null || hz < -6 || hz > 6 || wz < -6 || wz > 5)
        g.push(['NILAI_TIDAK_WAJAR', 'Penimbangan umur ' + k[j].umur.toFixed(1) + ' bulan: HAZ ' +
          (hz === null ? '—' : hz.toFixed(2)) + ', WAZ ' + (wz === null ? '—' : wz.toFixed(2)) +
          ' di luar batas kewajaran WHO. Periksa kembali tinggi/berat.']);
    }
    return g;
  }

  /* ---------- 26 atribut statis ---------- */
  function susunStatis(NAMA, sexKode, k, a) {
    var nilai = {};
    IMUN.forEach(function (n) { nilai[n] = a[n] === 1 ? 1 : 0; });
    var jml = IMUN.reduce(function (s, n) { return s + nilai[n]; }, 0);
    var lengkap = (nilai.bcg && nilai.hepatitis_b0 && nilai.dpthb1 &&
                   nilai.polio1 && nilai.campak_mr) ? 1 : 0;
    var bl = a.berat_lahir, ak = a.anak_ke, asib = a.asi_eksklusif_bln;
    nilai.gender_lk = sexKode === 'L' ? 1 : 0;
    // Umur awal = bulan jadwal penimbangan pertama (kelipatan 3), sama dengan dataset latih.
    nilai.umur_awal = Math.round(k[0].umur / 3) * 3;
    nilai.berat_lahir = bl;
    nilai.berat_lahir_ada = bl === null ? 0 : 1;
    nilai.anak_ke = ak;
    nilai.anak_ke_ada = ak === null ? 0 : 1;
    nilai.imd = a.imd === 1 ? 1 : 0;
    nilai.asi_eksklusif_bln = asib === null ? 0 : asib;
    nilai.asi_ada = (asib !== null && asib > 0) ? 1 : 0;
    nilai.vit_a_agustus = a.vit_a_agustus === 1 ? 1 : 0;
    nilai.vit_a_februari = a.vit_a_februari === 1 ? 1 : 0;
    nilai.imunisasi_jumlah = jml;
    nilai.imunisasi_lengkap = lengkap;
    nilai.ada_catatan_gizi = (jml > 0 || nilai.imd || nilai.asi_ada ||
                              nilai.vit_a_agustus || nilai.vit_a_februari) ? 1 : 0;
    nilai.wilayah_ada = 1;
    return NAMA.map(function (n) { return (n in nilai) ? nilai[n] : null; });
  }

  /* ---------- kohor ---------- */
  function kodeKelamin(s) {
    var t = String(s || '').trim().toUpperCase();
    if (t === 'L' || t === 'LAKI-LAKI' || t === 'LK' || t === '1' || t === 'M') return 'L';
    if (t === 'P' || t === 'PEREMPUAN' || t === 'PR' || t === '0' || t === 'F') return 'P';
    return null;
  }

  function hitungKohor(teksCSV, Mesin, M, LMS) {
    var csv = bacaCSV(teksCSV);
    if (csv.galat) return { galat: csv.galat };
    var zscore = buatZ(LMS);
    var urutan = [], per = {};
    csv.baris.forEach(function (r) {
      var id = r.id_anak;
      if (!id) return;
      if (!per[id]) { per[id] = []; urutan.push(id); }
      per[id].push(r);
    });
    if (!urutan.length) return { galat: 'Tidak ada baris dengan id_anak.' };

    var anak = urutan.map(function (id) {
      var rs = per[id];
      var sex = null, a = { berat_lahir: null, anak_ke: null, asi_eksklusif_bln: null };
      var biner1 = ['imd', 'vit_a_agustus', 'vit_a_februari'].concat(IMUN);
      biner1.forEach(function (n) { a[n] = null; });
      var kunj = [];
      rs.forEach(function (r) {
        if (!sex) sex = kodeKelamin(r.jenis_kelamin);
        if (a.berat_lahir === null) a.berat_lahir = angka(r.berat_lahir);
        if (a.anak_ke === null) a.anak_ke = angka(r.anak_ke);
        if (a.asi_eksklusif_bln === null) a.asi_eksklusif_bln = angka(r.asi_eksklusif_bln);
        biner1.forEach(function (n) { var v = biner(r[n]); if (v === 1 || a[n] === null) a[n] = v === null ? a[n] : v; });
        var u = angka(r.umur_bulan);
        if (u === null && r.tanggal_lahir && r.tanggal_ukur) u = umurDariTanggal(r.tanggal_lahir, r.tanggal_ukur);
        kunj.push({ umur: u, tinggi: angka(r.tinggi_cm), berat: angka(r.berat_kg) });
      });
      var hasil = { id: id, sex: sex, jumlahPenimbangan: kunj.length, atribut: a };
      if (!sex) {
        hasil.tolak = [['JENIS_KELAMIN', 'Jenis kelamin tidak terbaca (isi L atau P).']];
        return hasil;
      }
      // Urutkan menurut umur; penimbangan tanpa umur diletakkan di depan supaya tidak terpakai.
      kunj.sort(function (x, y) {
        if (x.umur === null) return -1;
        if (y.umur === null) return 1;
        return x.umur - y.umur;
      });
      kunj.forEach(function (v) {
        v.haz = (v.umur !== null && v.tinggi !== null) ? zscore('haz', sex, v.umur, v.tinggi, false) : null;
        v.waz = (v.umur !== null && v.berat !== null) ? zscore('waz', sex, v.umur, v.berat, true) : null;
      });
      hasil.semua = kunj;
      var akhir = kunj[kunj.length - 1];
      hasil.umurTerakhir = akhir ? akhir.umur : null;
      hasil.hazTerakhir = akhir ? akhir.haz : null;
      hasil.stuntingKini = (akhir && akhir.haz !== null) ? akhir.haz < -2 : null;
      var pj = pilihJendela(kunj);
      if (pj.tolak) { hasil.tolak = pj.tolak; return hasil; }
      var k = pj.k;
      hasil.jendela = k; hasil.jadwal = pj.s;
      var g = periksa(k);
      if (g.length) { hasil.tolak = g; return hasil; }
      var deret = k.map(function (v) {
        return [v.umur, v.tinggi, v.berat, v.haz, v.waz, v.haz < -2 ? 1 : 0];
      });
      var statis = susunStatis(M.nama_statis, sex, k, a);
      var r = Mesin.prediksi(M, deret, statis);
      hasil.peluang = r.peluang;
      hasil.positif = r.positif;
      hasil.kategori = Mesin.kategori(r.peluang, r.ambang);
      hasil.umurPrediksi = pj.s + 9;
      hasil.deret = deret; hasil.statis = statis;
      hasil.atributTercatat = ['berat_lahir', 'anak_ke', 'asi_eksklusif_bln', 'imd',
        'vit_a_agustus', 'vit_a_februari'].concat(IMUN)
        .filter(function (n) { return a[n] !== null; }).length;
      return hasil;
    });

    var bisa = anak.filter(function (x) { return !x.tolak; });
    var hitung = { rendah: 0, sedang: 0, tinggi: 0, sangat: 0 };
    bisa.forEach(function (x) { hitung[x.kategori.kunci]++; });
    return {
      anak: anak,
      ringkas: {
        total: anak.length,
        bisa: bisa.length,
        diAtasAmbang: bisa.filter(function (x) { return x.positif; }).length,
        stuntingKini: anak.filter(function (x) { return x.stuntingKini === true; }).length,
        tolak: anak.length - bisa.length,
        kategori: hitung,
        penimbangan: csv.baris.length
      }
    };
  }

  function keCSVRujukan(daftar) {
    var h = ['id_anak', 'jenis_kelamin', 'umur_terakhir_bulan', 'haz_terakhir',
             'peluang_stunting_3_bulan', 'kategori', 'di_atas_ambang'];
    var esc = function (s) { s = String(s); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    var baris = daftar.map(function (x) {
      return [x.id, x.sex, x.umurTerakhir === null ? '' : x.umurTerakhir.toFixed(1),
        x.hazTerakhir === null ? '' : x.hazTerakhir.toFixed(2),
        x.peluang === undefined ? '' : x.peluang.toFixed(4),
        x.kategori ? x.kategori.label : 'tidak dapat diprediksi',
        x.positif ? 'ya' : (x.peluang === undefined ? '' : 'tidak')].map(esc).join(',');
    });
    return [h.join(',')].concat(baris).join('\n') + '\n';
  }

  akar.Kohor = {
    bacaCSV: bacaCSV, hitungKohor: hitungKohor, periksa: periksa, pilihJendela: pilihJendela,
    susunStatis: susunStatis, buatZ: buatZ, keCSVRujukan: keCSVRujukan,
    KOLOM_WAJIB: KOLOM_WAJIB, KOLOM_PILIHAN: KOLOM_PILIHAN, IMUN: IMUN
  };
})(typeof module !== 'undefined' && module.exports ? module.exports : (window.App = window.App || {}));

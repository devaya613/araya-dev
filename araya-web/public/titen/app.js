(function () {
  'use strict';
  var LMS = App.LMS;
  var M = App.Mesin.muatModel(App.MODEL);
  var NAMA = M.nama_statis;

  var $ = function (id) { return document.getElementById(id); };
  var contohAktif = null;

  /* ---------- z-score WHO ---------- */
  function lms(indeks, sex, umur) {
    var t = LMS[indeks + '_' + sex];
    if (!t || umur < 0 || umur > 24) return null;
    var lo = Math.floor(umur), hi = Math.min(lo + 1, 24), f = umur - lo;
    var a = t[lo], b = t[hi];
    if (!a || !b) return null;
    return [0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * f; });
  }
  function zscore(indeks, sex, umur, nilai, ekor) {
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
  }

  /* ---------- baca borang ---------- */
  function ang(id) { var v = $(id).value; return v === '' ? null : Number(v); }
  function cek(k) { return $('c_' + k) && $('c_' + k).checked ? 1 : 0; }

  function bacaKunjungan() {
    var sex = $('sex').value, out = [];
    for (var i = 1; i <= 3; i++) {
      var u = ang('u' + i), t = ang('t' + i), b = ang('b' + i);
      var haz = (u !== null && t !== null) ? zscore('haz', sex, u, t, false) : null;
      var waz = (u !== null && b !== null) ? zscore('waz', sex, u, b, true) : null;
      out.push({ umur: u, tinggi: t, berat: b, haz: haz, waz: waz });
    }
    return out;
  }

  function tampilZ(k) {
    for (var i = 0; i < 3; i++) {
      var e = $('z' + (i + 1)), v = k[i];
      e.innerHTML = 'HAZ <b>' + (v.haz === null ? '—' : v.haz.toFixed(2)) +
                    '</b> · WAZ <b>' + (v.waz === null ? '—' : v.waz.toFixed(2)) + '</b>';
    }
  }

  /* ---------- pemeriksaan jendela (ADR-07) ---------- */
  function periksa(k) {
    var g = [];
    for (var i = 0; i < 3; i++) {
      var v = k[i];
      if (v.umur === null || v.tinggi === null || v.berat === null) {
        g.push(['KUNJUNGAN_KURANG', 'Penimbangan ke-' + (i + 1) + ' belum lengkap.']);
        return g;
      }
    }
    for (var j = 0; j < 3; j++) {
      if (k[j].umur > 24) g.push(['DI_LUAR_1000_HPK', 'Umur pada penimbangan ke-' + (j + 1) +
        ' adalah ' + k[j].umur.toFixed(1) + ' bulan, di luar 1000 HPK.']);
      if (k[j].tinggi < 30 || k[j].tinggi > 110)
        g.push(['NILAI_DI_LUAR_BATAS', 'Tinggi ' + k[j].tinggi + ' cm di luar batas wajar.']);
      if (k[j].berat < 1 || k[j].berat > 30)
        g.push(['NILAI_DI_LUAR_BATAS', 'Berat ' + k[j].berat + ' kg di luar batas wajar.']);
    }
    // Batas kewajaran WHO: HAZ di luar −6..6 atau WAZ di luar −6..5 dianggap salah ukur/salah catat.
    for (var w = 0; w < 3; w++) {
      var hz = k[w].haz, wz = k[w].waz;
      if (hz === null || wz === null || hz < -6 || hz > 6 || wz < -6 || wz > 5)
        g.push(['NILAI_TIDAK_WAJAR', 'Penimbangan ke-' + (w + 1) + ': HAZ ' + (hz === null ? '—' : hz.toFixed(2)) +
          ', WAZ ' + (wz === null ? '—' : wz.toFixed(2)) + ' di luar batas kewajaran WHO. Periksa kembali tinggi/berat.']);
    }
    // Jadwal sama dengan dataset latih: s, s+3, s+6 (s = 0, 3, ..., 15), toleransi ±1 bulan.
    var s = jadwal(k);
    if (s > 15) g.push(['DI_LUAR_1000_HPK', 'Penimbangan pertama pada umur ' + k[0].umur.toFixed(1) +
      ' bulan; prediksi akan jatuh sesudah umur 24 bulan.']);
    else for (var t = 0; t < 3; t++) {
      var ideal = s + 3 * t, d = k[t].umur - ideal;
      if (Math.abs(d) > 1) g.push(['JENDELA_TIDAK_SESUAI', 'Penimbangan ke-' + (t + 1) + ' pada umur ' +
        k[t].umur.toFixed(1) + ' bulan; jadwalnya ' + ideal + ' bulan (toleransi ±1).']);
    }
    return g;
  }
  function jadwal(k) { return Math.round(k[0].umur / 3) * 3; }

  /* ---------- susun 26 atribut statis ---------- */
  function statisDariBorang(k) {
    var imun = ['bcg','hepatitis_b0','dpthb1','dpthb2','dpthb3','campak_mr',
                'polio1','polio2','polio3','polio4','ipv'];
    var nilai = {};
    imun.forEach(function (n) { nilai[n] = cek(n); });
    var jml = imun.reduce(function (a, n) { return a + nilai[n]; }, 0);
    var lengkap = (nilai.bcg && nilai.hepatitis_b0 && nilai.dpthb1 &&
                   nilai.polio1 && nilai.campak_mr) ? 1 : 0;
    var bl = ang('bl'), ak = ang('ak'), asib = ang('asib');
    nilai.gender_lk = $('sex').value === 'L' ? 1 : 0;
    nilai.umur_awal = jadwal(k);                  // bulan jadwal, sama dengan dataset latih
    nilai.berat_lahir = bl;                       // null -> median
    nilai.berat_lahir_ada = bl === null ? 0 : 1;
    nilai.anak_ke = ak;
    nilai.anak_ke_ada = ak === null ? 0 : 1;
    nilai.imd = cek('imd');
    nilai.asi_eksklusif_bln = asib === null ? (cek('asi') ? null : 0) : asib;
    nilai.asi_ada = (cek('asi') || (asib !== null && asib > 0)) ? 1 : 0;
    nilai.vit_a_agustus = cek('vit_a_agustus');
    nilai.vit_a_februari = cek('vit_a_februari');
    nilai.imunisasi_jumlah = jml;
    nilai.imunisasi_lengkap = lengkap;
    nilai.ada_catatan_gizi = (jml > 0 || nilai.imd || nilai.asi_ada ||
                              nilai.vit_a_agustus || nilai.vit_a_februari) ? 1 : 0;
    nilai.wilayah_ada = 1;
    return NAMA.map(function (n) { return (n in nilai) ? nilai[n] : null; });
  }

  /* ---------- tampilkan ---------- */
  function bersihkanHasil() {
    $('hasil').hidden = true; $('tolak').hidden = true; $('tolak').innerHTML = '';
    $('banding').hidden = true; $('tag-contoh').hidden = !contohAktif;
  }

  function tampilTolak(g) {
    bersihkanHasil();
    $('sub').textContent = 'Jendela ini tidak memenuhi syarat, jadi tidak diprediksi.';
    var li = g.map(function (x) { return '<li><code>' + x[0] + '</code> ' + x[1] + '</li>'; }).join('');
    $('tolak').innerHTML = '<div class="tolak"><h3>Tidak dapat diprediksi</h3><ul>' + li +
      '</ul></div><p class="catat">Model tidak menebak pada jendela yang tidak sesuai. ' +
      'Menambal data yang hilang akan membuat angkanya tampak pasti padahal tidak.</p>';
    $('tolak').hidden = false;
  }

  function tampilHasil(r, k) {
    bersihkanHasil();
    var pct = r.peluang * 100;
    $('sub').textContent = 'Peluang anak berstatus stunting tiga bulan sesudah penimbangan ketiga.';
    $('p').textContent = pct.toFixed(1);
    var kat = App.Mesin.kategori(r.peluang, r.ambang);
    var e = $('kat'); e.className = 'kat k-' + kat.kunci; e.textContent = kat.label;
    $('pin').style.left = Math.min(100, Math.max(0, pct)).toFixed(2) + '%';
    $('kep').textContent = r.positif ? 'di atas ambang — perlu perhatian' : 'di bawah ambang';
    $('uprd').textContent = (jadwal(k) + 9) + ' bulan (jadwal ' + jadwal(k) + '–' + (jadwal(k) + 3) + '–' + (jadwal(k) + 6) + ')';
    $('jendela').textContent = k[0].umur.toFixed(1) + ' → ' + k[1].umur.toFixed(1) +
                               ' → ' + k[2].umur.toFixed(1) + ' bulan';
    $('hasil').hidden = false;

    if (contohAktif) {
      var b = $('banding');
      b.innerHTML = 'Contoh ini <b>' + (contohAktif.y ? 'memang' : 'tidak') +
        '</b> berstatus stunting pada kunjungan berikutnya. Nilai yang tercatat dari ' +
        'pelatihan PyTorch: <span class="num">' + contohAktif.p.toFixed(6) + '</span>.';
      b.hidden = false;
    }
  }

  /* ---------- peristiwa ---------- */
  function segarZ() { tampilZ(bacaKunjungan()); }
  ['sex','u1','t1','b1','u2','t2','b2','u3','t3','b3'].forEach(function (id) {
    $(id).addEventListener('input', function () { segarZ(); contohAktif = null; $('tag-contoh').hidden = true; });
  });

  $('hitung').addEventListener('click', function () {
    var k = bacaKunjungan();
    tampilZ(k);
    var g = periksa(k);
    if (g.length) return tampilTolak(g);
    var deret = k.map(function (v) {
      return [v.umur, v.tinggi, v.berat, v.haz, v.waz, v.haz < -2 ? 1 : 0];
    });
    tampilHasil(App.Mesin.prediksi(M, deret, statisDariBorang(k)), k);
  });

  $('kosong').addEventListener('click', function () {
    contohAktif = null;
    ['u1','t1','b1','u2','t2','b2','u3','t3','b3','bl','ak','asib'].forEach(function (id) { $(id).value = ''; });
    document.querySelectorAll('.chk input').forEach(function (c) { c.checked = false; });
    segarZ(); bersihkanHasil(); $('sub').textContent = 'Belum ada perhitungan.';
  });

  var putar = 0;
  $('contoh').addEventListener('click', function () {
    // Data rekaan, bukan data anak sungguhan.
    var c = [['L',[[12,73.5,9.0],[15,76.0,9.5],[18,78.5,10.0]]], ['P',[[12,70.0,7.8],[15,72.0,8.1],[18,74.0,8.5]]]][putar++ % 2];
    $('sex').value = c[0];
    c[1].forEach(function (v, i) { $('u'+(i+1)).value = v[0]; $('t'+(i+1)).value = v[1]; $('b'+(i+1)).value = v[2]; });
    $('hitung').click();
    $('tag-contoh').hidden = false;
  });

  segarZ();
})();

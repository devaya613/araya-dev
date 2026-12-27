(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var M = App.Mesin.muatModel(App.MODEL), daftar = [];
  function muat(teks, nama) {
    var r;
    try { r = App.Kohor.hitungKohor(teks, App.Mesin, M, App.LMS); } catch (e) { r = { galat: 'Berkas tidak dapat dibaca. Periksa apakah formatnya CSV.' }; }
    var b = $('tabel').tBodies[0]; b.textContent = '';
    $('tabel').hidden = $('unduh').hidden = !!r.galat;
    if (r.galat) { $('info').textContent = r.galat; return; }
    daftar = r.anak.slice().sort(function (x, y) { return (y.peluang === undefined ? -1 : y.peluang) - (x.peluang === undefined ? -1 : x.peluang); });
    var s = r.ringkas;
    $('info').textContent = nama + ': ' + s.total + ' anak, ' + s.bisa + ' dapat diprediksi, ' + s.diAtasAmbang + ' di atas ambang, ' + s.tolak + ' tidak dapat diprediksi.';
    daftar.forEach(function (x) {
      var tr = b.insertRow();
      [x.id, x.tolak ? '—' : (100 * x.peluang).toFixed(1) + '%', x.tolak ? 'Belum bisa' : x.kategori.label,
        x.tolak ? x.tolak.map(function (t) { return t[1]; }).join(' ') : (x.positif ? 'Di atas ambang' : '')]
        .forEach(function (v) { tr.insertCell().textContent = v; });
      if (!x.tolak) tr.className = x.kategori.kunci;
    });
  }
  $('berkas').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    f.text().then(function (t) { muat(t, f.name); }); e.target.value = '';
  });
  $('contoh').addEventListener('click', function () {
    fetch('contoh.csv').then(function (r) { return r.text(); }).then(function (t) { muat(t, 'Data contoh rekaan'); });
  });
  $('unduh').addEventListener('click', function () {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + App.Kohor.keCSVRujukan(daftar)], { type: 'text/csv' }));
    a.download = 'daftar-titen.csv'; a.click();
  });
})();

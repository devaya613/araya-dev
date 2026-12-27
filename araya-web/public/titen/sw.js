// Ubah VERSI setiap kali ada file Titén yang diperbarui.
var VERSI = 'titen-a8ceb25226';
var FILE = ["index.css", "./", "prediksi.css", "prediksi-1.js", "prediksi-2.js", "prediksi-3.js", "prediksi.html", "kohor.css", "kohor-1.js", "kohor-2.js", "kohor-3.js", "kohor-4.js", "kohor.html", "pemeriksa-model.css", "pemeriksa-model-1.js", "pemeriksa-model.html", "peta-pencarian.css", "peta-pencarian-1.js", "peta-pencarian.html", "latih-peragaan.css", "latih-peragaan-1.js", "latih-peragaan-2.js", "latih-peragaan-3.js", "latih-peragaan.html", "pwa.js", "data-contoh.zip", "manifest.webmanifest", "icon-192.png", "icon-512.png", "../assets/img/produk-titen.svg"];
var LUAR = ["https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap", "https://cdnjs.cloudflare.com/ajax/libs/tensorflow/4.22.0/tf.min.js"];
function kunci(u) { var x = new URL(u, location); if (x.origin !== location.origin) return x.href; return x.pathname.replace(/index(\.html)?$/, '').replace(/\.html$/, ''); }
function simpan(c, f) {
  return fetch(f, { cache: 'reload' }).then(function (r) {
    if (!r.ok) throw new Error(f);
    return r.blob().then(function (b) { return c.put(kunci(f), new Response(b, { headers: r.headers })); });
  });
}
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSI).then(function (c) {
    // Pustaka dan huruf dari luar: kalau gagal, halaman lain tetap bisa offline.
    var luar = LUAR.map(function (u) {
      return fetch(u).then(function (r) { return r.clone().text().then(function (t) {
        var huruf = /fonts\.googleapis/.test(u) ? (t.match(/https:\/\/fonts\.gstatic\.com[^)]+/g) || []) : [];
        return Promise.all([c.put(u, r)].concat(huruf.map(function (h) { return simpan(c, h); })));
      }); }).catch(function () {});
    });
    return Promise.all(FILE.map(function (f) { return simpan(c, f); }).concat(luar));
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n.indexOf('titen-') === 0 && n !== VERSI; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(VERSI).then(function (c) { return c.match(kunci(e.request.url)); })
    .then(function (r) { return r || fetch(e.request); }));
});

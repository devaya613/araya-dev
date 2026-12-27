// Ubah VERSI setiap kali ada file Titén yang diperbarui.
var VERSI = 'titen-9f2bf95df8';
var FILE = ["./", "kohor.html", "style.css", "core.js", "app.js", "kohor.js", "pwa.js", "contoh.csv", "data-contoh.zip", "manifest.webmanifest", "icon-192.png", "icon-512.png", "../assets/img/produk-titen.svg", "../assets/fonts/poppins-400.woff2", "../assets/fonts/poppins-700.woff2"];
function kunci(u) { return new URL(u, location).pathname.replace(/index(\.html)?$/, '').replace(/\.html$/, ''); }
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) {
    return Promise.all(FILE.map(function (f) {
      return fetch(f, { cache: 'reload' }).then(function (r) {
        if (!r.ok) throw new Error(f);
        // Salin isinya: respons hasil pengalihan tidak boleh dipakai untuk membuka halaman.
        return r.blob().then(function (b) { return c.put(kunci(f), new Response(b, { headers: r.headers })); });
      });
    }));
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

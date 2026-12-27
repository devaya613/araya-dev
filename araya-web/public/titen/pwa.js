(function () {
  var s = document.getElementById('status');
  if (!('serviceWorker' in navigator)) { s.textContent = 'Peramban ini tidak mendukung mode offline'; return; }
  navigator.serviceWorker.register('sw.js').catch(function () { s.textContent = 'Mode offline gagal disiapkan'; });
  navigator.serviceWorker.ready.then(function () { s.textContent = 'Siap dipakai tanpa internet'; });
})();

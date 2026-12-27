
(function () {
  'use strict';
  var MODEL_JSON = {"nama":"ga","versi":"2026.09.25","sidik":"sha256:0649994ff2611cd704f3d59b4908a67a2b1f3e6c780d05ac0a34a1f9e1bf6d0a","ambang_operasi":0.8021645164489747,"arsitektur":{"HL":1,"NL":16,"AF":"tanh","DO":0.3,"OP":"rmsprop","LR":0.001},"penskala":{"median_statis":[0.0,9.0,3.0999999046325684,1.0,2.0,1.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,1.0,0.0,1.0,1.0],"rerata_deret":[11.523911476135254,71.56632995605469,8.564180374145508,-0.7242742776870728,-0.4297524392604828,0.16002361476421356],"simpangan_deret":[5.252849578857422,7.188043594360352,1.8110718727111816,1.4030519723892212,1.100644588470459,0.3666389584541321],"rerata_statis":[0.4991142749786377,8.49645709991455,3.120661497116089,0.794065535068512,2.056244373321533,0.865367591381073,0.27147918939590454,1.0757306814193726,0.4273693561553955,0.48715677857398987,0.008414526470005512,0.3060230314731598,0.2559787333011627,0.3348095715045929,0.3286093771457672,0.3060230314731598,0.2736935317516327,0.15234720706939697,0.3215234577655792,0.29052257537841797,0.2604074478149414,0.19796280562877655,3.0279006958007812,0.05447298660874367,0.7311780452728271,0.9495128393173218],"simpangan_statis":[0.5000013113021851,4.675873756408691,0.3703005611896515,0.40438780188560486,1.0330777168273926,0.34133180975914,0.4447205364704132,1.598839282989502,0.4946977496147156,0.4998352527618408,0.09134277701377869,0.460839182138443,0.4364079535007477,0.4719198942184448,0.4697054624557495,0.4608393609523773,0.4458572566509247,0.35935887694358826,0.467056006193161,0.45400428771972656,0.4388555884361267,0.39846065640449524,3.8844645023345947,0.22694909572601318,0.443345844745636,0.21894671022891998]},"nama_statis":["gender_lk","umur_awal","berat_lahir","berat_lahir_ada","anak_ke","anak_ke_ada","imd","asi_eksklusif_bln","asi_ada","vit_a_agustus","vit_a_februari","bcg","hepatitis_b0","dpthb1","dpthb2","dpthb3","campak_mr","polio1","polio2","polio3","polio4","ipv","imunisasi_jumlah","imunisasi_lengkap","ada_catatan_gizi","wilayah_ada"],"bobot":{"lstm.weight_ih_l0":{"bentuk":[64,6],"data":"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"},"lstm.weight_hh_l0":{"bentuk":[64,16],"data":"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"},"lstm.bias_ih_l0":{"bentuk":[64],"data":"pcJvPY1Cbz4tnxg+TSeXPrUrJj5haqU9qyLVPewKerzfYJw+5Gs/PgfV3T20Jng+RGaVPvQAvD61J089b42FvegiTb23i0a+0tv1va5r5b0BsA2+EGzGvew9nT6oDaI9EMRcvcepNz7TCw2+Rtozu+n93z1utiU+hyWkvrqlVD00ewC+W39uO2MUAr73s2i+bCCAvq/u670fdSU+MQ0XPqaQkL6TJCK9FdALPgRFkL6fYsM9J1SEPlgErjxnrzi+6FGZPkGorT4/+t8+bwAaPr0Rmj2296c+68I9PsuCmr0z48Y+vckJPs4HjD5WlxA+7uToPoat0T5YUSQ+fbmAPg=="},"lstm.bias_hh_l0":{"bentuk":[64],"data":"HdI3PjxkyT5/fyi9EXOlPt/L4T1cuKM+X5BBPiLu1r1Xbt4+Kc+aPug7Q70y0k+8n940Psggtz13yyA+8VSTPsUiQb4hiVg+ErRCvjp5L77TKB++P980vhFmyL2Tz5K+WIOwvvCxITy7EXc+iDlEPrUrJj5Nt5i87cGVvaMdP76Tneg90LtnvkhaMD3LBOA8vDyFPYowED4Zeoi9np99PufSXj2vxF8+kXEpPukduz0hefs9c9EUPgZ9Kz7mnyO9CKPPPr+unD6Do8c+g+MGP3kttj5hcQA+Q1oUPmd0nD1WDQk/q9pHPoq0iD6vSKs+pkn0PTr6KT7moNY9lOQpPQ=="},"kepala.1.weight":{"bentuk":[32,42],"data":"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"},"kepala.1.bias":{"bentuk":[32],"data":"43SivHLi1Lytsm69llE8vs2dlrwz0qI9UCEHvRSMUL5JszK+4mCDvQQlo710js29TNyvvKoDnDyZFLI9+5V3vQ34ozxNaIg86Ts3Pglx2zxo2P48RwXYvdrdLLz/GyI+OEazvXF/5r0g22i9glIZPsU/Nj5D+Wo9WHRbPQOygbw="},"kepala.4.weight":{"bentuk":[1,32],"data":"O/Zhvrw5hb5quGm+px05PuYVMr4v3Tk+y9lFPlB1Kj7vPk4+1WdxPjtsXD51IFE+2FeAvmybML7xOCu+3bxePuvuRT6tTko+5CY9vv1+X776E1W+8SpiPmUZYr5RG2e+UEaIPi0aPz6nuu69nLtZvrzCN77/7F8+7HJxvu5kjT4="},"kepala.4.bias":{"bentuk":[1],"data":"q5XYPA=="}}};
  var LMS = {"haz_L":[[1.0,49.8842,0.03795],[1.0,54.7244,0.03557],[1.0,58.4249,0.03424],[1.0,61.4292,0.03328],[1.0,63.886,0.03257],[1.0,65.9026,0.03204],[1.0,67.6236,0.03165],[1.0,69.1645,0.03139],[1.0,70.5994,0.03124],[1.0,71.9687,0.03117],[1.0,73.2812,0.03118],[1.0,74.5388,0.03125],[1.0,75.7488,0.03137],[1.0,76.9186,0.03154],[1.0,78.0497,0.03174],[1.0,79.1458,0.03197],[1.0,80.2113,0.03222],[1.0,81.2487,0.0325],[1.0,82.2587,0.03279],[1.0,83.2418,0.0331],[1.0,84.1996,0.03342],[1.0,85.1348,0.03376],[1.0,86.0477,0.0341],[1.0,86.941,0.03445],[1.0,87.1161,0.03507]],"haz_P":[[1.0,49.1477,0.0379],[1.0,53.6872,0.0364],[1.0,57.0673,0.03568],[1.0,59.8029,0.0352],[1.0,62.0899,0.03486],[1.0,64.0301,0.03463],[1.0,65.7311,0.03448],[1.0,67.2873,0.03441],[1.0,68.7498,0.0344],[1.0,70.1435,0.03444],[1.0,71.4818,0.03452],[1.0,72.771,0.03464],[1.0,74.015,0.03479],[1.0,75.2176,0.03496],[1.0,76.3817,0.03514],[1.0,77.5099,0.03534],[1.0,78.6055,0.03555],[1.0,79.671,0.03576],[1.0,80.7079,0.03598],[1.0,81.7182,0.0362],[1.0,82.7036,0.03643],[1.0,83.6654,0.03666],[1.0,84.604,0.03688],[1.0,85.5202,0.03711],[1.0,85.7153,0.03764]],"waz_L":[[0.3487,3.3464,0.14602],[0.2297,4.4709,0.13395],[0.197,5.5675,0.12385],[0.1738,6.3762,0.11727],[0.1553,7.0023,0.11316],[0.1395,7.5105,0.1108],[0.1257,7.934,0.10958],[0.1134,8.297,0.10902],[0.1021,8.6151,0.10882],[0.0917,8.9014,0.10881],[0.082,9.1649,0.10891],[0.073,9.4122,0.10906],[0.0644,9.6479,0.10925],[0.0563,9.8749,0.10949],[0.0487,10.0953,0.10976],[0.0413,10.3108,0.11007],[0.0343,10.5228,0.11041],[0.0275,10.7319,0.11079],[0.0211,10.9385,0.11119],[0.0148,11.143,0.11164],[0.0087,11.3462,0.11211],[0.0029,11.5486,0.11261],[-0.0028,11.7504,0.11314],[-0.0083,11.9514,0.11369],[-0.0137,12.1515,0.11426]],"waz_P":[[0.3809,3.2322,0.14171],[0.1714,4.1873,0.13724],[0.0962,5.1282,0.13],[0.0402,5.8458,0.12619],[-0.005,6.4237,0.12402],[-0.043,6.8985,0.12274],[-0.0756,7.297,0.12204],[-0.1039,7.6422,0.12178],[-0.1288,7.9487,0.12181],[-0.1507,8.2254,0.12199],[-0.17,8.48,0.12223],[-0.1872,8.7192,0.12247],[-0.2024,8.9481,0.12268],[-0.2158,9.1699,0.12283],[-0.2278,9.387,0.12294],[-0.2384,9.6008,0.12299],[-0.2478,9.8124,0.12303],[-0.2562,10.0226,0.12306],[-0.2637,10.2315,0.12309],[-0.2703,10.4393,0.12315],[-0.2762,10.6464,0.12323],[-0.2815,10.8534,0.12335],[-0.2862,11.0608,0.1235],[-0.2903,11.2688,0.12369],[-0.2941,11.4775,0.1239]]};
  var CONTOH = "id_anak,jenis_kelamin,umur_bulan,tinggi_cm,berat_kg\nCTH01,L,12,73.0,9.52\nCTH01,L,15,75.8,10.06\nCTH01,L,18,78.3,10.55\nCTH02,P,12,72.1,7.2\nCTH02,P,15,75.1,7.64\nCTH02,P,18,77.7,8.05\nCTH03,L,9,66.8,7.58\nCTH03,L,12,69.9,8.13\nCTH03,L,15,72.5,8.58\nCTH04,L,15,75.5,10.71\nCTH04,L,18,78.0,11.24\nCTH04,L,21,80.1,11.74\nCTH05,L,9,68.8,8.44\nCTH05,L,12,72.0,9.05\nCTH05,L,15,74.8,9.56\nCTH06,L,0,47.3,2.87\nCTH06,L,3,58.3,5.58\nCTH06,L,6,64.0,6.93\nCTH07,P,9,71.9,8.03\nCTH07,P,12,75.5,8.62\nCTH07,P,15,78.7,9.14\nCTH08,L,12,69.6,7.73\nCTH08,L,15,72.2,8.17\nCTH08,L,18,74.5,8.55\nCTH09,P,0,47.3,3.38\nCTH09,P,3,57.4,6.01\nCTH09,P,6,62.8,7.4\nCTH10,L,3,58.6,5.92\nCTH10,L,6,64.3,7.32\nCTH10,L,9,68.2,8.13\nCTH11,L,15,77.3,8.44\nCTH11,L,18,79.8,8.84\nCTH11,L,21,82.1,9.21\nCTH12,L,15,75.9,8.42\nCTH12,L,18,78.4,8.82\nCTH12,L,21,80.6,9.19\nCTH13,L,0,48.5,2.77\nCTH13,L,3,59.6,5.42\nCTH13,L,6,65.4,6.75\nCTH14,P,0,47.0,3.13\nCTH14,P,3,57.1,5.61\nCTH14,P,6,62.4,6.93\nCTH15,L,0,45.1,3.13\nCTH15,L,3,55.9,5.98\nCTH15,L,6,61.6,7.39\nCTH16,P,0,46.8,2.51\nCTH16,P,3,56.8,4.65\nCTH16,P,6,62.2,5.79\nCTH17,L,3,59.3,5.32\nCTH17,L,6,65.1,6.63\nCTH17,L,9,69.0,7.37\nCTH18,P,6,61.7,6.24\nCTH18,P,9,65.5,6.96\nCTH18,P,12,68.7,7.48\nCTH19,L,9,66.6,8.15\nCTH19,L,12,69.7,8.73\nCTH19,L,15,72.4,9.22\nCTH20,L,12,72.4,9.15\nCTH20,L,15,75.2,9.67\nCTH20,L,18,77.7,10.14\nCTH21,L,15,69.6,10.98\nCTH21,L,18,71.7,11.53\nCTH21,L,21,73.4,12.05\nCTH22,L,9,69.9,8.08\nCTH22,L,12,73.2,8.66\nCTH22,L,15,76.0,9.15\nCTH23,P,6,62.4,5.38\nCTH23,P,9,66.3,6.02\nCTH23,P,12,69.5,6.48\nCTH24,P,6,57.4,6.28\nCTH24,P,9,60.9,7.01\nCTH24,P,12,63.8,7.53\nCTH25,P,12,70.2,7.35\nCTH25,P,15,73.1,7.8\nCTH25,P,18,75.6,8.22\nCTH26,L,6,65.7,8.59\nCTH26,L,9,69.7,9.53\nCTH26,L,12,72.9,10.22\nCTH27,P,9,65.8,7.29\nCTH27,P,12,69.0,7.83\nCTH27,P,15,71.8,8.31\nCTH28,P,6,56.6,6.15\nCTH28,P,9,60.0,6.85\nCTH28,P,12,62.8,7.37\nCTH29,P,6,63.2,5.96\nCTH29,P,9,67.1,6.65\nCTH29,P,12,70.4,7.14\nCTH30,L,12,72.9,8.68\nCTH30,L,15,75.7,9.17\nCTH30,L,18,78.2,9.61\nCTH31,L,0,45.7,2.77\nCTH31,L,3,56.6,5.43\nCTH31,L,6,62.2,6.75\nCTH32,L,15,75.1,9.65\nCTH32,L,18,77.5,10.12\nCTH32,L,21,79.7,10.56\nCTH33,P,15,75.0,10.61\nCTH33,P,18,77.6,11.17\nCTH33,P,21,79.9,11.7\nCTH34,L,6,62.7,7.91\nCTH34,L,9,66.5,8.78\nCTH34,L,12,69.6,9.41\nCTH35,P,0,44.3,3.09\nCTH35,P,3,54.1,5.55\nCTH35,P,6,59.2,6.85\nCTH36,P,9,63.9,6.83\nCTH36,P,12,67.0,7.34\nCTH36,P,15,69.6,7.79\nCTH37,P,9,68.4,7.19\nCTH37,P,12,71.8,7.73\nCTH37,P,15,74.7,8.2\nCTH38,P,9,63.8,7.5\nCTH38,P,12,66.9,8.05\nCTH38,P,15,69.5,8.54\nCTH39,P,12,70.0,8.07\nCTH39,P,15,72.9,8.55\nCTH39,P,18,75.4,9.0\nCTH40,L,9,69.4,7.02\nCTH40,L,12,72.7,7.53\nCTH40,L,15,75.5,7.95";
  var TEMPLAT = "id_anak,jenis_kelamin,umur_bulan,tinggi_cm,berat_kg,berat_lahir,anak_ke,imd,asi_eksklusif_bln,vit_a_agustus,vit_a_februari,bcg,hepatitis_b0,dpthb1,dpthb2,dpthb3,campak_mr,polio1,polio2,polio3,polio4,ipv\nCONTOH-1,P,9.1,70.2,8.1,3.0,2,1,6,1,0,1,1,1,1,1,0,1,1,1,0,0\nCONTOH-1,P,12.0,73.5,8.9,,,,,,,,,,,,,,,,,\nCONTOH-1,P,14.8,76.0,9.5,,,,,,,,,,,,,,,,,\n";
  var M = App.Mesin.muatModel(MODEL_JSON), K = App.Kohor;
  var $ = function (id) { return document.getElementById(id); };
  var data = null, filter = 'semua', pilih = null, rujuk = [];
  var WARNA = { rendah: 'var(--ok)', sedang: 'var(--sedang)', tinggi: 'var(--tinggi)', sangat: 'var(--bahaya)' };
  var NAMAKAT = { rendah: 'Rendah', sedang: 'Sedang', tinggi: 'Tinggi', sangat: 'Sangat tinggi' };
  var fmt1 = function (v) { return v === null || v === undefined ? '—' : v.toFixed(1).replace('.', ','); };
  var fmt2 = function (v) { return v === null || v === undefined ? '—' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(2).replace('.', ','); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  $('tauChip').textContent = M.ambang.toFixed(4).replace('.', ',');
  $('sidikChip').textContent = M.sidik.replace('sha256:', '').slice(0, 16) + '…';

  /* ---------- muat ---------- */
  function muat(teks, nama) {
    $('galat').hidden = true;
    var r;
    try { r = K.hitungKohor(teks, App.Mesin, M, LMS); } catch (e) { r = { galat: 'Berkas tidak dapat dibaca: ' + e.message }; }
    if (r.galat) { $('galat').textContent = r.galat; $('galat').hidden = false; return; }
    data = r; pilih = null; rujuk = []; filter = 'semua';
    $('sumber').textContent = nama + ' · ' + r.ringkas.penimbangan + ' baris penimbangan';
    $('vKosong').hidden = true; $('vIsi').hidden = false;
    gambarSemua();
    var pertama = urut(data.anak)[0];
    if (pertama) pilihAnak(pertama.id);
  }
  $('berkas').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    var fr = new FileReader(); fr.onload = function () { muat(fr.result, f.name); }; fr.readAsText(f);
    e.target.value = '';
  });
  var drop = $('drop');
  ['dragenter', 'dragover'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('aktif'); }); });
  ['dragleave', 'drop'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.remove('aktif'); }); });
  drop.addEventListener('drop', function (e) {
    var f = e.dataTransfer.files[0]; if (!f) return;
    var fr = new FileReader(); fr.onload = function () { muat(fr.result, f.name); }; fr.readAsText(f);
  });
  $('contoh').addEventListener('click', function () {
    muat(CONTOH, 'Contoh kohor: 40 anak dari data rekaan');
  });
  function unduh(isi, nama) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + isi], { type: 'text/csv;charset=utf-8' }));
    a.download = nama; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  $('templat').addEventListener('click', function () { unduh(TEMPLAT, 'templat_kohor_posyandu.csv'); });

  /* ---------- urutan & saring ---------- */
  function urut(a) {
    return a.slice().sort(function (x, y) {
      if (!!x.tolak !== !!y.tolak) return x.tolak ? 1 : -1;
      if (x.tolak) return String(x.id).localeCompare(String(y.id), 'id', { numeric: true });
      return y.peluang - x.peluang;
    });
  }
  function lolos(a) {
    if (filter === 'atas') return !a.tolak && a.positif;
    if (filter === 'kini') return a.stuntingKini === true;
    if (filter === 'tolak') return !!a.tolak;
    return true;
  }

  /* ---------- grafik ---------- */
  function mini(a) {
    if (!a.jendela) return '<span class="catat">—</span>';
    var w = 86, h = 24, y = function (z) { return 2 + (h - 4) * (1 - (Math.max(-6, Math.min(2, z)) + 6) / 8); };
    var x = function (i) { return 6 + i * ((w - 12) / 2); };
    var pts = a.jendela.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v.haz).toFixed(1); }).join(' ');
    var dots = a.jendela.map(function (v, i) {
      return '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v.haz).toFixed(1) + '" r="2.4" fill="' + (v.haz < -2 ? 'var(--bahaya)' : 'var(--teal)') + '"/>';
    }).join('');
    return '<svg width="' + w + '" height="' + h + '" role="img" aria-label="HAZ tiga penimbangan">' +
      '<line x1="0" x2="' + w + '" y1="' + y(-2).toFixed(1) + '" y2="' + y(-2).toFixed(1) + '" stroke="var(--bahaya)" stroke-dasharray="2 2" stroke-width="1" opacity=".6"/>' +
      '<polyline points="' + pts + '" fill="none" stroke="var(--teal)" stroke-width="1.5"/>' + dots + '</svg>';
  }

  function grafikRinci(a) {
    var W = 360, H = 140, L = 30, R = 10, T = 10, B = 24;
    var zs = (a.semua || []).map(function (v) { return v.haz; }).filter(function (z) { return z !== null; });
    var bawah = Math.min(-4, Math.floor(Math.min.apply(null, zs.concat([0])) - 0.5));
    var atas = Math.max(2, Math.ceil(Math.max.apply(null, zs.concat([0])) + 0.5));
    var x = function (u) { return L + (W - L - R) * (u / 24); };
    var y = function (z) { return T + (H - T - B) * (1 - (Math.max(bawah, Math.min(atas, z)) - bawah) / (atas - bawah)); };
    var s = '<svg class="grafik" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Lintasan HAZ anak menurut umur">';
    s += '<rect x="' + L + '" y="' + y(-2) + '" width="' + (W - L - R) + '" height="' + (y(bawah) - y(-2)) + '" fill="var(--bahaya-soft)"/>';
    var garis = []; for (var g = Math.ceil(bawah / 2) * 2; g <= atas; g += 2) garis.push(g);
    garis.forEach(function (z) {
      s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(z) + '" y2="' + y(z) + '" stroke="var(--line)" stroke-width="1"/>' +
           '<text x="' + (L - 5) + '" y="' + (y(z) + 3.5) + '" font-size="9" text-anchor="end">' + (z < 0 ? '−' : '') + Math.abs(z) + '</text>';
    });
    [0, 6, 12, 18, 24].forEach(function (u) {
      s += '<text x="' + x(u) + '" y="' + (H - 8) + '" font-size="9" text-anchor="middle">' + u + '</text>';
    });
    s += '<text x="' + (W - R) + '" y="' + (H - 0.5) + '" font-size="8.5" text-anchor="end">umur (bulan)</text>';
    s += '<text x="' + (L + 4) + '" y="' + (y(-2) + 11) + '" font-size="8.5" fill="var(--bahaya)">HAZ &lt; −2: stunting</text>';
    var semua = (a.semua || []).filter(function (v) { return v.haz !== null && v.umur !== null && v.umur <= 24; });
    if (semua.length > 1) s += '<polyline points="' + semua.map(function (v) { return x(v.umur).toFixed(1) + ',' + y(v.haz).toFixed(1); }).join(' ') + '" fill="none" stroke="var(--line2)" stroke-width="1.2"/>';
    semua.forEach(function (v) {
      var dipakai = a.jendela && a.jendela.indexOf(v) >= 0;
      s += '<circle cx="' + x(v.umur).toFixed(1) + '" cy="' + y(v.haz).toFixed(1) + '" r="' + (dipakai ? 4 : 2.5) + '" fill="' + (dipakai ? 'var(--teal)' : 'var(--line2)') + '"/>';
    });
    if (!a.tolak) {
      var up = a.umurPrediksi, c = WARNA[a.kategori.kunci];
      s += '<line x1="' + x(up) + '" x2="' + x(up) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="' + c + '" stroke-dasharray="3 3"/>' +
           '<text x="' + (x(up) - 4) + '" y="' + (T + 9) + '" font-size="9" text-anchor="end" fill="' + c + '">prediksi ' + fmt1(up) + ' bln</text>';
    }
    return s + '</svg>';
  }

  /* ---------- gambar ---------- */
  function gambarSemua() {
    var r = data.ringkas;
    $('kTotal').textContent = r.total;
    $('kTotalKet').textContent = r.penimbangan + ' baris penimbangan';
    $('kBisa').textContent = r.bisa;
    $('kBisaKet').textContent = Math.round(100 * r.bisa / r.total) + '% dari kohor';
    $('kAtas').textContent = r.diAtasAmbang;
    $('kKini').textContent = r.stuntingKini;
    $('kTolak').textContent = r.tolak;
    $('fSemua').textContent = r.total; $('fAtas').textContent = r.diAtasAmbang;
    $('fKini').textContent = r.stuntingKini; $('fTolak').textContent = r.tolak;
    var seb = '', leg = '';
    ['rendah', 'sedang', 'tinggi', 'sangat'].forEach(function (k) {
      var n = r.kategori[k];
      if (n) seb += '<i style="width:' + (100 * n / Math.max(1, r.bisa)) + '%;background:' + WARNA[k] + '" title="' + NAMAKAT[k] + ': ' + n + '"></i>';
      leg += '<span><i class="dot" style="background:' + WARNA[k] + '"></i>' + NAMAKAT[k] + '<b>' + n + '</b></span>';
    });
    $('sebar').innerHTML = seb; $('legend').innerHTML = leg;
    document.querySelectorAll('.filter button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.f === filter)); });
    gambarTabel(); gambarRujuk();
  }

  function gambarTabel() {
    var tau = M.ambang * 100;
    $('tb').innerHTML = urut(data.anak).filter(lolos).map(function (a) {
      var kat = a.tolak ? '<span class="kat k-tolak" title="' + esc(a.tolak[0][1]) + '">Tidak dapat diprediksi</span>'
                        : '<span class="kat k-' + a.kategori.kunci + '">' + a.kategori.label + '</span>';
      var pel = a.tolak ? '<span class="catat">—</span>' :
        '<div class="pel"><span class="num">' + fmt1(a.peluang * 100) + '%</span><span class="pelbar"><i style="width:' +
        Math.max(2, a.peluang * 100).toFixed(1) + '%;background:' + WARNA[a.kategori.kunci] + '"></i><span class="tau" style="left:' + tau.toFixed(1) + '%"></span></span></div>';
      var hz = a.hazTerakhir;
      return '<tr class="baris' + (pilih === a.id ? ' pilih' : '') + '" data-id="' + esc(a.id) + '" tabindex="0">' +
        '<td><input type="checkbox" class="chk" aria-label="Rujuk ' + esc(a.id) + '"' + (rujuk.indexOf(a.id) >= 0 ? ' checked' : '') + '></td>' +
        '<td><b>' + esc(a.id) + '</b></td><td>' + (a.sex || '?') + '</td>' +
        '<td class="r num">' + fmt1(a.umurTerakhir) + ' bln</td>' +
        '<td>' + mini(a) + '</td>' +
        '<td class="r num' + (hz !== null && hz < -2 ? ' hazneg' : '') + '">' + fmt2(hz) + '</td>' +
        '<td class="r">' + pel + '</td><td>' + kat + '</td></tr>';
    }).join('') || '<tr><td colspan="8" class="catat" style="padding:14px">Tidak ada anak pada saringan ini.</td></tr>';
  }

  function pilihAnak(id) {
    pilih = id;
    var a = data.anak.filter(function (x) { return x.id === id; })[0];
    document.querySelectorAll('#tb tr.baris').forEach(function (tr) { tr.classList.toggle('pilih', tr.dataset.id === id); });
    $('rSub').textContent = 'Anak ' + id + ' · ' + (a.sex === 'L' ? 'laki-laki' : a.sex === 'P' ? 'perempuan' : 'jenis kelamin ?') +
      ' · ' + a.jumlahPenimbangan + ' penimbangan tercatat';
    var h = '';
    if (a.tolak) {
      h += '<div class="tolakbox"><b>Tidak dapat diprediksi.</b><ul style="margin:4px 0 0; padding-left:18px">' +
        a.tolak.map(function (g) { return '<li><code>' + g[0] + '</code> ' + esc(g[1]) + '</li>'; }).join('') + '</ul></div>';
    } else {
      h += '<div class="besar"><span class="n">' + fmt1(a.peluang * 100) + '</span><span class="catat">% peluang stunting pada umur ' +
        fmt1(a.umurPrediksi) + ' bulan</span></div><span class="kat k-' + a.kategori.kunci + '">' + a.kategori.label + '</span>';
    }
    h += grafikRinci(a);
    if (!a.tolak) {
      h += '<dl class="fakta"><dt>Jadwal dipakai</dt><dd>' + a.jadwal + '–' + (a.jadwal + 3) + '–' + (a.jadwal + 6) + ' → ' + (a.jadwal + 9) + ' bln</dd>' +
        '<dt>Penimbangan</dt><dd>' + a.jendela.map(function (v) { return fmt1(v.umur); }).join(' → ') + ' bln</dd>' +
        '<dt>Tinggi / berat</dt><dd>' + a.jendela.map(function (v) { return fmt1(v.tinggi) + '/' + fmt1(v.berat); }).join(' → ') + '</dd>' +
        '<dt>HAZ</dt><dd>' + a.jendela.map(function (v) { return fmt2(v.haz); }).join(' → ') + '</dd>' +
        '<dt>Keputusan</dt><dd>' + (a.positif ? 'di atas ambang — perlu perhatian' : 'di bawah ambang') + '</dd>' +
        '<dt>Atribut tercatat</dt><dd>' + a.atributTercatat + ' dari 17</dd></dl>';
    }
    $('rIsi').innerHTML = h; $('rIsi').hidden = false;
  }

  function gambarRujuk() {
    var daftar = urut(data.anak).filter(function (a) { return rujuk.indexOf(a.id) >= 0; });
    $('nRujuk').textContent = '(' + daftar.length + ')';
    $('lRujuk').innerHTML = daftar.map(function (a) {
      return '<li><b>' + esc(a.id) + '</b> · ' + (a.tolak ? 'tidak dapat diprediksi' : fmt1(a.peluang * 100) + '% · ' + a.kategori.label) +
        (a.stuntingKini ? ' · sudah stunting' : '') + '</li>';
    }).join('');
    $('unduhRujuk').disabled = !daftar.length;
  }

  /* ---------- peristiwa ---------- */
  document.querySelectorAll('.filter button').forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.dataset.f;
      document.querySelectorAll('.filter button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      gambarTabel();
    });
  });
  $('tb').addEventListener('click', function (e) {
    var tr = e.target.closest('tr.baris'); if (!tr) return;
    var id = tr.dataset.id;
    if (e.target.classList.contains('chk')) {
      var i = rujuk.indexOf(id);
      if (e.target.checked && i < 0) rujuk.push(id);
      if (!e.target.checked && i >= 0) rujuk.splice(i, 1);
      gambarRujuk(); return;
    }
    pilihAnak(id);
  });
  $('tb').addEventListener('keydown', function (e) {
    var tr = e.target.closest('tr.baris');
    if (tr && (e.key === 'Enter' || e.key === ' ') && e.target === tr) { e.preventDefault(); pilihAnak(tr.dataset.id); }
  });
  $('unduhRujuk').addEventListener('click', function () {
    var d = urut(data.anak).filter(function (a) { return rujuk.indexOf(a.id) >= 0; });
    var tg = new Date().toISOString().slice(0, 10);
    unduh(K.keCSVRujukan(d), 'daftar_rujukan_' + tg + '.csv');
  });
  $('atasKeRujuk').addEventListener('click', function () {
    data.anak.forEach(function (a) { if (!a.tolak && a.positif && rujuk.indexOf(a.id) < 0) rujuk.push(a.id); });
    gambarTabel(); gambarRujuk();
  });
  $('hapusRujuk').addEventListener('click', function () { rujuk = []; gambarTabel(); gambarRujuk(); });
})();

/* Snowberry, les deux derniers cours : moteur commun (chargement, sons, voix, personnages, tuiles, panneau professeur).
   Aucune voix d'ordinateur : seulement les voix enregistrées (snowberry/lesson/voice/<id>.mp3, listées dans voice/index.json).
   Tant qu'une voix n'existe pas, la phrase reste affichée dans une bulle, le temps de la lire, pour que le jeu soit jouable. */
(function () {
  var L = window.L = { fast: /[?&]fast=1/.test(location.search), img: {}, dim: {}, LINES: {}, actors: {}, helpLevel: 0, cur: {}, log: [] };
  var $ = function (i) { return document.getElementById(i); };
  L.$ = $;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  L.el = el;
  L.sleep = function (ms) { return new Promise(function (r) { setTimeout(r, L.fast ? Math.min(ms, 30) : ms); }); };
  L.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  L.save = function (k, v) { try { localStorage.setItem('snow_' + k, JSON.stringify(v)); } catch (e) {} };
  L.load = function (k, d) { try { var v = localStorage.getItem('snow_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  L.NAMES = { tari: '', weber: 'Mr Weber', tom: 'Tom', clara: 'Clara', hana: 'Dr Hana Berg', marco: 'Marco', lily: 'Lily', anna: 'Anna', otto: 'Otto', leo: 'Leo', rosa: 'Rosa', baumann: 'Mr Baumann', mei: 'Mei', lena: 'Lena', sophia: 'Sophia' };

  /* ---------- icônes (dessins d'interface, traits simples) ---------- */
  var S = function (b, vb) { return '<svg viewBox="' + (vb || '0 0 64 64') + '" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">' + b + '</svg>'; };
  L.icons = {
    home: S('<path d="M8 32 32 10l24 22"/><path d="M14 28v26h36V28"/><path d="M27 54V38h10v16"/>'),
    gear: S('<circle cx="32" cy="32" r="9"/><path d="M32 6v8M32 50v8M6 32h8M50 32h8M13 13l6 6M45 45l6 6M51 13l-6 6M19 45l-6 6"/>'),
    help: S('<path d="M22 24c0-6 4-10 10-10s10 4 10 9c0 7-9 7-9 15"/><circle cx="33" cy="52" r="1.5" fill="currentColor"/>'),
    ear: S('<path d="M10 42V32a22 22 0 0 1 44 0v10"/><rect x="7" y="38" width="13" height="19" rx="5"/><rect x="44" y="38" width="13" height="19" rx="5"/>'),
    mic: S('<rect x="23" y="8" width="18" height="30" rx="9"/><path d="M14 30c0 11 8 18 18 18s18-7 18-18M32 48v10M22 58h20"/>'),
    ffwd: S('<path d="M10 16l20 16-20 16zM34 16l20 16-20 16z" fill="currentColor"/>'),
    speaker: S('<path d="M10 25h10l14-11v36L20 39H10z"/><path d="M42 22c5 6 5 14 0 20M48 16c9 10 9 22 0 32"/>'),
    name: S('<circle cx="32" cy="22" r="11"/><path d="M10 56c2-14 10-20 22-20s20 6 22 20"/>'),
    letters: S('<path d="M6 46 18 14l12 32M10 36h16"/><path d="M36 14h10a8 8 0 0 1 0 16H36zM36 30h12a8 8 0 0 1 0 16H36z"/>'),
    moon: S('<path d="M44 40A22 22 0 0 1 24 8a22 22 0 1 0 28 32 18 18 0 0 1-8 0z"/>'),
    one: S('<circle cx="32" cy="20" r="10"/><path d="M12 56c2-14 9-20 20-20s18 6 20 20"/>'),
    two: S('<circle cx="22" cy="22" r="9"/><circle cx="43" cy="24" r="8"/><path d="M5 54c2-12 8-17 17-17s14 5 16 17M36 38c10-2 18 3 21 16"/>'),
    clock: S('<circle cx="32" cy="32" r="24"/><path d="M32 16v16l11 7"/>'),
    view: S('<rect x="8" y="10" width="48" height="44" rx="4"/><path d="M8 42l14-16 10 12 8-8 16 14"/><circle cx="44" cy="22" r="4"/>'),
    chat: S('<path d="M8 14h48v30H30L18 56V44H8z"/><path d="M20 26h24M20 34h14"/>'),
    check: S('<path d="M12 34l14 14 26-30"/>'),
    back: S('<path d="M44 14 20 32l24 18"/>')
  };
  /* horloge en HTML/CSS pur (pas de SVG) : un cadran, 12 traits, 12-3-6-9, une aiguille courte rouge (heures) et une longue sombre (minutes) */
  L.clockSvg = function (h, m) {
    var ha = ((h % 12) + m / 60) * 30, ma = m * 6, t = '';
    for (var i = 0; i < 12; i++) if (i % 3) t += '<i class="tk" style="transform:rotate(' + (i * 30) + 'deg)"></i>';
    return '<span class="ck">' + t + '<u class="n12">12</u><u class="n3">3</u><u class="n6">6</u><u class="n9">9</u>' +
      '<b class="mh" style="transform:rotate(' + ma + 'deg)"></b><b class="hh" style="transform:rotate(' + ha + 'deg)"></b><s class="dot"></s></span>';
  };

  /* ---------- mise à l'échelle ---------- */
  function fit() {
    var s = Math.min(innerWidth / 1600, innerHeight / 900), st = $('stage'); if (!st) return;
    st.style.transform = 'scale(' + s + ')'; L.scale = s;
  }
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', fit);

  /* ---------- chargement ---------- */
  var BASE = 'snowberry/lesson/';
  function xhr(url, type, tries, cb, prog) {
    var x = new XMLHttpRequest(); x.open('GET', url, true); x.responseType = type;
    x.onprogress = function (e) { if (prog) prog(e.loaded); };
    x.onload = function () { if (x.status === 200 || (x.status === 0 && x.response)) cb(x.response); else x.onerror(); };
    x.onerror = function () { if (tries < 3) setTimeout(function () { xhr(url, type, tries + 1, cb, prog); }, 700 * (tries + 1)); else cb(null); };
    x.send();
  }
  L.xhr = xhr;
  /* une image : 3 essais, puis on continue sans elle ; chaque image n'est demandée qu'une fois (la promesse est gardée dans imgP) */
  var imgP = {};
  function loadImg(n) {
    if (imgP[n]) return imgP[n];
    var url = BASE + 'img/' + n + (n.indexOf('bg_') === 0 ? '.jpg' : '.webp') + (window.__V ? '?' + window.__V : ''), tries = 0;   /* adresse versionnée : le service worker de Snowberry la garde sur l'appareil */
    imgP[n] = new Promise(function (res) {
      (function tryLoad() {
        var im = new Image();
        im.onload = function () { L.img[n] = url; L.dim[n] = [im.naturalWidth, im.naturalHeight]; res(); };
        im.onerror = function () { if (tries++ < 2 && location.protocol !== 'file:') setTimeout(tryLoad, 500 * tries); else { L.failed = (L.failed || 0) + 1; res(); } };
        im.src = url;
      })();
    });
    return imgP[n];
  }
  /* le groupe de départ (avant Play), 6 à la fois, avec la barre de progression */
  L.loadAssets = function (names, onp) {
    return new Promise(function (resolve) {
      var left = names.length, got = 0, tot = names.length;
      if (!left) return resolve();
      var next = 0;
      function one(n) { loadImg(n).then(function () { left--; got++; if (onp) onp(got / tot); if (next < names.length) one(names[next++]); if (left === 0) resolve(); }); }
      for (var i = 0; i < 6 && next < names.length; i++) one(names[next++]);
    });
  };
  /* chargement progressif, après Play :
     L.preload(noms) : met les images en file et les charge en arrière-plan, 3 à la fois, dans l'ordre, sans rien bloquer ;
     L.need(noms) : promesse tenue quand ces images sont prêtes (tout de suite si elles le sont déjà). Celles qui attendent encore
     dans la file passent devant. Si l'attente dure, un petit « Loading… » s'affiche ; une image en échec ne bloque jamais.
     L.need(noms, true) : la même chose, en silence (pour lancer quelque chose quand des images sont arrivées). */
  var pq = [], pAct = 0, waitN = 0;
  function pump() {
    while (pAct < 3 && pq.length) { var n = pq.shift(); if (imgP[n]) continue; pAct++; loadImg(n).then(function () { pAct--; pump(); }); }
  }
  L.preload = function (names) { names.forEach(function (n) { if (!imgP[n] && pq.indexOf(n) < 0) pq.push(n); }); pump(); };
  function waitSign(d) {
    waitN += d; var w = $('waitld');
    if (!w && waitN > 0) { w = el('div', '', 'Loading…'); w.id = 'waitld'; w.style.cssText = 'position:absolute;left:50%;bottom:36px;transform:translateX(-50%);z-index:80;color:#fff;font-size:30px;font-weight:700;text-shadow:0 2px 6px #000;pointer-events:none'; $('stage').appendChild(w); }
    if (w) w.style.display = waitN > 0 ? 'block' : 'none';
  }
  L.waits = [];
  L.need = function (names, quiet) {
    var t0 = Date.now(), shown = false;
    var all = Promise.all(names.map(function (n) { var k = pq.indexOf(n); if (k >= 0) pq.splice(k, 1); return loadImg(n); }));
    if (quiet) return all;
    var tip = setTimeout(function () { shown = true; waitSign(1); }, 1200);
    return all.then(function () { clearTimeout(tip); if (shown) waitSign(-1); var ms = Date.now() - t0; if (ms > 150) L.waits.push(ms); });
  };

  /* ---------- sons ---------- */
  var AC = null, gVoice = null, gSfx = null, gAmb = null, gMus = null;
  L.vol = L.load('vol', { voice: 1, sfx: 0.7, caps: 0 });
  L.initAudio = function () {
    if (AC) { try { AC.resume(); } catch (e) {} return; }
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; return; }
    gVoice = AC.createGain(); gSfx = AC.createGain(); gAmb = AC.createGain();
    gVoice.connect(AC.destination); gSfx.connect(AC.destination); gAmb.connect(AC.destination);
    gMus = AC.createGain(); gMus.connect(AC.destination); gMus.gain.value = musLevel();
    gVoice.gain.value = L.vol.voice; gSfx.gain.value = L.vol.sfx; gAmb.gain.value = L.vol.sfx * 0.5;
    try { AC.resume(); } catch (e) {}
    var b = AC.createBuffer(1, 1, 22050), s = AC.createBufferSource(); s.buffer = b; s.connect(AC.destination); try { s.start(0); } catch (e) {}
  };
  L.setVol = function () { if (!AC) return; gVoice.gain.value = L.vol.voice; gSfx.gain.value = L.vol.sfx; gAmb.gain.value = L.vol.sfx * 0.5; if (gMus) gMus.gain.value = musLevel(); L.save('vol', L.vol); };
  function tone(f, t0, d, type, v, f2, dest) {
    if (!AC) return; var o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, AC.currentTime + t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, AC.currentTime + t0 + d);
    g.gain.setValueAtTime(0.0001, AC.currentTime + t0); g.gain.exponentialRampToValueAtTime(v || 0.3, AC.currentTime + t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + t0 + d);
    o.connect(g); g.connect(dest || gSfx); o.start(AC.currentTime + t0); o.stop(AC.currentTime + t0 + d + 0.05);
  }
  function noise(t0, d, v, hp) {
    if (!AC) return; var n = AC.sampleRate * d, b = AC.createBuffer(1, n, AC.sampleRate), c = b.getChannelData(0); for (var i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 1500; s.buffer = b; g.gain.value = v || 0.2;
    s.connect(f); f.connect(g); g.connect(gSfx); s.start(AC.currentTime + t0);
  }
  /* feu d'artifice : un coup sourd (bruit filtré dans les graves), puis quelques petits crépitements */
  function thump(v, d) {
    if (!AC) return; var n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), c = b.getChannelData(0); for (var i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'lowpass'; f.frequency.value = 300; s.buffer = b; g.gain.value = v;
    s.connect(f); f.connect(g); g.connect(gSfx); s.start(AC.currentTime);
  }
  /* harpe : corde pincée calculée une fois par note (Karplus-Strong, délai fractionnaire pour rester juste dans l'aigu) */
  var harpCache = {}, harpVerb = null;
  function harpData(f, sr) {
    var T = f < 300 ? 5 : f < 700 ? 4.2 : f < 1400 ? 3.6 : 3.2, L0 = Math.floor(sr * (Math.min(T, 4.5) + 0.3)), y = new Float32Array(L0);   /* T : tenue voulue (le filtre de la boucle raccourcit encore l'aigu) */
    var s = Math.max(0.08, Math.min(0.5, 150 / f)), D = sr / f, N = Math.floor(D - s - 0.5), dl = D - s - N, eta = (1 - dl) / (1 + dl);   /* s : filtre de la boucle (plus léger dans l'aigu) ; dl : reste de délai fait par un passe-tout, qui n'étouffe pas les aigus */
    var g = Math.pow(0.001, 1 / (f * T)), pk = 0, lp0 = 0, ap0 = 0, i, x, lf, ap;
    for (i = 0; i < L0; i++) {
      x = 0; if (i < N) { x = i / N; x = ((x < 0.3 ? x / 0.3 : (1 - x) / 0.7) - 0.5) * 0.8 + (Math.random() - 0.5) * 0.25; }   /* doigt qui pince au tiers de la corde + un peu de souffle */
      lf = (1 - s) * (i >= N ? y[i - N] : 0) + s * (i >= N + 1 ? y[i - N - 1] : 0);
      ap = eta * lf + lp0 - eta * ap0; lp0 = lf; ap0 = ap;
      y[i] = x + g * ap;
      if (Math.abs(y[i]) > pk) pk = Math.abs(y[i]);
    }
    var fade = Math.floor(sr * 0.25); for (i = 0; i < L0; i++) { y[i] = y[i] / (pk || 1) * 0.9; if (i > L0 - fade) y[i] *= (L0 - i) / fade; }
    return y;
  }
  function harpBuf(f) {
    var k = Math.round(f); if (harpCache[k]) return harpCache[k];
    var y = harpData(f, AC.sampleRate), b = AC.createBuffer(1, y.length, AC.sampleRate); b.getChannelData(0).set(y); harpCache[k] = b; return b;
  }
  function harpBus() {   /* sortie sèche + réverbération (salle de 2,6 s fabriquée avec du bruit qui s'éteint) */
    var g = AC.createGain(); g.connect(gSfx);
    try {
      if (!harpVerb) {
        var sr = AC.sampleRate, n = Math.floor(sr * 2.6), ir = AC.createBuffer(2, n, sr), ch, i, lp, d;
        for (ch = 0; ch < 2; ch++) { d = ir.getChannelData(ch); lp = 0; for (i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.3; d[i] = lp * Math.pow(1 - i / n, 2.5); } }
        var cv = AC.createConvolver(), w = AC.createGain(); cv.buffer = ir; w.gain.value = 0.35; cv.connect(w); w.connect(gSfx); harpVerb = cv;
      }
      g.connect(harpVerb);
    } catch (e) {}
    return g;
  }
  var HARP_UP = [262, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760], HARP_F = [175, 220, 262, 330, 440, 523, 659], HARP_C = [131, 196, 262, 294, 330, 392, 523, 587, 784];
  L.harpPrep = function () {   /* calcule les cordes à l'avance, une note toutes les 80 ms, pour que le son parte sans à-coup */
    if (!AC) return; var all = HARP_UP.concat(HARP_F, HARP_C), k = 0;
    (function nx() { if (k >= all.length) { try { harpBus(); } catch (e) {} return; } try { harpBuf(all[k++]); } catch (e) {} setTimeout(nx, 80); })();   /* puis la réverbération */
  };
  function pluck(f, t0, v, bus) { var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = harpBuf(f); g.gain.value = v; s.connect(g); g.connect(bus); s.start(AC.currentTime + t0); }
  function chime(f, t0, v, bus) { tone(f, t0, 3.2, 'sine', v, 0, bus); tone(f * 2.76, t0, 1.2, 'sine', v * 0.35, 0, bus); tone(f * 5.4, t0, 0.5, 'sine', v * 0.12, 0, bus); }   /* carillon : partiels non harmoniques, comme un tube de métal */
  L.sfx = {
    tap: function () { tone(660, 0, 0.07, 'triangle', 0.25); },
    put: function () { tone(440, 0, 0.09, 'triangle', 0.3, 520); },
    pop: function () { tone(520, 0, 0.12, 'sine', 0.3, 900); },
    good: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.09, 0.28, 'triangle', 0.26); }); },
    soft: function () { tone(300, 0, 0.35, 'sine', 0.28, 200); tone(240, 0.05, 0.35, 'sine', 0.2, 160); },
    bell: function () { [880, 1320, 1760, 2210].forEach(function (f, i) { tone(f, 0, 1.2 - i * 0.2, 'sine', 0.16 / (i + 1)); }); },
    key: function () { [1568, 2093, 1760, 2349].forEach(function (f, i) { tone(f, i * 0.07, 0.5, 'triangle', 0.14); }); noise(0, 0.12, 0.05, 4000); },
    whoosh: function () { noise(0, 0.5, 0.12, 700); },
    step: function () { noise(0, 0.07, 0.12, 300); tone(120, 0, 0.08, 'sine', 0.2); },
    splash: function () { noise(0, 0.5, 0.35, 600); tone(300, 0, 0.3, 'sine', 0.15, 120); },
    bonk: function () { tone(180, 0, 0.18, 'square', 0.18, 90); noise(0, 0.05, 0.15, 300); },
    ouch: function () { tone(420, 0, 0.2, 'sawtooth', 0.12, 220); },
    click: function () { tone(1200, 0, 0.03, 'square', 0.1); tone(800, 0.04, 0.04, 'square', 0.1); },
    clank: function () { tone(220, 0, 0.12, 'square', 0.14, 150); tone(1900, 0, 0.18, 'triangle', 0.1); noise(0, 0.06, 0.12, 2500); },
    drip: function () { tone(900, 0, 0.1, 'sine', 0.2, 500); },
    zap: function () { tone(180, 0, 0.5, 'sawtooth', 0.1, 900); noise(0, 0.3, 0.1, 3000); },
    motor: function (d) { d = d || 2.4; tone(60, 0, d, 'sawtooth', 0.12, 140); tone(90, 0, d, 'square', 0.05, 210); },
    cheer: function () { [392, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.1, 0.5, 'triangle', 0.2); }); },
    song: function () { var m = [[392, 0.5], [523, 0.5], [659, 0.5], [784, 1], [659, 0.5], [523, 0.5], [587, 1], [494, 0.5], [587, 0.5], [698, 0.5], [880, 1], [784, 0.5], [659, 0.5], [523, 1.5]], t = 0; m.forEach(function (n) { tone(n[0], t, n[1] * 0.55, 'sawtooth', 0.07); tone(n[0] / 2, t, n[1] * 0.55, 'sine', 0.1); t += n[1] * 0.55; }); },
    boom: function (big) { thump(big ? 2.6 : 2.0, big ? 1.3 : 1.0); tone(big ? 95 : 110, 0, big ? 0.7 : 0.55, 'sine', big ? 0.45 : 0.35, 38); for (var i = 0; i < (big ? 9 : 6); i++) noise(0.3 + i * 0.07 + Math.random() * 0.05, 0.03, 0.06, 3500); },   /* explosions bien plus fortes (≈ ×3), un coup sourd + un grave qui descend */
    chimes: function (t) {   /* le brouillard se lève (≈ 6 s) : glissando de harpe qui monte, deux accords arpégés (fa, puis do), carillons qui tintent, le tout dans une petite réverbération */
      if (!AC) return; t = t || 0; var bus = harpBus();
      HARP_UP.forEach(function (f, i) { pluck(f, t + i * 0.075 - i * i * 0.0012, 0.15 + 0.03 * Math.sin(i * 1.7), bus); });
      HARP_F.forEach(function (f, i) { pluck(f, t + 1.15 + i * 0.085, 0.12, bus); });
      HARP_C.forEach(function (f, i) { pluck(f, t + 2.5 + i * 0.095, 0.12 - i * 0.004, bus); });
      [[1.5, 2349], [1.8, 1760], [2.15, 2637], [2.55, 2093], [3.0, 3136], [3.45, 2349], [3.95, 2637], [4.6, 2093], [5.3, 3136]].forEach(function (c, k) { chime(c[1], t + c[0], 0.05 - k * 0.003, bus); });
    },
    wheel: function () { for (var i = 0; i < 6; i++) tone(500 + i * 40, i * 0.08, 0.06, 'triangle', 0.18); }
  };
  L.play = function (n) { try { if (L.sfx[n]) L.sfx[n].apply(null, [].slice.call(arguments, 1)); } catch (e) {} };

  /* ---------- voix enregistrées ---------- */
  L.vIdx = {}; L.vBuf = {};
  L.loadVoiceIndex = function () {
    return new Promise(function (res) {
      xhr(BASE + 'voice/index.json?' + (window.__V || ''), 'text', 2, function (t) { try { (JSON.parse(t) || []).forEach(function (k) { L.vIdx[k] = 1; }); } catch (e) {} res(); });
    });
  };
  function getVoice(id) {
    if (!AC || !L.vIdx[id]) return Promise.resolve(null);
    if (L.vBuf[id]) return L.vBuf[id];
    L.vBuf[id] = new Promise(function (res) {
      xhr(BASE + 'voice/' + id + '.mp3?' + (window.__V || ''), 'arraybuffer', 2, function (ab) {
        if (!ab) return res(null);
        try { AC.decodeAudioData(ab, function (b) { res(b); }, function () { res(null); }); } catch (e) { res(null); }
      });
    });
    return L.vBuf[id];
  }
  L.prefetch = function (ids) { ids.forEach(function (i) { getVoice(i); }); };

  /* ---------- musique d'ambiance : une piste par décor, fondu enchaîné, plus basse quand une voix parle ----------
     Les pistes sont des mp3 coupés en morceaux (music/<nom>_1.bin ...) décrits dans music/index.json.
     Sans index (ou sans le fichier) : aucun son de plus, rien ne change. */
  var mIdx = null, mBuf = {}, mCur = null, mWant = null, mDuck = 0, mDuckT = 0, mBoost = 0;
  function musLevel() { var v = (L.vol.music == null) ? 0.6 : L.vol.music; return Math.min(1, v * 0.6 * (mDuck ? 0.45 : 1) * (mBoost ? 1.8 : 1)); }
  function musApply(tc) { if (gMus && AC) { try { gMus.gain.setTargetAtTime(musLevel(), AC.currentTime, tc); } catch (e) {} } }
  L.musicBoost = function (on) { mBoost = on ? 1 : 0; musApply(0.4); };   /* la musique monte (ex. : c'est Marco qui joue) */
  L.musicDuck = function (on) { clearTimeout(mDuckT); if (on) { mDuck = 1; musApply(0.2); } else mDuckT = setTimeout(function () { mDuck = 0; musApply(0.6); }, 450); };
  L.loadMusicIndex = function () {
    if (L.fast && !/[?&]music=1/.test(location.search)) { mIdx = {}; return Promise.resolve(); }
    return new Promise(function (res) {
      xhr(BASE + 'music/index.json?' + (window.__V || ''), 'text', 2, function (t) { try { mIdx = JSON.parse(t) || {}; } catch (e) { mIdx = {}; } res(); });
    });
  };
  function getMusic(name) {
    if (!AC || !mIdx || !mIdx[name]) return Promise.resolve(null);
    if (mBuf[name]) return mBuf[name];
    var e = mIdx[name];
    mBuf[name] = new Promise(function (res) {
      var got = [], n = 0;
      e.p.forEach(function (p, i) {
        xhr(BASE + 'music/' + p[0] + '?v=' + (e.v || ''), 'arraybuffer', 3, function (ab) {
          got[i] = ab; if (++n < e.p.length) return;
          for (var k = 0; k < got.length; k++) if (!got[k]) return res(null);
          var tot = 0, o = 0; got.forEach(function (x) { tot += x.byteLength; });
          var u = new Uint8Array(tot); got.forEach(function (x) { u.set(new Uint8Array(x), o); o += x.byteLength; });
          try { AC.decodeAudioData(u.buffer, function (b) { res(b); }, function () { res(null); }); } catch (er) { res(null); }
        });
      });
    });
    return mBuf[name];
  }
  function musFade(c, t) {
    if (!c || !c.g || !AC) return;
    try { var now = AC.currentTime; c.g.gain.cancelScheduledValues(now); c.g.gain.setValueAtTime(c.g.gain.value, now); c.g.gain.linearRampToValueAtTime(0, now + t); } catch (e) {}
    setTimeout(function () { try { c.src.stop(); } catch (e) {} }, t * 1000 + 150);
  }
  L.musicNow = function () { return mCur ? mCur.name : null; };
  L.musicPrefetch = function (names) { if (!mIdx) return; names.forEach(function (n) { getMusic(n); }); };
  /* L.music('inn_day') : lance la piste (fondu), L.music('inn_eve', { fallback: 'inn_day' }) : si elle n'existe pas encore, on prend l'autre ; sans repli : silence en fondu */
  L.music = function (name, o) {
    o = o || {};
    if (!AC || !mIdx) return;
    if (!mIdx[name]) { if (o.fallback && mIdx[o.fallback]) name = o.fallback; else { if (name !== mWant) { mWant = name; musFade(mCur, 2); mCur = null; } return; } }
    if (name === mWant) return;
    mWant = name;
    getMusic(name).then(function (b) {
      if (!b || mWant !== name || !AC) return;
      var old = mCur, g = AC.createGain(), s = AC.createBufferSource(), now = AC.currentTime;
      s.buffer = b; s.loop = true; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + 3); s.connect(g); g.connect(gMus);
      try { s.start(0); } catch (e) { return; }
      mCur = { name: name, src: s, g: g }; musFade(old, 2.5);
    });
  };

  var curSrc = null, curHiss = null, chain = Promise.resolve();
  L.stopVoice = function () { try { if (curSrc) curSrc.stop(); } catch (e) {} try { if (curHiss) curHiss.stop(); } catch (e) {} curHiss = null; if (L._fin) { var f = L._fin; L._fin = null; f(); } };
  /* « la radio passe mal » (o.mask = [a, b] en secondes) : la voix se coupe entre a et b et un grésillement la remplace,
     pour cacher le mot clef d'une direction (le haut-parleur ne souffle plus la réponse) */
  function masked(s, m, st, d, dst) {
    var a = Math.max(0, m[0]), z = Math.min(m[1], d), g = AC.createGain();
    g.gain.setValueAtTime(1, st); g.gain.setValueAtTime(1, st + Math.max(0, a - .025)); g.gain.linearRampToValueAtTime(0, st + a);
    g.gain.setValueAtTime(0, st + z); g.gain.linearRampToValueAtTime(1, st + z + .025); s.connect(g); g.connect(dst);
    var sr = AC.sampleRate, len = Math.floor(sr * (z - a + .1)), b = AC.createBuffer(1, len, sr), c = b.getChannelData(0), step = Math.floor(sr / 90), fe = sr * .02, amp = 1;
    for (var i = 0; i < len; i++) { if (i % step === 0) amp = .3 + Math.random() * .7; c[i] = (Math.random() * 2 - 1) * amp * Math.min(1, i / fe, (len - i) / fe); }
    var n = AC.createBufferSource(), f = AC.createBiquadFilter(), ng = AC.createGain(); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = .7; ng.gain.value = 1.5;
    n.buffer = b; n.connect(f); f.connect(ng); ng.connect(gVoice); n.start(Math.max(AC.currentTime, st + a - .05)); return n;
  }
  function dur(text) { return L.fast ? 20 : Math.min(7000, 900 + 60 * text.length); }

  /* ---------- bulle de parole ---------- */
  var bRun = 0;
  /* les mots de la bulle s'allument au moment où la voix les dit (même mesure que la phrase de Sophia, horloge du son) */
  function bubbleLight(buf, st) {
    var ws = [].slice.call(document.querySelectorAll('#bubble span.bw')); if (!ws.length || !AC || L.fast) return;
    var my = bRun, ts = wordTimes(buf, ws.map(function (x) { return x.textContent; })), lat = AC.outputLatency || AC.baseLatency || 0, i = 0;
    (function f() { if (my !== bRun) return; var t = AC.currentTime - st - lat + 0.06; while (i < ws.length && ts[i] <= t) ws[i++].classList.add('lit'); if (i < ws.length) requestAnimationFrame(f); })();
  }
  function bubbleAt(who, text, ear) {
    var b = $('bubble'), a = L.actors[who];
    var nm = L.NAMES[who] || '';
    if (ear && (!a || who === 'sophia')) { b.style.display = 'none'; return; }   /* la voix de Sophia (l'élève) : rien à l'écran, la phrase est dans le panneau */
    if (ear) { b.className = 'ear'; b.innerHTML = L.icons.speaker; b.style.color = 'rgba(160,88,42,.55)'; }   /* un client parle : petit haut-parleur discret, sans cadre */
    else { b.className = ''; b.style.color = ''; b.innerHTML = (nm ? '<span class="who">' + nm + '</span>' : '') + text.split(' ').map(function (w) { return '<span class="bw">' + w + '</span>'; }).join(' '); }
    bRun++;
    b.style.display = 'block'; b.style.opacity = 1;
    var w = b.offsetWidth, h = b.offsetHeight, x, y;
    var pb = ($('stage').classList.contains('ptop') && $('panel').classList.contains('on')) ? $('panel').offsetHeight + 12 : 0;
    if (a && a.cx != null) { x = a.cx - w / 2; y = Math.max(86, pb, a.top - h - 10); if (y > 520) y = 520; }
    else { x = 800 - w / 2; y = Math.max(96, pb); }
    x = Math.max(20, Math.min(1580 - w, x)); b.style.left = x + 'px'; b.style.top = y + 'px';
  }
  /* ---------- voix « à la radio » : quand L.radio[qui] vaut 1, sa voix passe par un talkie-walkie
     (bande étroite 750-3200 Hz, un peu moins fort que les autres voix, médiums poussés, légère saturation, petit grésillement au début et à la fin) ---------- */
  L.radio = {};
  var radioIn = null;
  function radioChain() {
    if (radioIn) return radioIn;
    function f(type, hz, q, g) { var b = AC.createBiquadFilter(); b.type = type; b.frequency.value = hz; b.Q.value = q; if (g) b.gain.value = g; return b; }
    var n = [f('highpass', 750, .8), f('highpass', 750, .8), f('peaking', 1700, 1.2, 6)], ws = AC.createWaveShaper(), cv = new Float32Array(1024);
    for (var i = 0; i < 1024; i++) { var x = i / 512 - 1; cv[i] = Math.tanh(2.5 * x) / Math.tanh(2.5); }
    ws.curve = cv; n.push(ws, f('lowpass', 3200, .9), f('lowpass', 3200, .9));
    var g = AC.createGain(); g.gain.value = 0.55; n.push(g);   /* volume du talkie-walkie (0,7 avant : un peu trop fort) */
    for (var k = 0; k < n.length - 1; k++) n[k].connect(n[k + 1]);
    g.connect(gVoice); radioIn = n[0]; return radioIn;
  }
  function crackle(d) {
    var len = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, len, AC.sampleRate), c = b.getChannelData(0);
    for (var i = 0; i < len; i++) c[i] = (Math.random() * 2 - 1) * (i < len * .15 ? i / (len * .15) : 1 - (i - len * .15) / (len * .85));
    var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = 0.12; s.connect(g); g.connect(radioChain()); s.start(0);
  }
  L.say = function (id, o) {
    o = o || {};
    var line = L.LINES[id] || { w: o.who || 'tari', t: id };
    var who = o.who || line.w, text = o.text || line.t;
    var p = chain.then(function () {
      return getVoice(id).then(function (buf) {
        var a = L.actors[who], has = !!buf;
        var hide = o.ear && !L.vol.caps;       /* réponse à écouter : le texte n'apparaît pas si la voix existe */
        if (!o.silent) bubbleAt(who, text, hide);
        if (a && a.talk) a.talk(true);
        return new Promise(function (done) {
          var fin = function () { if (L._fin === fin) L._fin = null; L.musicDuck(0); if (a && a.talk) a.talk(false); if (!o.keep) { var b = $('bubble'); b.style.opacity = 0; setTimeout(function () { if (b.style.opacity === '0') b.style.display = 'none'; }, 260); } setTimeout(done, L.fast ? 10 : 380); };
          if (buf && AC) { var rad = !!L.radio[who], s = AC.createBufferSource(), dst = rad ? radioChain() : gVoice, st = AC.currentTime + (rad ? .08 : 0); s.buffer = buf; curSrc = s; L._fin = fin; L.musicDuck(1);
            if (o.mask && !L.fast) curHiss = masked(s, o.mask, st, buf.duration, dst); else s.connect(dst);
            s.onended = function () { if (rad) crackle(.12); if (L._fin === fin) fin(); };
            if (rad) crackle(.14); s.start(st); if (!o.silent && !hide) bubbleLight(buf, st); if (o.onStart) o.onStart(buf, st); }
          else { L._fin = fin; if (o.onStart) o.onStart(null, 0); setTimeout(function () { if (L._fin === fin) fin(); }, dur(text)); }
        });
      });
    });
    chain = p.catch(function () {});
    return p;
  };
  L.voiceDur = function (id) { return getVoice(id).then(function (b) { return b ? b.duration : 0; }); };
  L.hasVoice = function (id) { return !!L.vIdx[id]; };

  /* ---------- toast, fond, flash ---------- */
  L.toast = function (t, ms) { var e = $('toast'); e.textContent = t; e.style.display = 'block'; setTimeout(function () { e.style.display = 'none'; }, ms || 1800); };
  L.bg = function (name, instant) {
    var wrap = $('bgwrap'), n = el('div', 'bg'); n.style.backgroundImage = 'url(' + L.img['bg_' + name] + ')'; n.style.opacity = instant ? 1 : 0; wrap.appendChild(n);
    void n.offsetWidth; n.style.opacity = 1;
    /* avant-plan : le bar et le comptoir (découpés dans le même décor) passent devant les personnages */
    var fg = $('fgwrap'); fg.innerHTML = '';
    if (/^reception/.test(name)) {
      [['0 802px,60px 774px,95px 764.5px,1008px 764.5px,1090px 900px,0 900px'], ['1285px 593px,1300px 597.2px,1349px 610.6px,1600px 610.8px,1600px 900px,1285px 900px']].forEach(function (p) {
        var f = el('div', 'bg'); f.style.backgroundImage = 'url(' + L.img['bg_' + name] + ')'; f.style.transition = 'none';
        var poly = 'polygon(' + p[0].replace(/ (?=\d)/g, ' ').replace(/px,/g, 'px,') + ')'; f.style.webkitClipPath = poly; f.style.clipPath = poly; fg.appendChild(f);
      });
    }
    /* pendule murale : le cadran du décor est vide, on y pose une horloge codée (jour = 4:10, soir = 7:20) */
    var oc = $('wallclk'); if (oc) oc.remove();
    if (/^reception/.test(name)) {
      var wc = el('div', 'layer'); wc.id = 'wallclk'; var hm = /eve/.test(name) ? [7, 20] : [4, 10];
      wc.innerHTML = L.clockSvg(hm[0], hm[1]); $('actors').parentNode.insertBefore(wc, $('actors'));
    }
    setTimeout(function () { while (wrap.children.length > 1) wrap.removeChild(wrap.firstChild); }, instant ? 0 : 800);
  };
  L.fade = function (on) { $('fade').style.opacity = on ? 1 : 0; return L.sleep(650); };
  L.sparks = function (x, y, n) {
    for (var i = 0; i < (n || 14); i++) { var s = el('div', 'spark'), a = Math.random() * 6.28, r = 60 + Math.random() * 90; s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--dx', Math.cos(a) * r + 'px'); s.style.setProperty('--dy', Math.sin(a) * r + 'px'); $('stage').appendChild(s); (function (q) { setTimeout(function () { q.remove(); }, 1000); })(s); }
  };

  /* ---------- personnages ---------- */
  L.actor = function (key, o) {
    var name = o.name || key, h = o.h || 560, d = L.dim[name + '_base'] || L.dim[name] || [400, 900];
    var w = Math.round(h * d[0] / d[1]);
    var e = el('div', 'actor'); e.style.height = h + 'px'; e.style.width = w + 'px'; e.style.left = (o.x - w / 2) + 'px'; e.style.top = (o.y - h) + 'px';
    var imgs = {};
    ['base', 'blink', 'joy', 'talk', 'hmm', 'radio'].forEach(function (s) { var u = L.img[name + '_' + s]; if (u) { var i = el('img', 'st'); i.src = u; i.style.height = h + 'px'; i.style.display = s === 'base' ? 'block' : 'none'; if (o.flip) i.style.transform = 'scaleX(-1)'; e.appendChild(i); imgs[s] = i; } });
    if (!imgs.base) { var u2 = L.img[name]; if (u2) { var i2 = el('img', 'st'); i2.src = u2; i2.style.height = h + 'px'; e.appendChild(i2); imgs.base = i2; } }
    /* bouche seule (extraite du sprite « talk ») : elle s'ouvre et se ferme sur le sprite de base, sans bouger les sourcils */
    var mouthImg = null, um = L.img[name + '_mouth'];
    if (um && imgs.base) { mouthImg = el('img', 'st'); mouthImg.src = um; mouthImg.style.height = h + 'px'; mouthImg.style.display = 'none'; if (o.flip) mouthImg.style.transform = 'scaleX(-1)'; e.appendChild(mouthImg); }
    (o.layer ? $(o.layer) : $('actors')).appendChild(e);
    var A = { key: key, name: name, el: e, imgs: imgs, h: h, w: w, cx: o.x, top: o.y - h, cur: 'base', pose: 'base', iv: null, blinkT: null };   /* pose : la posture où il revient après avoir parlé (ex. Anna garde sa radio) */
    A.set = function (s) { if (!imgs[s]) s = (s === 'joy' || s === 'hmm' || s === 'blink') ? 'base' : s; if (!imgs[s]) s = 'base'; for (var k in imgs) imgs[k].style.display = (k === s ? 'block' : 'none'); if (mouthImg) mouthImg.style.display = 'none'; A.cur = s; };
    A.talk = function (on) {
      if (A.iv) { if (A.iv.stop) A.iv.stop(); else clearInterval(A.iv); A.iv = null; if (mouthImg) { mouthImg.style.opacity = 0; } }
      if (on) { if (mouthImg) {
        /* mouvement discret : bouche entrouverte (fondu partiel), rythme irrégulier, avec des pauses */
        mouthImg.style.transition = 'opacity .14s'; var open = false, stop = false;
        A.iv = { stop: function () { stop = true; } };
        (function step() {
          if (stop) return; open = !open;
          mouthImg.style.display = A.cur === 'base' ? 'block' : 'none'; mouthImg.style.opacity = (open && A.cur === 'base') ? (0.55 + Math.random() * 0.25) : 0;
          setTimeout(step, open ? 120 + Math.random() * 90 : 170 + Math.random() * 260 + (Math.random() < 0.18 ? 250 : 0));
        })();
      } else if (imgs.talk) { var f = false; A.iv = setInterval(function () { f = !f; A.set(f ? 'talk' : 'base'); }, 150); } else { e.classList.add('bob'); A.bobbing = true; } }
      else { if (A.bobbing) { e.classList.remove('bob'); A.bobbing = false; } A.set(A.pose); }
    };
    A.mood = function (s, ms) { A.set(s); if (ms) setTimeout(function () { A.set(A.pose); }, ms); };
    A.move = function (x, y) { e.style.left = (x - w / 2) + 'px'; if (y != null) e.style.top = (y - h) + 'px'; A.cx = x; if (y != null) A.top = y - h; };
    A.hop = function () { e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); };
    A.shake = function () { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); };
    A.remove = function () { A.talk(false); clearTimeout(A.blinkT); e.remove(); delete L.actors[key]; };
    if (imgs.blink) { (function loop() { A.blinkT = setTimeout(function () { if (A.cur === 'base' && document.body.contains(e)) { A.set('blink'); setTimeout(function () { if (A.cur === 'blink') A.set('base'); }, 140); } loop(); }, 2200 + Math.random() * 2600); })(); }
    L.actors[key] = A; return A;
  };
  L.clearActors = function () { for (var k in L.actors) L.actors[k].remove(); };

  /* ---------- panneau du bas ---------- */
  /* une seule ligne de tuiles : la police rétrécit jusqu'à ce que tout tienne */
  L.fitRow = function (box) {
    var tr = box.querySelector('.tray'), sl = box.querySelector('.slots'); if (!tr) return;
    var sizes = [35, 32, 30, 28, 26, 24, 22, 20];
    for (var i = 0; i < sizes.length; i++) {
      var f = sizes[i];
      box.style.setProperty('--fs', f + 'px'); box.style.setProperty('--th', Math.round(f * 1.8) + 'px'); box.style.setProperty('--tw', Math.round(f * 2.4) + 'px'); box.style.setProperty('--tp', Math.round(f * 0.36) + 'px');
      if (tr.scrollWidth <= tr.clientWidth + 1 && (!sl || sl.scrollWidth <= sl.clientWidth + 1)) break;
    }
    L.placeBtns();
  };
  L.placeBtns = function () {
    if (!$('stage').classList.contains('ptop')) return;
    var p = $('panel'), y = (p.classList.contains('on') ? p.offsetHeight : 0) + 10;
    $('check').style.top = y + 'px'; $('mic').style.top = y + 'px'; $('again').style.top = y + 'px';
  };
  L.panel = function (node) { var p = $('panel'); p.innerHTML = ''; if (node) { p.appendChild(node); p.classList.add('on'); } else { p.classList.remove('on'); L.replay = null; } rpMount(); L.placeBtns(); };

  /* ---------- haut-parleur dans la zone de texte : réécouter la phrase (le « ? » garde les indices).
     Il se place au début de la première ligne du bandeau (les cases de la phrase, les choix ou les lettres). ---------- */
  L.replay = null;
  var rpLast = 0;
  function rpMount() {
    var old = $('replay'); if (old) old.parentNode.removeChild(old);
    var p = $('panel'); if (!L.replay || !p.classList.contains('on')) return;
    var row = p.querySelector('.slots,.choices,.lett'); if (!row) return;
    var b = el('div', 'rpl', L.icons.speaker); b.id = 'replay'; b.setAttribute('aria-label', 'Listen again');
    b.onclick = function (e) { e.stopPropagation(); var t = Date.now(); if (!L.replay || L._fin || t - rpLast < 900) return; rpLast = t; L.replay(); };
    row.insertBefore(b, row.firstChild);
  }
  L.setReplay = function (fn) { L.replay = fn || null; rpMount(); };

  /* ---------- aide « ? » : des indices, jamais la réponse ---------- */
  L.help = null;
  L.setHelp = function (fn) { L.helpLevel = 0; L.help = fn; };

  /* ---------- tuiles : une tuile = un mot ---------- */
  function cap(w, i, tk) { return (i === 0 || (tk && /[.!?]/.test(tk[i - 1].p || ''))) ? w.charAt(0).toUpperCase() + w.slice(1) : w; }
  L.build = function (o) {
    return new Promise(function (resolve) {
      var tk = o.tokens, n = tk.length, fails = 0, slots = [], tiles = [], locked = {};
      var words = tk.map(function (t) { return t.w; });
      var all = words.concat(o.extra || []);
      var order = L.shuffle(all.map(function (w, i) { return { w: w, id: i }; }));
      /* jamais deux tuiles identiques côte à côte dans le bac de départ : mélange simple, sans règle de plus */
      var box = el('div', ''), sl = el('div', 'slots'), tr = el('div', 'tray');
      box.appendChild(sl); box.appendChild(tr);
      L.cur = { type: 'build', words: words.slice(), extra: (o.extra || []).slice() };
      var chk = $('check'); chk.className = 'btn go dis'; chk.innerHTML = L.icons.check; chk.style.display = 'inline-flex';
      var slotEls = [];
      for (var i = 0; i < n; i++) { (function (i) { var s = el('div', 'slot'); s.onclick = function () { if (slots[i] != null && !locked[i]) back(i); }; sl.appendChild(s); slotEls.push(s); slots.push(null); })(i); }
      order.forEach(function (t) { var e = el('div', 'tile', t.w); t.el = e; e.onclick = function () { place(t); }; tr.appendChild(e); tiles.push(t); });
      function draw() {
        slotEls.forEach(function (s, i) {
          var t = slots[i]; s.className = 'slot' + (t ? ' fill' : '') + (locked[i] ? ' lock' : '');
          s.textContent = t ? cap(t.w, i, tk) + (tk[i].p || '') : '';
        });
        chk.classList.toggle('dis', slots.some(function (x) { return x == null; }));
      }
      function place(t) {
        if (t.el.classList.contains('used')) return; var k = slots.indexOf(null); if (k < 0) return;
        slots[k] = t; t.el.classList.add('used'); t.el.classList.remove('glow'); L.play('put'); draw();
      }
      function back(i) { var t = slots[i]; slots[i] = null; t.el.classList.remove('used'); L.play('tap'); draw(); }
      function takeTile(w) {
        var t = tiles.filter(function (x) { return x.w === w && !x.el.classList.contains('used'); })[0];
        if (t) return t;
        for (var j = 0; j < n; j++) if (slots[j] && slots[j].w === w && !locked[j]) { var tt = slots[j]; back(j); return tt; }
        return null;
      }
      function forceFirst(m) {
        for (var i = 0; i < m && i < n; i++) {
          if (locked[i]) continue;
          if (slots[i]) back(i);
          var t = takeTile(words[i]); if (!t) continue;
          slots[i] = t; t.el.classList.add('used'); t.el.classList.remove('glow'); locked[i] = true;
        }
        draw();
      }
      L.setHelp(function () {   /* le « ? » : un indice, la tuile suivante s'allume (la phrase entière, c'est le haut-parleur) */
        L.helpLevel++;
        var k = 0; while (k < n && locked[k]) k++;
        if (k >= n) return;
        var t = tiles.filter(function (x) { return x.w === words[k] && !x.el.classList.contains('used'); })[0]; if (t) t.el.classList.add('glow');
        var tw = o.twin && o.twin[words[k]], t2 = tw && tiles.filter(function (x) { return x.w === tw && !x.el.classList.contains('used'); })[0]; if (t2) t2.el.classList.add('glow');   /* mot clef d'une direction : la tuile piège s'allume aussi */
      });
      chk.onclick = async function () {
        if (chk.classList.contains('dis')) return;
        var got = slots.map(function (t) { return t.w; });
        var r = o.check ? o.check(got) : { t: got.join(' ') === words.join(' ') ? 'ok' : 'bad' };
        if (r.t === 'ok' || r.t === 'alt') {
          chk.style.display = 'none'; slotEls.forEach(function (s, i) { s.className = 'slot ok'; }); L.play('good'); L.setHelp(null); L.setReplay(null);
          L.cur = { type: 'idle' }; await L.sleep(500);
          resolve({ t: r.t, d: r.d, words: got, fails: fails, sentence: got.map(function (w, i) { return cap(w, i, tk) + (tk[i].p || ''); }).join(' ') }); return;
        }
        fails++; L.play('soft');
        var okm = slots.map(function (t, i) { return !o.check && t.w === words[i]; });
        slotEls.forEach(function (e, i) { if (!locked[i]) e.classList.add(okm[i] ? 'ok' : 'bad'); });
        chk.classList.add('dis');
        await L.sleep(800);
        slots.forEach(function (t, i) { if (locked[i] || !t) return; if (okm[i]) locked[i] = true; else { t.el.classList.remove('used'); slots[i] = null; } });
        draw();
        if (o.onFail) await o.onFail(fails, got, r);
        if (fails >= 3 && o.onModel) o.onModel();   /* après trois essais : on réécoute la phrase, le jeu ne place rien à sa place */
      };
      L.replay = o.onModel || null; draw(); L.panel(box); L.fitRow(box);
      if (o.onStart) o.onStart();
    });
  };

  /* ---------- « je l'ai dit » : le jeu ne l'entend pas, c'est la parole de l'enfant qui compte ---------- */
  /* « Your turn! » : gros mot rouge au centre, sans fond, qui jaillit puis s'efface (la voix le dit si elle existe) */
  L.cue = function (t) {
    var c = $('cue'); c.textContent = t; c.className = ''; void c.offsetWidth; c.className = 'on';
    var v = L.say('tari_yourturn', { who: 'tari', silent: true });
    return Promise.all([v, L.sleep(1600)]).then(function () { c.className = ''; });
  };
  /* la phrase de Sophia est écrite : la voix la redit (les mots s'allument), « Your turn! », puis « Again » / « I said it! ».
     Le jeu n'entend pas Sophia : c'est « I said it! » qui compte, jamais avant que la phrase ait été redite et le mot « Your turn! » passé. */
  /* instants des mots d'une voix enregistrée (secondes depuis son début), ws = les mots tels qu'affichés.
     1) on mesure où la voix parle (énergie par tranches de 10 ms) et où sont ses pauses (au moins 120 ms) ;
     2) chaque ponctuation (, . ! ? ; :) est calée sur la pause la plus proche de l'endroit attendu (jamais deux fois la même,
        dans l'ordre) : le mot qui suit part à la fin de cette pause ;
     3) entre deux repères, les mots se répartissent sur le temps parlé selon leur longueur. */
  function wordTimes(buf, ws) {
    var key = ws.join(' ');
    if (buf.__wt && buf.__wt.k === key) return buf.__wt.t;
    var c = buf.getChannelData(0), fr = Math.max(1, Math.floor(buf.sampleRate / 100)), nf = Math.floor(c.length / fr), e = [], pk = 0, i, j, k;
    for (i = 0; i < nf; i++) { var s = 0, q = 0; for (j = i * fr; j < (i + 1) * fr; j += 4) { s += c[j] * c[j]; q++; } e.push(Math.sqrt(s / q)); if (e[i] > pk) pk = e[i]; }
    var th = Math.max(pk * 0.025, 0.002), on = e.map(function (v) { return v > th; });
    for (i = 0; i < nf; i++) if (!on[i]) { j = i; while (j < nf && !on[j]) j++; if (i > 0 && j < nf && j - i < 6) for (k = i; k < j; k++) on[k] = true; i = j; }   /* une coupure de moins de 60 ms (une consonne) n'est pas une pause */
    var first = on.indexOf(true), last = on.lastIndexOf(true); if (first < 0) { first = 0; last = nf - 1; }
    var cum = [0]; for (i = 0; i < nf; i++) cum.push(cum[i] + (on[i] ? 1 : 0));
    var V = Math.max(1, cum[last + 1] - cum[first]), P = [];
    for (i = first; i <= last; i++) if (!on[i]) { j = i; while (j <= last && !on[j]) j++; if (j - i >= 12) P.push([i, j]); i = j; }
    var lens = ws.map(function (w) { return w.length + 1; }), tot = lens.reduce(function (a, b) { return a + b; }, 0), pre = [0];
    for (i = 0; i < lens.length; i++) pre.push(pre[i] + lens[i]);
    /* les ponctuations : le mot n (n > 0) commence une nouvelle partie si le mot n-1 finit par une ponctuation */
    var cand = [];
    for (var n = 1; n < ws.length; n++) if (/[,.!?;:]$/.test(ws[n - 1])) {
      var goal = cum[first] + V * pre[n] / tot;
      for (k = 0; k < P.length; k++) { var d = Math.abs(cum[P[k][0]] - goal); if (d < V * 0.22) cand.push([d, n, k]); }
    }
    cand.sort(function (a, b) { return a[0] - b[0]; });
    var acc = [];
    cand.forEach(function (x) {
      for (var m = 0; m < acc.length; m++) { var y = acc[m]; if (y[1] === x[1] || y[2] === x[2] || ((y[1] < x[1]) !== (y[2] < x[2]))) return; }
      acc.push(x);
    });
    acc.sort(function (a, b) { return a[1] - b[1]; });
    var anc = [[0, first]]; acc.forEach(function (x) { anc.push([x[1], P[x[2]][1]]); }); anc.push([ws.length, last + 1]);
    var out = [];
    for (var a = 0; a < anc.length - 1; a++) {
      var w0 = anc[a][0], f0 = anc[a][1], w1 = anc[a + 1][0], f1 = Math.max(f0 + 1, anc[a + 1][1]), cv = cum[f1] - cum[f0], ch = pre[w1] - pre[w0];
      for (n = w0; n < w1; n++) {
        if (n === w0) { var g0 = f0; while (g0 < f1 - 1 && !on[g0]) g0++; out.push(g0 / 100); continue; }
        var tg = cum[f0] + cv * (pre[n] - pre[w0]) / Math.max(1, ch), f = f0;
        while (f < f1 - 1 && (cum[f] < tg || !on[f])) f++;
        for (k = f; k < Math.min(f1, f + 8); k++) if (!on[k]) { j = k; while (j < f1 && !on[j]) j++; if (j - k >= 12 && j < f1) f = j; break; }   /* juste avant une pause : le mot vient après */
        out.push(f / 100);
      }
    }
    buf.__wt = { k: key, t: out };
    return out;
  }
  L.sayIt = function (id) {
    return new Promise(function (res) {
      var m = $('mic'), ag = $('again'), run = 0, spans = [], text = '', vts = null;
      m.className = 'btn go'; m.innerHTML = L.icons.check + ' I said it!'; ag.className = 'btn alt'; ag.innerHTML = L.icons.speaker + ' Again';
      function hide() { m.style.display = 'none'; ag.style.display = 'none'; }
      function prep() {
        var d = document.querySelector('#panel .sent'); if (!d) return;
        if (!d.querySelector('span.w')) {
          var ws = d.textContent.split(' '); d.innerHTML = '';
          ws.forEach(function (w, i) { var sp = document.createElement('span'); sp.className = 'w'; sp.textContent = w; d.appendChild(sp); if (i < ws.length - 1) d.appendChild(document.createTextNode(' ')); });
        }
        spans = [].slice.call(d.querySelectorAll('span.w')); text = d.textContent; spans.forEach(function (x) { x.classList.remove('lit'); });
      }
      /* les mots s'allument l'un après l'autre, au rythme de la voix (durée totale en ms) ; rend la main quand le dernier est allumé.
         ts (facultatif) : l'instant de chaque mot en secondes, mesuré sur la voix (vts) */
      function lightUp(total, my, ts) {
        return new Promise(function (done) {
          var tot = spans.reduce(function (a, x) { return a + x.textContent.length + 1; }, 0), c = 0, lead = Math.min(250, total * 0.08);
          spans.forEach(function (x, i) { var at = ts ? ts[i] * 1000 : lead + (total - lead) * c / tot; c += x.textContent.length + 1; setTimeout(function () { if (my === run) x.classList.add('lit'); }, at); });
          setTimeout(function () { if (my === run) done(); }, total + 120);
        });
      }
      /* pendant la voix : chaque mot s'allume quand on l'entend. Les instants viennent de la voix elle-même (les silences et
         les pauses ne font pas avancer le surlignage) et l'horloge est celle du son : jamais d'avance ni de retard qui s'accumule */
      function lightVoice(buf, st, my) {
        var ts = wordTimes(buf, spans.map(function (x) { return x.textContent; })), lat = (AC && (AC.outputLatency || AC.baseLatency)) || 0, i = 0;
        vts = ts;
        return new Promise(function (done) {
          (function f() {
            if (my !== run || !AC) return done();
            var t = AC.currentTime - st - lat + 0.06;   /* 60 ms d'avance : le temps que la couleur change */
            while (i < spans.length && ts[i] <= t) spans[i++].classList.add('lit');
            if (i < spans.length) requestAnimationFrame(f); else done();
          })();
        });
      }
      async function round(listen) {
        var my = ++run; hide(); L.cur = { type: 'listen' }; L.setHelp(null); prep();
        var dur = id ? await L.voiceDur(id) * 1000 : 0, est = dur || (700 + 60 * text.length);
        if (L.fast) est = 30;
        if (listen && id) {                       /* la voix redit la phrase, les mots s'allument au moment où la voix les dit */
          var lpOk, lp = new Promise(function (ok) { lpOk = ok; });
          var sp = L.say(id, { who: 'sophia', ear: true, onStart: function (buf, st) { (buf && !L.fast ? lightVoice(buf, st, my) : lightUp(L.fast ? 30 : est, my)).then(lpOk); } });
          sp.then(lpOk, lpOk);
          await Promise.all([sp, lp]);
          if (my !== run) return;
          spans.forEach(function (x) { x.classList.remove('lit'); });
        }
        await L.cue('Your turn!');
        if (my !== run) return;
        /* à elle : les mots s'allument tout seuls, SANS le son, un peu plus lentement que la voix ; « I said it! » ne s'active qu'à la fin */
        L.cur = { type: 'follow' }; m.className = 'btn go dis'; m.style.display = 'inline-flex'; ag.style.display = 'inline-flex'; L.placeBtns();
        L.setHelp(function () { round(true); });
        await lightUp(L.fast ? 30 : est * 1.15, my, (!L.fast && vts) ? vts.map(function (t) { return 0.15 + (t - vts[0]) * 1.15; }) : null);
        if (my !== run) return;
        L.cur = { type: 'sayit' }; m.className = 'btn go'; m.style.display = 'inline-flex'; L.play('pop');
        if (L.fast) setTimeout(function () { if (m.style.display !== 'none') m.onclick(); }, 20);
      }
      m.onclick = function () { if (m.classList.contains('dis')) return; run++; hide(); L.play('pop'); L.cur = { type: 'idle' }; res(); };
      ag.onclick = function () { L.play('tap'); round(true); };
      round(true);
    });
  };
  L.setEar = function (fn) { L.setReplay(fn); };   /* réécouter un client : le haut-parleur de la zone de texte */

  /* ---------- panneau professeur ---------- */
  function h53(s) { var a = 0xdeadbeef, b = 0x41c6ce57, i, c; for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
  L.h53 = h53;
  var TEACHER_HASH = 'wvjh9kgfqk';
  L.tpHooks = [];
  function buildTP() {
    var t = $('tp'); t.innerHTML = '<h3>Teacher</h3>' +
      '<label>Voices <input type="range" id="tpv" min="0" max="1" step="0.05"></label>' +
      '<label>Sounds <input type="range" id="tps" min="0" max="1" step="0.05"></label>' +
      '<label>Music <input type="range" id="tpmu" min="0" max="1" step="0.05"></label>' +
      '<div class="pw" id="tpx"><div class="small">Teacher password</div><input type="password" id="tpp" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"> <button id="tpok">OK</button><div id="tpm" class="small"></div></div>' +
      '<div style="margin-top:20px"><button id="tpclose">Close</button></div>';
    $('tpv').value = L.vol.voice; $('tps').value = L.vol.sfx; $('tpmu').value = (L.vol.music == null) ? 0.6 : L.vol.music;
    $('tpv').oninput = function () { L.vol.voice = +this.value; L.setVol(); };
    $('tps').oninput = function () { L.vol.sfx = +this.value; L.setVol(); };
    $('tpmu').oninput = function () { L.vol.music = +this.value; L.setVol(); };
    $('tpclose').onclick = function () { t.style.display = 'none'; };
    $('tpp').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('tpok').click(); });
    $('tpok').onclick = function () {
      var v = ($('tpp').value || '').toLowerCase().replace(/[^a-z]/g, '');
      if (h53(v) !== TEACHER_HASH && hs(v) !== 2087620619) { $('tpm').textContent = 'Not yet!'; $('tpp').value = ''; return; }   /* le mot de passe de tous les jeux (même empreinte qu'eux), ou celui de build.py */
      var x = $('tpx'); x.innerHTML = '<button id="tpskip" class="tpbtn">Skip this step</button><label>Show the guests\' words (test only) <input type="checkbox" id="tpc"></label>';
      $('tpskip').onclick = function () { t.style.display = 'none'; L.skip(); };
      $('tpc').checked = !!L.vol.caps; $('tpc').onchange = function () { L.vol.caps = this.checked ? 1 : 0; L.setVol(); };
      var sk = el('label', '', 'Skip button &#9654;&#9654; (test only) <input type="checkbox" id="tpk">'); x.appendChild(sk);
      $('tpk').checked = !!L.vol.skip; $('tpk').onchange = function () { L.vol.skip = this.checked ? 1 : 0; L.setVol(); skipBtn(); };
      L.tpHooks.forEach(function (f) { f(x); });
    };
  }
  /* ---------- professeur : bouton « passer » (case du panneau, pour tester vite). Chaque appui coupe la phrase en cours ;
     si un exercice attend, il y répond juste à la place de l'élève (mêmes gestes qu'elle : tuiles, choix, lettres, « I said it! »). ---------- */
  function qs(sel) { return document.querySelector(sel); }
  function qa(sel) { return [].slice.call(document.querySelectorAll(sel)); }
  function clickV(sel, v) { var e = qs(sel + '[data-v="' + v + '"]'); if (e) e.click(); }
  L.skip = function () {
    var c = L.cur || {}, t = c.type;
    L.stopVoice();
    var rs = $('rskip'); if (rs && !rs.classList.contains('hide') && rs.offsetParent) { rs.click(); return; }
    var rn = qs('.roomnext'); if (rn) { rn.click(); return; }
    if (t === 'build') {
      qa('#panel .slot.fill').forEach(function (e) { if (!e.classList.contains('lock')) e.click(); });
      var sl = qa('#panel .slot');
      c.words.forEach(function (w, i) {
        if (sl[i] && sl[i].classList.contains('lock')) return;
        var tl = qa('#panel .tray .tile').filter(function (e) { return e.textContent === w && !e.classList.contains('used'); })[0]; if (tl) tl.click();
      });
      setTimeout(function () { $('check').click(); }, 80);
    } else if (t === 'spell') {
      for (var i = 0; i < c.target.length + 2; i++) clickV('.key', '<');
      c.target.split('').forEach(function (ch) { clickV('.key', ch === ' ' ? '_' : ch); });
      setTimeout(function () { $('check').click(); }, 80);
    } else if (t === 'listen' || t === 'follow' || t === 'sayit') { var m = $('mic'); m.classList.remove('dis'); m.onclick(); }
    else if (t === 'choice') clickV('.choice', c.answer);
    else if (t === 'rows') { var r = $('row_' + c.avail[0]); if (r) r.click(); }
    else if (t === 'find') clickV('.hotb', c.answer);
    else if (t === 'job') clickV('.jobcard', c.answer);
    else if (t === 'fav') { var f = qs('.choice.fav'); if (f) f.click(); }
  };
  function skipBtn() {
    var b = $('tskip'); if (!b) { b = el('button', 'cst', L.icons.ffwd); b.id = 'tskip'; b.setAttribute('aria-label', 'Skip'); b.onclick = function (e) { e.stopPropagation(); L.skip(); }; $('stage').appendChild(b); }
    b.style.display = L.vol.skip ? 'flex' : 'none';
  }
  function hs(t) { var h = 5381; for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h; }   /* empreinte des autres jeux */
  L.openTP = function () { var t = $('tp'); if (!t.innerHTML) buildTP(); t.style.display = t.style.display === 'block' ? 'none' : 'block'; };

  /* ---------- démarrage ---------- */
  L.start = async function (cfg) {
    var st = $('stage');
    st.innerHTML =
      '<div id="bgwrap" class="layer"></div><div id="mapv" class="layer hide"></div><div id="actors" class="layer"></div><div id="fgwrap" class="layer"></div>' +
      '<div id="card"></div><div id="panel"></div><div id="bubble" style="display:none"></div>' +
      '<div id="check" class="btn go hide" style="display:none"></div><div id="mic" class="btn" style="display:none"></div><div id="again" class="btn alt" style="display:none"></div><div id="cue"></div>' +
      '<div id="ear" class="roundbtn" style="left:490px;top:430px"></div>' +
      '<button id="home" class="cst" aria-label="Home">' + L.icons.home + '</button><button id="gear" class="cst" aria-label="Teacher">' + L.icons.gear + '</button>' +
      '<button id="help" class="cst" aria-label="Help">' + L.icons.help + '</button><div id="toast"></div><div id="fade"></div><div id="tp"></div>' +
      '<div id="boot" class="screen"><h1>' + cfg.title + '</h1><h2>' + cfg.subtitle + '</h2><div class="barwrap"><div id="bootbar"></div></div><div id="bootpct">Loading… 0%</div><button id="bootgo" class="btn hide">▶ Play</button></div>';
    $('home').onclick = function () { location.href = 'snowberry.html'; };
    $('gear').onclick = function () { L.openTP(); };
    skipBtn();
    $('help').onclick = function () { if (L.help) L.help(); };
    fit();
    var vix = L.loadVoiceIndex(), mix = L.loadMusicIndex();
    var bar = $('bootbar'), pct = $('bootpct');
    await L.loadAssets(cfg.assets, function (p) { bar.style.width = Math.floor(p * 100) + '%'; pct.textContent = 'Loading… ' + Math.floor(p * 100) + '%'; });
    bar.style.width = '100%'; pct.textContent = (L.failed > 3) ? 'Some pictures did not load. Please open this page from the website.' : 'Ready!';
    await vix; await mix; if (!Object.keys(L.vIdx).length && !L.fast) pct.textContent += '  (teacher: no voices found. Open the game from a web address such as http://localhost:8000, not by double-clicking the file.)';
    var go = $('bootgo'); go.classList.remove('hide'); go.style.display = 'inline-flex';
    await new Promise(function (r) { go.onclick = function () { L.initAudio(); r(); }; if (L.fast) setTimeout(function () { go.onclick(); }, 30); });
    $('boot').style.display = 'none';
    L.ready = true;
    cfg.run();
  };

  /* ---------- écran des règles (lues à voix haute, impossibles à passer la première fois) ---------- */
  L.rules = async function (o) {
    var scr = el('div', 'screen'); scr.id = 'rules';
    var ic = [['ear', 'Listen'], ['tiles', 'Build'], ['mic', 'Say it']];
    var tilesSvg = S('<rect x="6" y="18" width="22" height="26" rx="5"/><rect x="36" y="18" width="22" height="26" rx="5"/><path d="M14 31h6M44 31h6"/>');
    var html = '<div class="steps3">';
    ic.forEach(function (c, i) { html += (i ? '<div class="arrow3">&rsaquo;</div>' : '') + '<div class="step3" id="r' + i + '">' + (c[0] === 'tiles' ? tilesSvg : L.icons[c[0]]) + '<span>' + c[1] + '</span></div>'; });
    html += '</div><div class="cap" id="rcap"></div><button id="rskip" class="btn hide" style="margin-top:20px;position:absolute;right:40px;bottom:30px">&#9654;&#9654;</button>';
    scr.innerHTML = html; $('stage').appendChild(scr);
    var seen = L.load(o.key, 0), skipped = false;
    if (seen) { var b = $('rskip'); b.classList.remove('hide'); b.onclick = function () { skipped = true; L.stopVoice(); }; }
    for (var i = 0; i < o.lines.length && !skipped; i++) {
      var ln = o.lines[i]; if (ln.step != null) { for (var k = 0; k < 3; k++) $('r' + k).classList.toggle('on', k === ln.step); }
      var rc = $('rcap'); rc.style.fontSize = ''; rc.textContent = (L.LINES[ln.id] || {}).t || '';
      for (var fs = 40; fs > 24 && rc.scrollWidth > 1530; fs -= 2) rc.style.fontSize = fs + 'px';   /* la phrase tient toujours sur UNE ligne */
      await L.say(ln.id, { who: ln.who || 'tari', silent: true });
    }
    await L.sleep(400);
    L.save(o.key, 1); scr.remove();
  };
})();

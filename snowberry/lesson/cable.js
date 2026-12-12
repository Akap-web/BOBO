/* Leçon 2 : la carte et la radio (Tom perdu), la réparation du téléphérique, la cabine, la fête. */
(function () {
  var C = window.CAB, L = window.L, $ = L.$, el = L.el, P = C.P;
  /* taille de Tom selon sa place sur la carte : minuscule au fond, un peu plus grand près du lac (proportions du décor : un banc fait ~30 px de large) */
  function th(y) { return Math.round(26 - (y - 265) * 0.02); }   /* taille de Tom sur la carte, à l'échelle du décor : ≈ 26 px au banc, 20 px devant la gare (sa porte ≈ 21 px) */
  var T = null;

  /* ---------- Tom sur la carte ---------- */
  function tomMake(x, y, pose) {
    var e = el('div', 'tomm'); e.style.height = th(y) + 'px'; var im = el('img'); e.appendChild(im); $('actors').appendChild(e);
    T = { el: e, im: im, x: x, y: y, pose: pose || 'radio', flip: false };
    /* gros plan : sur la carte Tom est tout petit, ses expressions sont doublées dans une bulle en haut à gauche, à droite de l'accueil */
    var z = el('div', 'tomz'), zi = el('div', 'tzin'), zb = el('div', 'tzb'), zim = el('img'); zb.appendChild(zim); zi.appendChild(zb); z.appendChild(zi); $('stage').appendChild(z); T.z = z; T.zb = zb; T.zim = zim;
    var shim = L.actors.tom = { cx: x, top: y - th(y), talk: function (on) { tomBob(on); if (on) z.classList.add('talk'); else z.classList.remove('talk'); }, set: function () {}, mood: function () {}, remove: function () { e.remove(); z.remove(); delete L.actors.tom; T = null; } };
    tomSet(T.pose); place(x, y);
  }
  /* centre du gros plan dans chaque image de pose (en pixels de l'image, hauteur 620) : la tête et le haut du corps */
  var ZF = { radio: [114, 62], walk: [202, 52], thorns: [240, 58], wet: [66, 60], bump: [124, 93], joy: [200, 83] };
  /* Tom et son gros plan bougent ensemble : le petit saut de la marche (et de la parole) part au même instant, au même rythme */
  function tomBob(on) { if (!T) return; T.im.classList.toggle('bob', !!on); T.zb.classList.toggle('bob', !!on); }
  /* le sens de la marche : sur la carte on retourne le cadre de Tom (l'image garde son saut), dans le gros plan on retourne l'image autour de son visage */
  function tomFlip() { if (!T) return; T.el.style.transform = 'translate(-50%,-100%)' + (T.flip ? ' scaleX(-1)' : ''); T.zim.style.transform = T.flip ? 'scaleX(-1)' : ''; }
  function tomSet(p) {
    if (!T) return; T.pose = p; T.im.src = L.img['tompose_' + p];
    var f = ZF[p] || ZF.radio, k = 0.73;   /* 260 px de l'image dans un cadre de 190 px */
    T.zim.src = L.img['tompose_' + p]; T.zim.style.left = Math.round(95 - f[0] * k) + 'px'; T.zim.style.top = Math.round(95 - (f[1] + 60) * k) + 'px'; T.zim.style.transformOrigin = Math.round(f[0] * k) + 'px 50%'; tomFlip();
    T.z.classList.remove('pz'); void T.z.offsetWidth; T.z.classList.add('pz');
  }
  function place(x, y) {
    if (!T) return; T.x = x; T.y = y; T.el.style.left = x + 'px'; T.el.style.top = y + 'px'; T.el.style.height = th(y) + 'px';
    var a = L.actors.tom; if (a) { a.cx = x; a.top = y - th(y); }
    var f = $('fog'); if (f) { f.style.setProperty('--fx', (x / 16) + '%'); f.style.setProperty('--fy', ((y - 14) / 9) + '%'); }
  }
  /* le brouillard est épais au départ ; il ne s'éclaircit qu'à mesure que Tom avance (la trouée autour de lui s'agrandit) */
  /* plus Tom avance, plus le brouillard s'éclaircit (en 2 s, sans à-coup), très légèrement au début, davantage près du téléphérique ; il ne se dissipe en entier qu'une fois Tom à la gare */
  function fogStep(n) {
    var f = $('fog'); if (!f) return;
    var FO = [.985, .969, .953, .937, .89, .78, .74], FO2 = [.80, .786, .772, .758, .70, .58, .54];   /* après le pont (« path ») puis tout près de la gare (« far ») : nettement plus clair */
    var a0 = parseFloat(f.style.getPropertyValue('--fo')) || .985, b0 = parseFloat(f.style.getPropertyValue('--fo2')) || .80, a1 = FO[Math.min(n, 6)], b1 = FO2[Math.min(n, 6)], t0 = performance.now();
    (function g(now) { var k = Math.min(1, ((now || performance.now()) - t0) / (L.fast ? 10 : 2000)); f.style.setProperty('--fo', (a0 + (a1 - a0) * k).toFixed(3)); f.style.setProperty('--fo2', (b0 + (b1 - b0) * k).toFixed(3)); if (k < 1) requestAnimationFrame(g); })();
  }
  function fogWalk() { var f = $('fog'); if (!f) return; f.style.setProperty('--r0', '26px'); f.style.setProperty('--g1', '30px'); f.style.setProperty('--g2', '56px'); f.style.setProperty('--fo', '.985'); f.style.setProperty('--fo2', '.80'); }   /* pendant la marche : très épais, on ne voit que Tom et ce qui le touche (≈ 55 px autour de lui : au rocher, on voit le gros rocher et les épines) */
  function face(dx) { if (!T) return; var f0 = T.flip; if (dx < -2) T.flip = true; else if (dx > 2) T.flip = false; if (T.flip !== f0) tomFlip(); }
  function move(a, b) {
    return new Promise(function (res) {
      var d = Math.hypot(b[0] - a[0], b[1] - a[1]), dur = L.fast ? 15 : d / 180 * 1000, t0 = performance.now(); face(b[0] - a[0]);
      (function f(now) { var k = Math.min(1, (now - t0) / dur); place(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); if (k < 1) requestAnimationFrame(f); else res(); })(t0);
    });
  }
  async function walk(pts) {
    tomSet('walk'); var iv = L.fast ? null : setInterval(function () { L.play('step'); }, 230);   /* pas rapprochés : il avance vite, comme s'il courait */ tomBob(true);
    for (var i = 1; i < pts.length; i++) await move(pts[i - 1], pts[i]);
    if (iv) clearInterval(iv); tomBob(false);
  }
  function rev(a) { return a.slice().reverse(); }

  /* ---------- une phrase de Sophia ---------- */
  async function speakIt(res, id) {
    var d = el('div', 'sent' + (res.sentence.length > 44 ? ' sm' : '')); d.textContent = res.sentence; L.panel(d);
    var p = L.sayIt(id);
    await p; L.setHelp(null); L.panel(null);
  }
  function ring(x, y, ms) { var h = el('div', 'hotb'); h.style.left = x + 'px'; h.style.top = y + 'px'; h.style.pointerEvents = 'none'; $('stage').appendChild(h); setTimeout(function () { h.remove(); }, ms || 2600); }

  /* ---------- phase 1 : la carte ---------- */
  async function findTom() {
    var spots = [], wrong = 0;
    return new Promise(function (res) {
      L.cur = { type: 'find', answer: 'bench' };
      C.FIND.forEach(function (f) {
        var h = el('div', 'hotb'); h.style.left = f.x + 'px'; h.style.top = f.y + 'px'; h.setAttribute('data-v', f.k); $('stage').appendChild(h); spots.push(h);
        h.onclick = async function () {
          if (f.k === 'bench') { L.play('tap'); spots.forEach(function (s) { s.remove(); }); L.cur = { type: 'idle' }; L.setHelp(null); res(); return; }
          L.play('soft');   /* mauvais endroit : un bip d'erreur ; Anna ne donne son conseil qu'à la toute première erreur */
          h.style.opacity = 0.35; wrong++;
          if (wrong === 1) L.say('anna_a5', { who: 'anna' });
        };
      });
      L.setHelp(function () { L.say('anna_a4', { who: 'anna' }); });
    });
  }
  async function runStep(i) {
    var S = C.STEPS[i], target = C.T(S.s), words = target.map(function (t) { return t.w; }), altW = S.alt && S.alt.s.split(' '), alts = 0;
    for (;;) {
      var r = await L.build({
        tokens: target, extra: S.extra, 
        check: function (got) { var g = got.join(' '); if (g === words.join(' ')) return { t: 'ok' }; if (altW && g === altW.join(' ')) return { t: 'alt', d: S.alt.k }; return { t: 'bad' }; },
        twin: S.twin,   /* le « ? » allume aussi la tuile piège au même endroit */
        onModel: function () { L.say(S.id, { who: 'sophia', ear: true, mask: S.mask }); },   /* le haut-parleur : la radio grésille sur le mot clef, Sophia peut encore se tromper */
        onFail: function () { return L.say('tom_sorry', { who: 'tom' }); }
      });
      await speakIt(r, r.t === 'ok' ? S.id : null);   /* phrase piège : pas de voix modèle (elle dirait la bonne direction), Sophia la dit seule */
      if (i === 0 && r.t === 'ok') await L.say('tom_okay', { who: 'tom' });
      if (r.t === 'ok') {
        await walk(C.SEG[S.seg]); tomSet('radio'); fogStep(i + 1); L.cur = { type: 'idle' };
        await L.say(S.arrive, { who: 'tom' }); return;
      }
      var A = S.alt; alts++;
      await walk(C.SEG[A.seg]); if (A.pose !== 'walk') tomSet(A.pose); else tomSet('radio');
      L.play(A.snd); await L.sleep(300); await L.say(A.line, { who: 'tom' }); if (A.line2) await L.say(A.line2, { who: 'tom' });
      await walk(rev(C.SEG[A.seg])); tomSet('radio');
      ring(P[S.to][0], P[S.to][1] - 30, 2400); await L.say('anna_a6', { who: 'anna' });
    }
  }
  async function mapPhase() {
    L.radio.tom = 1;   /* Tom est perdu dans le brouillard : on l'entend par la radio d'Anna */
    L.bg('village', true); var bd = $('bgwrap').lastChild; bd.style.transition = 'transform 22s linear'; bd.style.transformOrigin = '45% 60%'; setTimeout(function () { bd.style.transform = 'scale(1.18)'; }, 50);
    L.music('snow_theme'); L.musicPrefetch(['cable_fog']);   /* « It's Saturday… » : la toute première musique de Snowberry (celle de l'histoire de Rosa), puis la musique mystérieuse du brouillard */
    await L.say('tari_t11', { who: 'tari' });
    /* le brouillard monte peu à peu sur le village pendant « But early this morning, Tom went up the mountain… » :
       il est déjà là, épais, quand la voix dit « Now the fog is everywhere » */
    var fg0 = el('div'); fg0.id = 'fog'; fg0.style.setProperty('--fx', '-60%'); fg0.style.setProperty('--fo', '.9'); fg0.style.opacity = 0; fg0.style.transition = 'none'; $('stage').insertBefore(fg0, $('actors')); void fg0.offsetWidth;
    var d12 = L.fast ? 300 : Math.max(2500, (await L.voiceDur('tari_t12')) * 1000 * 0.95); fg0.style.transition = 'opacity ' + d12 + 'ms ease-in'; fg0.style.opacity = 1;
    await L.say('tari_t12', { who: 'tari' }); L.music('cable_fog'); await L.say('tari_t13', { who: 'tari' });   /* « Now the fog is everywhere » : le thème s'efface, la musique du brouillard arrive (elle continue sur la carte) */
    await L.fade(true); if (fg0.parentNode) fg0.remove(); await L.need(C.sets.map); L.preload(C.sets.repair); L.bg('map', true); var fog = el('div'); fog.id = 'fog'; fog.style.setProperty('--fx', '-60%'); fog.style.setProperty('--fo', '.94'); $('stage').insertBefore(fog, $('actors')); $('actors').style.zIndex = 6;   /* Anna et Tom restent nets, devant le brouillard */ await L.fade(false);
    L.music('cable_fog');   /* la musique du brouillard, en boucle jusqu'à la réparation (déjà lancée pendant « Now the fog is everywhere ») */
    var an = L.actor('anna', { name: 'anna', x: 1515, y: 900, h: 520 });   /* au premier plan, à droite, comme devant nous */ an.pose = 'radio'; an.set('radio');   /* elle parle à Tom dans sa radio : elle la garde après chaque phrase */ an.el.classList.add('enter');
    await L.say('anna_a1', { who: 'anna' }); await L.say('anna_a2', { who: 'anna' }); await L.say('anna_a3', { who: 'anna' });
    L.play('whoosh'); await L.say('tom_lost1', { who: 'tom' });
    await L.say('tom_lost2', { who: 'tom' });
    await L.rules({ key: 'cable_rules', lines: C.rules });
    L.say('anna_a4', { who: 'anna' });
    await findTom();
    L.musicPrefetch(['cable_engine']);   /* la musique de la salle des machines arrive pendant la carte */
    setTimeout(function () { if (L.harpPrep) L.harpPrep(); }, 4000);   /* la harpe du brouillard qui se lève, préparée pendant la marche */
    tomMake(P.bench[0], P.bench[1], 'radio'); L.sparks(P.bench[0], P.bench[1] - 60, 14); L.play('pop'); fog.style.setProperty('--fx', P.bench[0] / 16 + '%'); fog.style.setProperty('--fy', (P.bench[1] - 14) / 9 + '%'); fogWalk();
    await L.say('tom_where', { who: 'tom' });
    for (var i = 0; i < C.STEPS.length; i++) await runStep(i);
    tomSet('joy'); fog.style.transition = 'opacity 2s'; fog.style.opacity = 0; L.play('cheer'); L.play('chimes', 0.6);   /* le brouillard se dissipe : harpe + carillons */ L.sparks(P.station[0], P.station[1] - 60, 20);
    await L.say('tom_saved', { who: 'tom' }); await L.say('anna_a7', { who: 'anna' }); await L.say('tom_cable', { who: 'tom' });
    L.radio.tom = 0;   /* à la fête, il est là : voix normale */
    L.save('cable_phase', 1);
  }

  /* ---------- phase 2 : la réparation ---------- */
  function pickJob(order, done) {
    return new Promise(function (res) {
      var box = el('div', 'input'), row = el('div', 'choices'); box.appendChild(row);
      order.forEach(function (n) {
        var d = el('div', 'jobcard' + (n <= done ? ' used' : ''), '<img src="' + L.img['job' + n] + '">'); d.setAttribute('data-v', n);
        d.onclick = function () { L.play('tap'); d.classList.add('pick'); L.cur = { type: 'idle' }; L.setHelp(null); res(n); }; row.appendChild(d);
      });
      L.panel(box); L.cur = { type: 'job', answer: done + 1 };
      L.setReplay(function () { L.say('otto_o2', { who: 'otto' }); });
      L.setHelp(function () { L.helpLevel++; L.say('otto_o2', { who: 'otto' }); });
    });
  }
  async function repair() {
    await L.fade(true); await L.need(C.sets.repair); L.preload(C.sets.ride); L.preload(C.sets.party); L.clearActors(); var f = $('fog'); if (f) f.remove(); L.bg('engine', true);
    L.music('cable_engine');   /* la musique de la salle des machines, en boucle pendant la réparation */
    var otto = L.actor('otto', { name: 'otto', x: 1060, y: 890, h: 520 }), leo = L.actor('leo', { name: 'leo', x: 1380, y: 890, h: 520 });
    var board = el('div', 'board'); board.style.top = '100px'; var lamps = []; for (var k = 0; k < 5; k++) { var l = el('div', 'lamp'); board.appendChild(l); lamps.push(l); } $('stage').appendChild(board);
    await L.fade(false);
    await L.say('tari_t17', { who: 'tari' }); await L.say('tari_t18', { who: 'tari' });
    await L.say('otto_o1', { who: 'otto' }); await L.say('otto_o2', { who: 'otto' }); await L.say('otto_o3', { who: 'otto' }); await L.say('leo_l1', { who: 'leo' });
    var order = L.shuffle([1, 2, 3, 4, 5]), done = 0;
    while (done < 5) {
      var n = await pickJob(order, done);
      if (n !== done + 1) {
        L.play('soft'); L.panel(null); leo.mood('hmm', 1400);
        var ln = (n === 5 && done < 4) ? 'leo_l9' : (done === 0 ? 'leo_l7' : 'leo_l8');
        await L.say(ln, { who: 'leo' }); if (ln === 'leo_l8') await L.say('otto_o4', { who: 'otto' }); continue;
      }
      var J = C.JOBS[n - 1];
      var r = await L.build({ tokens: C.T(J.s), extra: J.extra, onModel: function () { L.say(J.id, { who: 'sophia', ear: true }); } });
      await speakIt(r, J.id);
      var im = el('img', 'jobfx enter'); im.src = L.img['job' + n]; im.style.height = '300px'; im.style.left = '620px'; im.style.top = '260px'; $('stage').appendChild(im); L.play(J.snd);
      await L.say(J.say, { who: 'leo' });
      await L.sleep(500); im.remove(); lamps[done].classList.add('on'); L.play('good'); done++;
    }
    await L.say('leo_l10', { who: 'leo' }); L.play('motor', 2.6); await L.say('otto_o5', { who: 'otto' }); await L.sleep(1200);
    L.save('cable_phase', 2);
    board.remove();
  }

  /* ---------- phase 3 : la cabine, puis la fête ---------- */
  async function ride() {
    await L.fade(true); await L.need(C.sets.ride); L.preload(C.sets.party); L.musicPrefetch(['marco_song']); L.clearActors(); L.bg('village', true);
    L.music('cable_ride');   /* la piste dure 24 s : toute la scène dure 24 s */
    /* la cabine SORT de la gare puis MONTE le câble : même trajet, même taille et même pince que l'ouverture de la boulangerie,
       mais parcouru à l'envers. Au départ elle est cachée dans la gare : un morceau du décor découpé par cab_house passe devant elle */
    var bd = $('bgwrap').lastChild, d = L.dim.bg_village || [1920, 1072], s = Math.max(1600 / d[0], 900 / d[1]);
    var K = d[0] * s / 2752, OX = (1600 - d[0] * s) / 2, OY = (900 - d[1] * s) / 2;
    var body = el('img'), bar = el('img'); body.src = L.img.cab_body; bar.src = L.img.cab_top;
    [body, bar].forEach(function (im) { im.style.cssText = 'position:absolute;left:0;top:-200px;pointer-events:none'; bd.appendChild(im); });
    var hx = OX + 240 * K, hy = OY + 739.65 * K, hw = 481.63 * K, hh = hw * 210 / 280, mk = 'url(' + L.img.cab_house + ')';
    var hs = el('div'); hs.style.cssText = 'position:absolute;pointer-events:none;left:' + hx + 'px;top:' + hy + 'px;width:' + hw + 'px;height:' + hh + 'px;background-repeat:no-repeat';
    hs.style.backgroundImage = 'url(' + L.img.bg_village + ')'; hs.style.backgroundSize = (d[0] * s) + 'px ' + (d[1] * s) + 'px'; hs.style.backgroundPosition = (OX - hx) + 'px ' + (OY - hy) + 'px';
    hs.style.webkitMaskImage = mk; hs.style.maskImage = mk; hs.style.webkitMaskSize = '100% 100%'; hs.style.maskSize = '100% 100%'; bd.appendChild(hs);
    function along(u) { var pts = C.CABLE, n = pts.length - 1, f = Math.max(0, Math.min(.9999, u)) * n, i = Math.floor(f), r = f - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r]; }
    function size(u) { function ss(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); } return u < .667 ? .68 + .22 * ss(u / .667) : .9 - .32 * ss((u - .667) / .333); }
    function place(u) {
      var p = along(u), z = size(u), a = along(Math.max(0, u - .01)), b = along(Math.min(.9999, u + .01));
      var ang = Math.atan2(a[1] - b[1], a[0] - b[0]) * 180 / Math.PI, w = 82 * z * K, x = OX + (p[0] - 40.4 * z) * K, y = OY + (p[1] - 17.5 * z) * K;
      [body, bar].forEach(function (im) { im.style.width = w + 'px'; im.style.left = x + 'px'; im.style.top = y + 'px'; });
      bar.style.transformOrigin = (40.4 * z * K) + 'px ' + (17.5 * z * K) + 'px'; bar.style.transform = 'rotate(' + (ang + 31).toFixed(2) + 'deg)';
    }
    var t0 = 0, DUR = L.fast ? 300 : 21000, TOTAL = L.fast ? 10 : 24000, T0 = Date.now(); place(1);
    function frame(now) { if (!t0) t0 = now; var t = Math.min(1, (now - t0) / DUR); place(1 - t); if (t < 1 && body.parentNode) requestAnimationFrame(frame); }
    bd.style.transition = 'none'; bd.style.transformOrigin = '22% 72%'; bd.style.transform = 'scale(1.22)'; await L.fade(false);
    requestAnimationFrame(frame); setTimeout(function () { bd.style.transition = 'transform ' + (DUR / 1000) + 's linear'; bd.style.transform = 'scale(1)'; }, 60);
    L.play('motor', 3); await L.say('otto_o6', { who: 'otto' }); await L.sleep(Math.max(10, TOTAL - (Date.now() - T0)));
  }
  async function cheerAll(mood) { Object.keys(L.actors).forEach(function (k) { var a = L.actors[k]; if (a.set) a.set(mood || 'joy'); if (a.hop) a.hop(); }); L.play('cheer'); }
  async function sayBuild(def) {
    var r = await L.build({ tokens: C.T(def.s), extra: def.extra, onModel: function () { L.say(def.id, { who: 'sophia', ear: true }); } });
    await speakIt(r, def.id); L.play('pop');
  }
  function chooseFav() {
    return new Promise(function (res) {
      var box = el('div', 'input'), row = el('div', 'choices'); box.appendChild(row);
      C.TOAST.fav.forEach(function (f) { var d = el('div', 'choice fav', '<img class="favimg" src="' + L.img[f.img] + '">'); d.setAttribute('data-v', f.k); d.onclick = function () { L.play('tap'); d.classList.add('sel'); res(f); }; row.appendChild(d); });
      L.panel(box); L.cur = { type: 'fav' };
    });
  }
  /* ---------- feu d'artifice dans le ciel de la fête : dessiné par le code, sur un canvas entre le décor et les personnages.
     Pas de nouvelle fusée pendant que le bandeau des tuiles est ouvert (pour ne pas distraire), pas de « boum » pendant qu'une voix parle. ---------- */
  function fireworks() {
    var W = 1600, H = 470, cv = el('canvas', 'fwx'); cv.width = W; cv.height = H; $('actors').appendChild(cv);
    var g = cv.getContext('2d'), sp = [], rk = [], wait = 700, last = 0;
    var COL = [[255, 214, 94], [255, 110, 110], [126, 224, 255], [185, 140, 255], [141, 255, 154], [255, 157, 226], [255, 250, 235]];
    var ZONES = [[90, 640, 60, 220], [760, 1400, 40, 105], [1440, 1560, 60, 190]];   /* le ciel libre : à gauche, au-dessus de l'auberge, à droite */
    function col() { return COL[Math.floor(Math.random() * COL.length)]; }
    function launch(big, type, zi) {
      var z = ZONES[zi != null ? zi % 3 : (Math.random() < 0.5 ? 0 : (Math.random() < 0.65 ? 1 : 2))], tx = z[0] + Math.random() * (z[1] - z[0]), ty = z[2] + Math.random() * (z[3] - z[2]);
      rk.push({ sx: tx + Math.random() * 80 - 40, tx: tx, ty: ty, t: 0, d: 850 + Math.random() * 300, big: big, type: type || 'peony', c: col() });
    }
    var lastBoom = 0;
    /* peony = la boule classique ; ring = un anneau net ; crackle = des étincelles qui scintillent ; willow = le saule doré qui retombe lentement */
    function burst(r) {
      var ty = r.type, n = r.big ? 110 : 80, v0 = r.big ? 4.4 : 3.5, c2 = col();
      if (r.big === 2) { n = 160; v0 = 5.6; }   /* le bouquet final : les plus grosses bombes */
      if (ty === 'willow') { n = r.big ? 130 : 90; v0 = r.big === 2 ? 4.2 : 3.4; } else if (ty === 'ring') n = 72;
      for (var i = 0; i < n; i++) {
        var a = i / n * Math.PI * 2 + Math.random() * 0.12, v = ty === 'ring' ? v0 * (0.94 + Math.random() * 0.06) : v0 * (0.55 + Math.random() * 0.45);
        var p = { x: r.tx, y: r.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, dec: 0.010 + Math.random() * 0.008, c: Math.random() < 0.3 ? c2 : r.c };
        if (ty === 'willow') { p.c = Math.random() < 0.8 ? [255, 196, 98] : [255, 240, 200]; p.dec = 0.0055 + Math.random() * 0.004; p.gr = 0.075; p.tw = 1; }
        else if (ty === 'crackle') { p.tw = 1; p.dec = 0.008 + Math.random() * 0.006; }
        sp.push(p);
      }
      var now = performance.now(); if (!L._fin && now - lastBoom > 110) { lastBoom = now; L.play('boom', r.big); }   /* pas plus d'un « boum » tous les 110 ms : fort, mais jamais saturé */
    }
    function frame(now) {
      if (!cv.parentNode) return;
      var dt = last ? Math.min(50, now - last) : 16.7, k = dt / 16.7; last = now;
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,' + Math.min(1, 0.2 * k).toFixed(3) + ')'; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      wait -= dt; if (wait <= 0 && !$('panel').classList.contains('on')) { launch(false); wait = 1200 + Math.random() * 1600; }
      for (var i = rk.length - 1; i >= 0; i--) {
        var r = rk[i]; r.t += dt; var p = Math.min(1, r.t / r.d), e = 1 - Math.pow(1 - p, 2.2), x = r.sx + (r.tx - r.sx) * e, y = H + (r.ty - H) * e;
        g.fillStyle = 'rgba(255,225,170,.95)'; g.fillRect(x - 1.5, y - 2, 3, 4);
        if (p >= 1) { burst(r); rk.splice(i, 1); }
      }
      for (var j = sp.length - 1; j >= 0; j--) {
        var s = sp[j]; s.x += s.vx * k; s.y += s.vy * k; s.vy += (s.gr || 0.045) * k; s.vx *= Math.pow(0.985, k); s.vy *= Math.pow(0.985, k); s.life -= s.dec * k;
        if (s.life <= 0) { sp.splice(j, 1); continue; }
        g.fillStyle = 'rgba(' + s.c[0] + ',' + s.c[1] + ',' + s.c[2] + ',' + (s.tw && Math.random() < 0.35 ? s.life * 0.2 : s.life).toFixed(2) + ')'; g.fillRect(s.x - 2, s.y - 2, 4, 4);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    /* le bouquet final (après « Goodbye, and see you soon! ») : ça monte en cadence, une rafale, puis tout le ciel s'allume d'un coup */
    return { finale: function () {
      var T = ['peony', 'ring', 'crackle', 'willow'], t = 0, i;
      function at(d, big, ty, zi) { setTimeout(function () { if (cv.parentNode) launch(big, ty, zi); }, L.fast ? 10 : d); }
      for (i = 0; i < 14; i++) { t += 420 - i * 18; at(t, i % 3 === 0, T[i % 4], i); }   /* ≈ 4 s : de plus en plus vite */
      for (i = 0; i < 18; i++) { t += 120; at(t, true, T[(i + 1) % 4], i); }           /* ≈ 2 s : la rafale */
      t += 700;
      for (i = 0; i < 12; i++) at(t + i * 25, 2, i % 3 === 2 ? 'willow' : (i % 3 ? 'crackle' : 'peony'), i);   /* le bouquet : 12 d'un coup sur tout le ciel */
      at(t + 1500, 2, 'willow', 1); at(t + 1600, 2, 'willow', 0); at(t + 1700, 2, 'willow', 2);         /* et trois saules dorés pour finir */
    } };
  }
  /* ---------- le gâteau de Rosa : il apparaît au-dessus de sa bulle pendant « This cake is for you », puis vient vers Sophia ---------- */
  /* le gâteau de Rosa : il apparaît dans ses mains, à sa taille (≈ un quart de sa hauteur), puis elle le tend vers nous :
     il vient au centre de l'écran en grandissant, comme s'il passait à travers l'écran jusqu'à Sophia */
  function showCake() {
    var a = L.actors.rosa, c = el('img', 'cakefx'); c.src = L.img.cake; $('stage').appendChild(c);
    var w0 = a ? Math.round(a.h * 0.26) : 52, x0 = a ? a.cx + a.h * 0.05 : 340, y0 = a ? a.top + a.h * 0.55 : 790, w1 = 400, X = 940, Y = 340;   /* près du centre, un peu au-dessus et à droite : jamais sur le texte de la bulle de Rosa ; devant tous les personnages (z-index 950) */
    c.style.width = w0 + 'px'; c.style.left = Math.round(x0 - w0 / 2) + 'px'; c.style.top = Math.round(y0 - w0 / 2) + 'px';
    void c.offsetWidth; c.className = 'cakefx on'; L.play('pop');
    setTimeout(function () {
      if (!c.parentNode) return;
      var tr = 'translate(' + Math.round(X - x0) + 'px,' + Math.round(Y - y0) + 'px) scale(' + (w1 / w0).toFixed(3) + ')';
      c.className = 'cakefx on go'; c.style.webkitTransform = tr; c.style.transform = tr;
    }, L.fast ? 10 : 1000);
    return c;
  }
  function cakeOff(c) { c.classList.add('off'); setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 700); }
  /* fête : sur ce grand tableau les personnages sont petits ; celui qui parle apparaît en gros plan, dans le coin du haut
     de son côté (comme Tom dans le brouillard). Le gros plan est une copie vivante du personnage : il cligne, sourit et
     ouvre la bouche en même temps que lui. ZP = [x, y, diamètre] du cercle autour de sa tête dans son image (en pixels de l'image) : du haut du chapeau ou des cheveux jusqu'au menton, visage au centre */
  var ZP = { baumann: [188, 92, 235], mei: [124, 82, 205], rosa: [165, 92, 215], lena: [142, 92, 230], hana: [195, 88, 205], tom: [146, 84, 205], leo: [146, 82, 200], otto: [128, 95, 210], anna: [134, 80, 200], lily: [138, 80, 200], marco_cello: [272, 92, 215] };
  function speakerZoom() {
    var z = el('div', 'tomz spkz'), zi = el('div', 'tzin'); z.appendChild(zi); z.style.opacity = 0; $('stage').appendChild(z);
    var cur = null, cl = null, raf = 0, hideT = 0;
    function sync() {
      if (!cur || !cl) return;
      var o = cur.el.children, c = cl.children;
      for (var i = 0; i < o.length && i < c.length; i++) { c[i].style.display = o[i].style.display; c[i].style.opacity = o[i].style.opacity; }
      raf = requestAnimationFrame(sync);
    }
    return {
      show: function (a) {
        var zp = ZP[a.name], d = L.dim[a.name + '_base'] || L.dim[a.name]; if (!zp || !d) return;
        clearTimeout(hideT);
        if (cur !== a) {
          cancelAnimationFrame(raf); if (cl) cl.remove();
          var H = d[1], ZD = 240, s = ZD / zp[2];   /* ZD = diamètre intérieur du médaillon (core.css, .spkz) */
          cl = a.el.cloneNode(true); cl.className = 'actor';
          cl.style.cssText = 'position:absolute;left:' + Math.round(ZD / 2 - zp[0] * s) + 'px;top:' + Math.round(ZD / 2 - zp[1] * s) + 'px;height:' + Math.round(H * s) + 'px;width:' + Math.round(d[0] * s) + 'px';
          for (var i = 0; i < cl.children.length; i++) cl.children[i].style.height = Math.round(H * s) + 'px';
          zi.appendChild(cl); cur = a;
          var left = a.cx < 800;   /* le coin du haut, du côté du personnage */
          z.style.left = left ? '112px' : (1600 - 112 - 250) + 'px';
          z.classList.remove('pz'); void z.offsetWidth; z.classList.add('pz'); sync();
        }
        var p = $('panel'); z.style.top = (p.classList.contains('on') && $('stage').classList.contains('ptop') ? p.offsetHeight + 12 : 12) + 'px';
        z.classList.add('talk'); z.style.opacity = 1;
      },
      hide: function (a) { if (a !== cur) return; z.classList.remove('talk'); hideT = setTimeout(function () { z.style.opacity = 0; }, 250); }
    };
  }
  async function party() {
    await L.fade(true); await L.need(C.sets.party); L.clearActors(); L.bg('party', true);
    $('stage').classList.add('ptop');   /* sur ce tableau, le bandeau des tuiles est en haut : les personnages sont sur la place, en bas */
    C.PARTY.forEach(function (p, n) { var a = L.actor(p[0], { name: p[1] === 'marco_cello' ? 'marco_cello' : p[0], x: p[2], y: p[3], h: Math.round(C.PERSP.k * (p[3] - C.PERSP.horizon) * (p[4] || 1)) }); a.el.style.zIndex = p[3]; a.el.classList.add('enter'); a.el.style.animationDelay = (n * 0.08) + 's'; });
    var zp = speakerZoom();
    Object.keys(L.actors).forEach(function (k) { var a = L.actors[k], t0 = a.talk; if (!t0) return; a.talk = function (on) { t0.call(a, on); if (on) zp.show(a); else zp.hide(a); }; });
    await L.fade(false); L.play('cheer'); var fw = fireworks(); L.music('marco_song');   /* la chanson de Marco en boucle pendant toute la fête */
    await L.say('tari_t19', { who: 'tari' });
    await sayBuild(C.TOAST.thanks); cheerAll(); await L.sleep(900);
    await sayBuild(C.TOAST.wonderful); await L.sleep(500);
    await L.say('tari_fav', { who: 'tari' });   /* la narratrice : « What was your favourite moment? » */
    var f = await chooseFav(); L.panel(null);
    await sayBuild(f); cheerAll(); await L.sleep(700);
    await sayBuild(C.TOAST.back); cheerAll(); await L.sleep(900);
    for (var i = 0; i < C.BYE.length; i++) {
      var b = C.BYE[i], a = L.actors[b[0]]; if (a) { a.hop(); a.set('joy'); }
      var cake = b[1] === 'rosa_r1' ? showCake() : null;
      await L.say(b[1], { who: b[0] });
      if (cake) { await L.sleep(L.fast ? 10 : 1300); cakeOff(cake); }
      if (b[0] === 'marco') {   /* c'est Marco qui joue : sa chanson monte quelques secondes, il se balance avec son violoncelle */
        if (L.musicNow() === 'marco_song') { L.musicBoost(true); if (a) a.el.classList.add('bob'); await L.sleep(L.fast ? 10 : 7000); L.musicBoost(false); if (a) a.el.classList.remove('bob'); }
        else { L.play('song'); await L.sleep(L.fast ? 10 : 4600); }
      }
    }
    await L.say('tari_t20', { who: 'tari' }); await L.say('tari_t21', { who: 'tari' }); fw.finale();
    L.save('cable_phase', 3); L.save('cable_done', 1);
    var h = el('button', 'btn endhome cst', L.icons.home); h.onclick = function () { location.href = 'snowberry.html'; }; $('stage').appendChild(h);
  }

  L.tpHooks.push(function (x) {
    function b(t, f) { var e = el('button', 'tpbtn', t); e.onclick = f; x.appendChild(e); }
    b('Start again (the map)', function () { L.save('cable_phase', 0); location.reload(); });
    b('Go to the cable car repair', function () { L.save('cable_phase', 1); location.reload(); });
    b('Go to the village party', function () { L.save('cable_phase', 2); location.reload(); });
    b('Hear the rules again', function () { L.save('cable_rules', 0); location.reload(); });
  });
  window.CAB_main = async function () {
    var ph = L.load('cable_phase', 0); if (ph >= 3) ph = 0;
    /* chargement progressif : on commence par les images de la phase où l'on reprend, puis la suivante */
    var order = [C.sets.map, C.sets.repair, C.sets.ride, C.sets.party].slice(ph);
    L.preload(order[0]); if (order[1]) L.preload(order[1]);
    if (ph < 1) await mapPhase();
    if (ph < 2) await repair();
    await ride(); await party();
  };
})();

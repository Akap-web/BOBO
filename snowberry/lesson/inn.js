/* Leçon 1 : l'auberge. Sophia tient la réception et enregistre cinq clients. Tout le contenu est dans inn_data.js. */
(function () {
  var I = window.INN, L = window.L, $ = L.$, el = L.el;
  var ICON = { name: 'name', spell: 'letters', nights: 'moon', alone: 'two', bf: 'clock', view: 'view', else_: 'chat' };
  var sfx = function (r) { return r.replace('_', ''); };
  var busy = false, LF = false;
  var AUTO = 0;   /* nombre de premiers clients pour qui la voix lit la question AVANT la construction (0 = jamais : c'est le haut-parleur au début de la ligne qui la donne) */

  function rowVal(row, html, isText) { var v = $('v_' + row); if (isText) v.textContent = html; else v.innerHTML = html; }

  /* ---------- une phrase de Sophia : tuiles, puis « dis-la à voix haute » ---------- */
  async function speakIt(res, id) {
    var d = el('div', 'sent' + (res.sentence.length > 44 ? ' sm' : '')); d.textContent = res.sentence; L.panel(d);
    var p = L.sayIt(id);
    await p; L.setHelp(null); L.panel(null);
  }
  async function sophia(q, g, auto, failSay) {
    if (auto) await L.say(q.id, { who: 'sophia', ear: true });
    var r = await L.build({
      tokens: I.T(q.s), extra: q.extra,
      onModel: function () { L.say(q.id, { who: 'sophia', ear: true }); },
      onFail: failSay ? function () { return L.say(g.id + '_sorry', { who: g.id }); } : null
    });
    await speakIt(r, q.id);
  }

  /* ---------- widgets de réponse ---------- */
  function choose(items, correct, kind) {
    return new Promise(function (res) {
      var box = el('div', 'input'), row = el('div', 'choices'); box.appendChild(row);
      L.shuffle(items).forEach(function (it) {
        var b = el('div', 'choice ' + (it.cls || ''), it.html || ''); if (it.bg) b.style.backgroundImage = 'url(' + it.bg + ')'; b.setAttribute('data-v', it.v);
        b.onclick = function () { L.play('tap'); b.classList.add('sel'); res({ ok: it.v === correct, v: it.v, show: it.show, text: it.text }); };
        row.appendChild(b);
      });
      L.panel(box); L.cur = { type: 'choice', kind: kind, answer: correct };
    });
  }
  function spellWidget(g) {
    return new Promise(function (res) {
      var target = g.sur, typed = '';
      var box = el('div', 'input'), lt = el('div', 'lett'), ks = el('div', 'keys kc'), chk = $('check');
      function draw() {
        lt.innerHTML = '';
        for (var i = 0; i < target.length; i++) { if (target[i] === ' ') lt.appendChild(el('div', 'lbox sp')); else lt.appendChild(el('div', 'lbox', typed[i] && typed[i] !== ' ' ? typed[i] : '')); }
        chk.classList.toggle('dis', typed.length !== target.length);
      }
      function key(c, cls, html) { var k = el('div', 'key ' + (cls || ''), html || c); k.setAttribute('data-v', c); k.onclick = function () { L.play('tap'); if (c === '<') typed = typed.slice(0, -1); else if (typed.length < target.length) typed += (c === '_' ? ' ' : c); draw(); }; ks.appendChild(k); }
      'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function (c) { key(c); });
      key('_', 'wide', '&nbsp;'); key('<', 'wide', L.icons.back);
      box.appendChild(lt); box.appendChild(ks);
      chk.className = 'btn go dis'; chk.innerHTML = L.icons.check; chk.style.display = 'inline-flex';
      chk.onclick = function () { if (chk.classList.contains('dis')) return; chk.style.display = 'none'; res({ ok: typed === target, show: typed, text: true }); };
      L.panel(box); draw(); L.cur = { type: 'spell', target: target };
    });
  }
  async function answerLoop(g, row, mk) {
    var id = g.id + '_' + sfx(row), A = L.actors[g.id];
    L.setEar(function () { L.say(id, { who: g.id, ear: true }); });
    L.setHelp(function () { L.say(id, { who: g.id, ear: true }); });
    for (;;) {
      var v = await mk();
      if (v.ok) { L.setEar(null); L.setHelp(null); return v; }
      $('panel').style.pointerEvents = 'none'; L.play('soft');
      await L.say(g.id + '_hmm', { who: g.id }); if (A) A.mood('hmm', 900);
      await L.sleep(500); await L.say(id, { who: g.id, ear: true });
      $('panel').style.pointerEvents = '';
    }
  }
  function widgetFor(g, row) {
    if (row === 'name') return function () { return choose(g.names.map(function (n) { return { v: n, html: '<span class="nm">' + n + '</span>', show: n, text: true }; }), g.names[0], 'name'); };
    if (row === 'spell') return function () { return spellWidget(g); };
    if (row === 'nights') return function () { var a = []; for (var n = 1; n <= 10; n++) a.push({ v: String(n), cls: 'num', html: String(n), show: String(n), text: true }); return choose(a, String(g.nights), 'nights'); };
    if (row === 'alone') return function () { return choose([{ v: '1', html: L.icons.one, show: '1', text: true }, { v: '2', html: L.icons.two, show: '2', text: true }], String(g.people), 'alone'); };
    if (row === 'bf') return function () {
      var o = [g.bf].concat(g.bfx).map(function (t) { return { v: t[0] + ':' + t[1], cls: 'clk', html: L.clockSvg(t[0], t[1]), show: '<span class="clkrow">' + L.clockSvg(t[0], t[1]) + '<span class="dg">' + t[0] + ':' + (t[1] < 10 ? '0' : '') + t[1] + '</span></span>' }; });
      return choose(o, g.bf[0] + ':' + g.bf[1], 'bf');
    };
    if (row === 'view') return function () {
      var mk = function (k, n) { return { v: k, cls: 'pic', bg: L.img['bg_' + n], show: '<div class="mini" style="background-image:url(' + L.img['bg_' + n] + ')"></div>' }; };
      return choose([mk('yes', 'room_view'), mk('no', 'room_quiet')], g.view, 'view');
    };
  }

  /* ---------- la fiche de réservation ---------- */
  function buildCard() {
    var c = $('card'); c.innerHTML = ''; c.style.display = 'block';
    I.ROWS.forEach(function (r) {
      var d = el('div', 'row todo'); d.id = 'row_' + r; d.setAttribute('data-row', r);
      d.innerHTML = L.icons[ICON[r]] + '<div class="val" id="v_' + r + '"></div><div class="tick">&#10003;</div>';
      c.appendChild(d);
    });
    $('row_' + (LF ? 'name' : 'spell')).classList.add('lock'); $('row_else_').classList.add('lock');
  }
  function pickRow(done) {
    return new Promise(function (res) {
      var avail = I.ROWS.filter(function (r) { return done.indexOf(r) < 0; });
      var first = LF ? 'spell' : 'name', second = LF ? 'name' : 'spell';
      avail = avail.filter(function (r) { return !(r === second && done.indexOf(first) < 0) && !(r === 'else_' && done.length < 6); });
      L.cur = { type: 'rows', avail: avail };
      avail.forEach(function (r) {
        var d = $('row_' + r); d.classList.remove('lock');
        d.style.cursor = 'pointer'; d.style.pointerEvents = 'auto';
        d.onclick = function () { if (busy) return; busy = true; L.play('tap'); avail.forEach(function (x) { $('row_' + x).onclick = null; $('row_' + x).classList.remove('pulse'); }); d.classList.add('asked'); res(r); };
      });
      L.setHelp(function () { var d = $('row_' + avail[0]); d.classList.add('pulse'); });
    });
  }

  async function doRow(g, i, row) {
    var q = I.Q[row], A = L.actors[g.id];
    if (row === 'spell') {   /* d'abord « And what's your last name? », le client le dit, puis « How do you spell that? » */
      await sophia(I.Q.last, g, i < AUTO, true);
      await L.say(g.id + '_last', { who: g.id, ear: true });
    }
    await sophia(q, g, i < AUTO, true);
    if (row === 'else_') {
      await L.say(g.id + '_else', { who: g.id, ear: true });
      L.setEar(function () { L.say(g.id + '_else', { who: g.id, ear: true }); });
      await sophiaAnswer(g);
      L.setEar(null);
      await L.say(g.id + '_thanks', { who: g.id }); if (A) A.mood('joy', 1400);
      rowVal(row, '&#10003;'); return;
    }
    await L.say(g.id + '_' + sfx(row), { who: g.id, ear: true });
    var v = await answerLoop(g, row, widgetFor(g, row));
    rowVal(row, v.show, v.text);
    L.panel(null); L.play('pop');
  }
  async function sophiaAnswer(g) {
    var id = g.ans.id;
    var r = await L.build({ tokens: I.T(g.ans.s), extra: g.ans.extra, onModel: function () { L.say(id, { who: 'sophia', ear: true }); },
      onFail: function () { return L.say(g.id + '_sorry', { who: g.id }); } });
    await speakIt(r, id);
  }

  /* ---------- un client ---------- */
  /* chargement progressif : les images d'un client (i = 0 à 4 : son accueil, sa chambre et la mini-image des deux chambres),
     ou celles de la photo finale (i = 5) ; on les attend avant d'entrer dans la scène, et on charge déjà celles du suivant */
  var musOn = false;
  function setFor(i) {
    if (i >= I.guests.length) { var f = ['bg_inn_night']; ['tom', 'clara', 'hana', 'marco', 'lily'].forEach(function (c) { f = f.concat(I.sprites(c)); }); return f; }
    var g = I.guests[i]; return [g.time === 'pm' ? 'bg_reception_day' : 'bg_reception_eve', 'bg_room_view', 'bg_room_quiet'].concat(I.sprites(g.id));
  }
  /* Mr Weber est très occupé en cuisine : pendant l'accueil, il ne passe au bar que de temps en temps, quelques secondes (fondu) */
  var wv = 0;
  function weberStop() { wv++; var a = L.actors.weber; if (a) a.remove(); }
  function weberVisits() {
    var my = ++wv;
    function later(ms, f) { setTimeout(function () { if (my === wv) f(); }, L.fast ? 60 : ms); }
    function visit() {
      if (L.actors.weber) return later(20000, visit);
      var A = L.actor('weber', { name: 'weber', x: 1430, y: 790, h: 400 }); A.el.style.opacity = 0; void A.el.offsetWidth; A.el.style.opacity = 1;
      later(6000 + Math.random() * 3000, function () {
        A.el.style.opacity = 0; setTimeout(function () { if (L.actors.weber === A) A.remove(); }, 600);
        later(35000 + Math.random() * 30000, visit);
      });
    }
    later(12000 + Math.random() * 15000, visit);
  }
  async function guest(g, i) {
    busy = true;
    await L.need(setFor(i)); L.preload(setFor(i + 1));
    if (I.guests[i + 1] && I.guests[i + 1].time === 'eve') L.musicPrefetch(['inn_eve']);
    L.clearActors(); L.bg(g.time === 'pm' ? 'reception_day' : 'reception_eve', true); $('card').style.display = 'none';
    /* musique : le thème de Marco pour sa visite (réception puis chambre), sinon l'ambiance du moment (le soir : inn_eve, et inn_day tant qu'elle n'existe pas) */
    musOn = true; L.music(g.id === 'marco' ? 'marco_theme' : (g.time === 'pm' ? 'inn_day' : 'inn_eve'), { fallback: 'inn_day' });
    weberVisits();
    var A = L.actor(g.id, { name: g.id, x: 638, y: 1131, h: 835 }); A.el.classList.add('enter'); L.play('bell');
    await L.fade(false); await L.sleep(500);
    var gq = I.greet[g.time];
    await sophia(gq, g, i < AUTO, false);
    await L.say(g.id === 'tom' ? 'tom_hi' : g.id + '_hello', { who: g.id });
    buildCard(); L.play('pop'); busy = false;
    var done = [];
    while (done.length < I.ROWS.length) {
      var r = await pickRow(done);
      await doRow(g, i, r);
      done.push(r); var d = $('row_' + r); d.classList.remove('asked'); d.classList.add('done'); busy = false;
    }
    await L.sleep(500);
    await sophia(I.key, g, i < AUTO, false);
    await giveKey(g); await L.sleep(300);
    await reveal(g);
    L.save('inn_prog', i + 1);
    if (i === 1) {   /* Mr Weber sort de sa cuisine et vient au comptoir, à la place des clients, féliciter Sophia (avant : sur l'écran noir) */
      L.clearActors(); L.bg(g.time === 'pm' ? 'reception_day' : 'reception_eve', true);
      var W = L.actor('weber', { name: 'weber', x: 638, y: 1131, h: 835 }); W.el.classList.add('enter');
      await L.fade(false); await L.sleep(400);
      await L.say('weber_w5', { who: 'weber' });
      await L.sleep(L.fast ? 10 : 700); await L.fade(true); L.clearActors();
    }
  }
  /* la clef : elle apparaît sur le comptoir, puis Sophia la donne au client */
  async function giveKey(g) {
    var k = el('img', 'keyfx'); k.src = L.img.key; $('stage').appendChild(k);
    L.play('key'); void k.offsetWidth; k.className = 'keyfx pop';
    await L.sleep(1300);
    k.className = 'keyfx give'; L.play('whoosh'); await L.sleep(L.fast ? 20 : 900);
    k.remove();
  }
  async function reveal(g) {
    await L.fade(true); weberStop(); $('card').style.display = 'none'; L.clearActors(); L.setEar(null);
    L.bg(g.room === 'view' ? 'room_view' : 'room_quiet', true);
    /* le client se tient sur le plancher, devant le lit (et non sur le pied du lit) */
    var K = L.actor('guest', { name: g.id, x: 1010, y: 885, h: 620 }); K.set('joy'); K.el.classList.add('enter'); L.play('whoosh');
    /* la clef, retournée vers la serrure de la porte de droite, tout près d'elle et à sa taille (pointe juste avant le trou) */
    var kh = g.room === 'view' ? [1523, 611] : [1448, 658];
    var k = el('img', 'keyfx room'); k.src = L.img.key; k.style.left = (kh[0] - 116) + 'px'; k.style.top = (kh[1] - 18) + 'px';   /* le bout de la clef (tournée à l'horizontale) juste devant le trou */ $('stage').appendChild(k);
    await L.fade(false); L.sparks(1010, 470, 18); L.play('cheer');
    /* un bouton pour quitter la chambre : l'élève regarde tant qu'elle veut */
    var nb = el('button', 'btn go roomnext', 'Continue &#10140;'); $('stage').appendChild(nb);
    await new Promise(function (res) { nb.onclick = function () { L.play('pop'); res(); }; if (L.fast) setTimeout(res, 40); });
    nb.remove(); k.remove();
    await L.fade(true);
  }

  /* ---------- final : la photo devant l'auberge ---------- */
  async function finale() {
    await L.need(setFor(I.guests.length));
    L.clearActors(); $('card').style.display = 'none'; L.bg('inn_night', true); L.music('inn_night', { fallback: 'inn_night' }); await L.fade(false);
    await L.say('tari_t9', { who: 'tari', silent: false });
    await L.say('tari_t10', { who: 'tari' });
    var xs = [345, 535, 725, 915, 1105, 1295], ks = ['weber', 'tom', 'clara', 'hana', 'marco', 'lily'];
    ks.forEach(function (k, n) { var a = L.actor(k, { name: k, x: xs[n], y: 845, h: 376 }); a.set('joy'); a.el.classList.add('enter');   /* tous en pose souriante dès l'arrivée : les poses de base n'ont pas toutes le même sourire */ a.el.style.animationDelay = (n * 0.12) + 's'; });
    L.play('cheer'); await L.sleep(900);
    await L.say('clara_photo', { who: 'clara' });
    var f = el('div', 'flash'); $('stage').appendChild(f); await L.sleep(300); f.style.opacity = 1; L.play('click'); await L.sleep(180); f.style.opacity = 0; ['tom', 'clara', 'hana', 'marco', 'lily', 'weber'].forEach(function (k) { L.actors[k].set('joy'); });
    L.sparks(800, 380, 24); await L.sleep(1300);
    /* la joie dure un instant, puis tout le monde reprend son expression de base (c'est elle qui cligne des yeux ; le sprite « joie » n'a pas de clignement) */
    Object.keys(L.actors).forEach(function (k) { var a = L.actors[k]; if (a && a.set && a.cur === 'joy') a.set('base'); });
    await L.say('weber_w6', { who: 'weber' });
    await L.say('weber_w7', { who: 'weber' });
    L.save('inn_prog', 5); L.save('inn_done', 1);
    var h = el('button', 'btn endhome cst', L.icons.home); h.onclick = function () { location.href = 'snowberry.html'; }; $('stage').appendChild(h);
  }

  /* ---------- panneau professeur : les boutons protégés par le code ---------- */
  L.tpHooks.push(function (x) {
    function b(t, f) { var e = el('button', 'tpbtn', t); e.onclick = f; x.appendChild(e); }
    b('Start again (guest 1)', function () { L.save('inn_prog', 0); location.reload(); });
    for (var n = 1; n <= 5; n++) (function (n) { b('Go to guest ' + n, function () { L.save('inn_prog', n - 1); location.reload(); }); })(n);
    b('Hear the rules again', function () { L.save('inn_rules', 0); location.reload(); });
  });

  async function main() {
    $('stage').classList.add('ptop');
    /* ordre de la vraie réception (nom de famille, épeler, prénom) dès que les deux nouvelles voix existent ; ?lf=1 le force pour les essais */
    LF = /[?&]lf=1/.test(location.search) || (L.hasVoice('sophia_q_last1') && L.hasVoice('sophia_q_name2'));
    if (LF) { I.Q.last = I.QLF.last; I.Q.name = I.QLF.name; I.ROWS = ['spell', 'name', 'nights', 'alone', 'bf', 'view', 'else_']; }
    L.bg('reception_day', true);
    /* chargement progressif : les images du premier client (puis du suivant) arrivent pendant l'intro ;
       la musique ne démarre qu'une fois celles du premier client là, pour ne pas leur prendre la connexion */
    var p0 = L.load('inn_prog', 0); if (p0 >= 5) p0 = 0;
    L.preload(setFor(p0)); L.preload(setFor(p0 + 1));
    L.need(setFor(p0), true).then(function () { if (!musOn) { musOn = true; L.music('inn_day'); } L.musicPrefetch(['inn_day', 'marco_theme']); });
    if (!L.load('inn_rules', 0)) {   /* la réception est vide au début : Mr Weber est dans sa cuisine */
      var inK = false;
      for (var q = 0; q < I.story.length; q++) {
        /* Mr Weber parle depuis sa cuisine (« I'm very busy in the kitchen ») : on y va pour ses quatre phrases */
        if (I.story[q].who === 'weber' && !inK) { inK = true; await L.fade(true); L.clearActors(); L.bg('kitchen', true); L.actor('weber', { name: 'weber', x: 960, y: 858, h: 470 }); await L.fade(false); }
        await L.say(I.story[q].id, { who: I.story[q].who });
      }
      if (inK) { await L.fade(true); L.clearActors(); L.bg('reception_day', true); await L.fade(false); }   /* Mr Weber reste dans sa cuisine */
    }
    await L.rules({ key: 'inn_rules', lines: I.rules });
    var p = L.load('inn_prog', 0); if (p >= 5) p = 0;
    for (var i = p; i < I.guests.length; i++) await guest(I.guests[i], i);
    await finale();
  }
  window.INN_main = main;
})();

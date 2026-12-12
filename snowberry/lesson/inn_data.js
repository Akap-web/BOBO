/* Leçon 1 : la réception de l'auberge. Le contenu vit ici, pas dans le code (inn.js). */
(function () {
  /* T("Good afternoon! Welcome to the Snowberry Inn.") -> une tuile par mot ; la ponctuation est posée par le jeu */
  function T(s) {
    return s.split(' ').map(function (x, i) {
      var m = x.match(/^(.*?)([.,!?]*)$/), w = m[1], p = m[2];
      if (i === 0) w = w.charAt(0).toLowerCase() + w.slice(1);
      else if (/^[A-Z][a-z]+$/.test(w) && !/[.!?]/.test(((s.split(' ')[i - 1]) || '').slice(-1)) && ['Snowberry', 'Inn'].indexOf(w) < 0 && w !== 'Rosa') { /* mot normal */ }
      return p ? { w: w, p: p } : { w: w };
    });
  }
  /* les majuscules au milieu d'une phrase (Snowberry, Inn, Rosa's) restent telles quelles ; "It" après un point devient "it" : le jeu remet la majuscule */
  function T2(s) { var t = T(s); t.forEach(function (k, i) { if (i > 0 && /[.!?]/.test(t[i - 1].p || '') && /^[A-Z]/.test(k.w) && ['Snowberry', 'Inn'].indexOf(k.w) < 0) k.w = k.w.charAt(0).toLowerCase() + k.w.slice(1); }); return t; }
  window.INN = {
    T: T2,
    Q: {
      name:  { id: 'sophia_q_name',   s: "What's your first name, please?",  extra: ['last', 'my'] },
      last:  { id: 'sophia_q_last',   s: "And what's your last name, please?", extra: ['first', 'my'] },
      spell: { id: 'sophia_q_spell',  s: "How do you spell that, please?",   extra: ['spells', 'what'] },
      nights:{ id: 'sophia_q_nights', s: "How many nights are you staying?", extra: ['much', 'stay'] },
      alone: { id: 'sophia_q_alone',  s: "Are you travelling alone?",        extra: ['is', 'travel'] },
      bf:    { id: 'sophia_q_bf',     s: "What time would you like breakfast?", extra: ['do', 'lunch'] },
      view:  { id: 'sophia_q_view',   s: "Would you like a room with a view?", extra: ['window', 'do'] },
      else_: { id: 'sophia_q_else',   s: "Do you need anything else?",       extra: ['want', 'something'] }
    },
    /* ordre « réception réelle » : d'abord le nom de famille (la réservation est à ce nom), puis l'épeler, puis le prénom.
       Il n'est actif que si les deux nouvelles voix de Sophia sont enregistrées (sinon : l'ancien ordre, qui a ses voix). */
    QLF: {
      last: { id: 'sophia_q_last1', s: "What's your last name, please?",       extra: ['first', 'my'] },
      name: { id: 'sophia_q_name2', s: "And what's your first name, please?", extra: ['last', 'my'] }
    },
    ROWS: ['name', 'spell', 'nights', 'alone', 'bf', 'view', 'else_'],
    greet: {
      pm:  { id: 'sophia_greet_pm',  s: "Good afternoon! Welcome to the Snowberry Inn.", extra: ['morning', 'evening'] },
      eve: { id: 'sophia_greet_eve', s: "Good evening! Welcome to the Snowberry Inn.",   extra: ['afternoon', 'morning'] }
    },
    key: { id: 'sophia_key', s: "Here's your key. Have a nice stay!", extra: ['my', 'enjoy'] },
    guests: [
      { id: 'tom',   time: 'pm',  room: 'quiet', names: ['Tom', 'Tim', 'Tony'],       first: 'TOM',   sur: 'BAKER', nights: 4,  people: 1, bf: [6, 30],  bfx: [[7, 30], [6, 0], [5, 30]],  view: 'no',
        ans: { id: 'sophia_a_tom',   s: "Yes, there's a shop next to the bakery.", extra: ['isn\'t', 'opposite'] } },
      { id: 'hana',  time: 'pm',  room: 'quiet', names: ['Hana', 'Anna', 'Hannah'],   first: 'HANA',  sur: 'BERG',  nights: 7,  people: 2, bf: [8, 0],   bfx: [[8, 30], [7, 0], [9, 0]],    view: 'no',
        ans: { id: 'sophia_a_hana',  s: "Yes, you can put them in the office behind the desk.", extra: ['under', 'kitchen'] } },
      { id: 'marco', time: 'pm',  room: 'view',  names: ['Marco', 'Mario', 'Mark'],   first: 'MARCO', sur: 'ROSSI', nights: 4,  people: 1, bf: [9, 30],  bfx: [[8, 30], [9, 0], [10, 30]],  view: 'yes',
        ans: { id: 'sophia_a_marco', s: "Yes, you can, but not after ten o'clock, please.", extra: ['before', 'eleven'] } },
      { id: 'clara', time: 'eve', room: 'view',  names: ['Clara', 'Carla', 'Kara'],   first: 'CLARA', sur: 'WOOD',  nights: 5,  people: 1, bf: [5, 45],  bfx: [[6, 45], [5, 15], [6, 15]],  view: 'yes',
        ans: { id: 'sophia_a_clara', s: "Go up to the lake. The view is beautiful there.", extra: ['down', 'here'] } },
      { id: 'lily',  time: 'eve', room: 'view',  names: ['Lily', 'Lucy', 'Lola'],     first: 'LILY',  sur: 'CHEN',  nights: 10, people: 1, bf: [7, 30],  bfx: [[7, 0], [8, 30], [6, 30]],   view: 'yes',
        ans: { id: 'sophia_a_lily',  s: "Rosa's bakery is next to the inn. It opens at seven o'clock.", extra: ['near', 'closes'] } }
    ],
    story: [
      { id: 'tari_t1', who: 'tari' }, { id: 'tari_t2', who: 'tari' }, { id: 'tari_t3', who: 'tari' },
      { id: 'weber_w1', who: 'weber' }, { id: 'weber_w2', who: 'weber' }, { id: 'weber_w3', who: 'weber' }, { id: 'weber_w4', who: 'weber' }
    ],
    rules: [{ id: 'tari_t4' }, { id: 'tari_t5', step: 1 }, { id: 'tari_t6', step: 0 }, { id: 'tari_t7' }, { id: 'tari_t8' }],
    /* chargement progressif : « assets » = l'intro seulement (avant Play) ; le reste vient après Play, un client à l'avance (inn.js : setFor) */
    assets: ['bg_reception_day', 'bg_kitchen', 'key', 'bell', 'suitcase']
  };
  /* les images d'un personnage (Clara n'a pas de pose « joy ») */
  window.INN.sprites = function (c) { return ['base', 'blink', 'joy', 'talk', 'hmm', 'mouth'].filter(function (s) { return !(c === 'clara' && s === 'joy'); }).map(function (s) { return c + '_' + s; }); };
  window.INN.assets = window.INN.assets.concat(window.INN.sprites('weber'));
})();

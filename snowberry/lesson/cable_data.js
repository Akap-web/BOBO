/* Leçon 2 : Tom perdu dans le brouillard, le téléphérique, la fête. Contenu ici, logique dans cable.js. */
(function () {
  function T(s) {
    var t = s.split(' ').map(function (x, i) { var m = x.match(/^(.*?)([.,!?]*)$/), w = m[1]; if (i === 0) w = w.charAt(0).toLowerCase() + w.slice(1); return m[2] ? { w: w, p: m[2] } : { w: w }; });
    t.forEach(function (k, i) { if (i > 0 && /[.!?]/.test(t[i - 1].p || '') && /^[A-Z]/.test(k.w)) k.w = k.w.charAt(0).toLowerCase() + k.w.slice(1); });
    return t;
  }
  window.CAB = {
    T: T,
    /* points en coordonnées de la scène 1600 x 900, sur la carte bg_map */
    P: {
      bench: [1115, 265], rock: [1295, 515], thorns: [1395, 520], lake: [1040, 572], lakein: [1090, 632], bridge: [955, 560], under: [946, 570],
      path: [880, 570], along: [780, 660], loop: [850, 690], far: [650, 578], mid: [790, 584], station: [575, 553]
    },
    SEG: {
      bench_rock: [[1115, 265], [1160, 282], [1230, 292], [1300, 312], [1365, 335], [1405, 365], [1405, 400], [1370, 440], [1335, 478], [1295, 515]],
      rock_thorns: [[1295, 515], [1335, 505], [1395, 520]],
      rock_lake: [[1295, 515], [1240, 545], [1180, 553], [1110, 562], [1040, 572]],
      lake_lakein: [[1040, 572], [1065, 600], [1090, 632]],
      lake_bridge: [[1040, 572], [995, 582], [955, 562]],
      bridge_under: [[955, 560], [946, 570]],
      bridge_path: [[955, 560], [920, 558], [880, 570]],
      path_far: [[880, 570], [800, 585], [720, 580], [650, 578]],
      path_along: [[880, 570], [830, 620], [780, 660], [800, 700], [860, 690], [850, 640], [820, 600]],
      far_mid: [[650, 578], [720, 580], [790, 584]],
      far_station: [[650, 578], [610, 565], [575, 553]]
    },
    /* une direction = une phrase ; « alt » = une phrase qui se comprend mais qui mène Tom au mauvais endroit */
    STEPS: [
      { id: 'sophia_d1', s: 'Go down the path.', extra: ['left', 'bridge'], from: 'bench', to: 'rock', seg: 'bench_rock', arrive: 'tom_at_rock', alt: null },
      { id: 'sophia_d2', s: 'Turn left at the big rock.', extra: ['right', 'lake'], from: 'rock', to: 'lake', seg: 'rock_lake', arrive: 'tom_at_lake',
        alt: { s: 'turn right at the big rock', k: 'thorns', seg: 'rock_thorns', pose: 'thorns', line: 'tom_thorns', snd: 'ouch', hot: 'rock' } },
      { id: 'sophia_d3', s: 'Go past the lake.', extra: ['into', 'rock'], from: 'lake', to: 'bridge', seg: 'lake_bridge', arrive: 'tom_at_bridge',
        alt: { s: 'go into the lake', k: 'wet', seg: 'lake_lakein', pose: 'wet', line: 'tom_wet', snd: 'splash', hot: 'lake' } },
      { id: 'sophia_d4', s: 'Go across the bridge.', extra: ['under', 'path'], from: 'bridge', to: 'path', seg: 'bridge_path', arrive: 'tom_at_path',
        alt: { s: 'go under the bridge', k: 'bump', seg: 'bridge_under', pose: 'bump', line: 'tom_bump', snd: 'bonk', hot: 'bridge' } },
      { id: 'sophia_d5', s: 'Follow the cobbled path.', extra: ['go', 'along', 'river'], from: 'path', to: 'far', seg: 'path_far', arrive: 'tom_gotit',
        alt: { s: 'go along the river', k: 'river', seg: 'path_along', pose: 'walk', line: 'tom_along', line2: 'tom_circles', snd: 'step', hot: 'path' } },
      { id: 'sophia_d6', s: 'Stop at the station.', extra: ['bridge', 'go'], from: 'far', to: 'station', seg: 'far_station', arrive: 'tom_at_station',
        alt: { s: 'stop at the bridge', k: 'which', seg: 'far_mid', pose: 'walk', line: 'tom_which', snd: 'step', hot: 'bridge' } }
    ],
    /* les lieux où Tom peut être (quand Sophia doit le retrouver) */
    FIND: [{ k: 'bench', x: 1115, y: 250 }, { k: 'rock', x: 1245, y: 490 }, { k: 'lake', x: 1090, y: 630 }, { k: 'station', x: 540, y: 530 }],
    JOBS: [
      { n: 1, id: 'sophia_r1', s: 'First, clean the wheels.', extra: ['finally', 'brake'], say: 'leo_l2', snd: 'wheel' },
      { n: 2, id: 'sophia_r2', s: 'Then, put oil on the wheels.', extra: ['first', 'in'], say: 'leo_l3', snd: 'drip' },
      { n: 3, id: 'sophia_r3', s: 'After that, tighten the bolts.', extra: ['before', 'then'], say: 'leo_l4', snd: 'clank' },
      { n: 4, id: 'sophia_r4', s: 'Next, check the brake.', extra: ['first', 'power'], say: 'leo_l5', snd: 'click' },
      { n: 5, id: 'sophia_r5', s: 'Finally, turn on the power.', extra: ['first', 'off'], say: 'leo_l6', snd: 'zap' }
    ],
    TOAST: {
      thanks: { id: 'sophia_p_thanks', s: 'Thank you, everyone!', extra: ['please', 'hello'] },
      wonderful: { id: 'sophia_p_wonderful', s: 'I had a wonderful time in Snowberry.', extra: ['have', 'terrible'] },
      fav: [
        { k: 'bakery', id: 'sophia_p_bakery', s: 'My favourite moment was when the bakery opened.', img: 'rosa_base', extra: ['best', 'where'] },
        { k: 'inn', id: 'sophia_p_inn', s: 'My favourite moment was when I helped at the inn.', img: 'weber_base', extra: ['best', 'where'] },
        { k: 'tom', id: 'sophia_p_tom', s: 'My favourite moment was when I saved Tom in the fog.', img: 'tom_base', extra: ['best', 'where'] }
      ],
      back: { id: 'sophia_p_back', s: "I'll come back one day!", extra: ['never', 'yesterday'] }
    },
    BYE: [
      ['rosa', 'rosa_r1'], ['baumann', 'baumann_b1'], ['mei', 'mei_m1'], ['lena', 'lena_n1'], ['hana', 'hana_bye'], ['lily', 'lily_bye'],
      ['marco', 'marco_song'], ['anna', 'anna_a8'], ['otto', 'otto_o7'], ['leo', 'leo_l11'], ['tom', 'tom_bye']
    ],
    PARTY: [['baumann', 'baumann_base'], ['mei', 'mei_base'], ['rosa', 'rosa_base'], ['lena', 'lena_base'], ['hana', 'hana_base'], ['tom', 'tom_base'], ['leo', 'leo_base'], ['otto', 'otto_base'], ['anna', 'anna_base'], ['lily', 'lily_base'], ['marco', 'marco_cello']],
    rules: [{ id: 'tari_t14' }, { id: 'tari_t15', step: 1 }, { id: 'tari_t16' }],
    /* chargement progressif : « assets » = la première scène seulement (le village, avant Play) ;
       chaque phase attend ses images (« sets », cable.js : need), et celles de la phase suivante se chargent pendant la précédente */
    assets: ['bg_village']
  };
  var spr = function (c) { return ['base', 'blink', 'joy', 'talk', 'hmm', 'mouth'].map(function (s) { return c + '_' + s; }); };
  window.CAB.sets = {
    map: ['bg_map', 'anna_base', 'anna_radio', 'tompose_radio', 'tompose_walk', 'tompose_wet', 'tompose_thorns', 'tompose_bump', 'tompose_joy'],
    repair: ['bg_engine', 'leo_base', 'leo_hmm', 'job1', 'job2', 'job3', 'job4', 'job5'].concat(spr('otto')),
    ride: ['bg_village', 'cabin'],
    party: ['bg_party', 'baumann_base', 'mei_base', 'rosa_base', 'lena_base', 'lena_joy', 'leo_base', 'leo_hmm', 'anna_base', 'anna_radio', 'marco_cello', 'weber_base']
      .concat(spr('otto'), spr('tom'), spr('hana'), spr('lily'))
  };
})();

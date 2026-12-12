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
      bench: [1115, 265], rock: [1295, 515], thorns: [1395, 520], lake: [1060, 546], lakein: [1085, 612], bridge: [955, 560], under: [946, 570],
      path: [880, 570], along: [780, 660], loop: [850, 690], far: [650, 578], mid: [790, 584], station: [552, 561]
    },
    SEG: {
      bench_rock: [[1115, 265], [1160, 282], [1230, 292], [1300, 312], [1365, 335], [1405, 365], [1405, 400], [1370, 440], [1335, 478], [1295, 515]],
      rock_thorns: [[1295, 515], [1335, 505], [1395, 520]],
      /* Tom reste sur le chemin de terre au-dessus du lac (l'ancien tracé longeait la rive, les pieds dans l'eau) */
      rock_lake: [[1295, 515], [1265, 530], [1235, 541], [1180, 543], [1120, 544], [1060, 546]],
      lake_lakein: [[1060, 546], [1068, 580], [1085, 612]],
      lake_bridge: [[1060, 546], [1030, 550], [1000, 556], [975, 561], [955, 562]],
      bridge_under: [[955, 560], [946, 570]],
      bridge_path: [[955, 560], [920, 558], [880, 570]],
      path_far: [[880, 570], [800, 585], [720, 580], [650, 578]],
      path_along: [[880, 570], [850, 584], [815, 592], [785, 604], [765, 618], [745, 608], [760, 595], [790, 588], [830, 582], [855, 577]],   /* il tourne en rond sur la rive, sans traverser la rivière */
      far_mid: [[650, 578], [720, 580], [790, 584]],
      far_station: [[650, 578], [610, 566], [552, 561]]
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
    /* la fête : [qui, image, x, y des pieds, facteur de taille], tous sur les pavés de la place, en perspective :
       hauteur d'une personne (1,70 m) = PERSP.k x (y des pieds - PERSP.horizon), calée sur le décor (la porte verte de
       l'auberge : 138 px pour 2,1 m à y 690 ; les chaises du café : ≈ 80 px à y 780) ; soit ≈ 125 px près des portes,
       165 px à la fontaine, 200 px au premier plan. Marco est assis avec son violoncelle (0,8).
       Personne sur la fontaine (bassin : x 680-880, y 735-825) ; ceux de devant ne cachent pas ceux du fond. */
    PERSP: { horizon: 450, k: 0.466 },
    PARTY: [['baumann', 'baumann_base', 190, 875], ['mei', 'mei_base', 470, 785], ['rosa', 'rosa_base', 330, 878], ['lena', 'lena_base', 560, 880],
      ['hana', 'hana_base', 590, 770], ['tom', 'tom_base', 912, 805], ['leo', 'leo_base', 1000, 762], ['otto', 'otto_base', 1290, 800],
      ['anna', 'anna_base', 1120, 790], ['lily', 'lily_base', 1060, 880], ['marco', 'marco_cello', 1420, 880, 0.8]],   /* tous les pieds sur les pavés libres : ni chaise, ni marche, ni banc, ni pot de fleurs */
    /* le câble avant de la vue du village, le même que dans l'ouverture de la boulangerie (snowberry.html, CABLES.c2) :
       coordonnées de la carte 2752 x 1536 ; la cabine le descend jusque dans la gare */
    CABLE: [[1500, -123], [1420, -49], [1360, 6], [1320, 43], [1280, 80], [1240, 118], [1200, 157], [1160, 196], [1120, 236], [1080, 276], [1040, 317], [1000, 358], [960, 400],
      [920, 442], [880, 485], [840, 528], [800, 572], [760, 615], [720, 660], [680, 704], [640, 749], [600, 794], [560, 840], [500, 900], [460, 940]],
    rules: [{ id: 'tari_t14' }, { id: 'tari_t15', step: 1 }, { id: 'tari_t16' }],
    /* chargement progressif : « assets » = la première scène seulement (le village, avant Play) ;
       chaque phase attend ses images (« sets », cable.js : need), et celles de la phase suivante se chargent pendant la précédente */
    assets: ['bg_village']
  };
  var spr = function (c) { return ['base', 'blink', 'joy', 'talk', 'hmm', 'mouth'].map(function (s) { return c + '_' + s; }); };
  window.CAB.sets = {
    map: ['bg_map', 'anna_base', 'anna_radio', 'tompose_radio', 'tompose_walk', 'tompose_wet', 'tompose_thorns', 'tompose_bump', 'tompose_joy'],
    repair: ['bg_engine', 'leo_base', 'leo_hmm', 'job1', 'job2', 'job3', 'job4', 'job5'].concat(spr('otto')),
    ride: ['bg_village', 'cab_body', 'cab_top', 'cab_house'],
    party: ['bg_party', 'baumann_base', 'mei_base', 'rosa_base', 'lena_base', 'lena_joy', 'leo_base', 'leo_hmm', 'anna_base', 'anna_radio', 'marco_cello', 'weber_base', 'cake']
      .concat(spr('otto'), spr('tom'), spr('hana'), spr('lily'))
  };
})();

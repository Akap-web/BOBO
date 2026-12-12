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
      bench: [1115, 271], rock: [1325, 504], thorns: [1392, 522], lake: [1058, 544], lakein: [1080, 605], bridge: [970, 569], under: [940, 571], path: [888, 551], along: [780, 660], loop: [850, 690], far: [650, 582], mid: [784, 565], station: [560, 561]
    },
    /* les trajets de Tom suivent le MILIEU des chemins de la carte (tracés au pixel sur bg_map, un point tous les ~9 px) ;
       seuls les mauvais choix le font sortir du chemin : épines, lac, sous le pont, le long de la rivière */
    SEG: {
      bench_rock: [[1115, 271], [1124, 270], [1133, 271], [1142, 272], [1150, 275], [1159, 278], [1167, 282], [1174, 287], [1182, 291], [1191, 293], [1200, 294], [1209, 294], [1218, 295], [1227, 296], [1236, 298], [1245, 300], [1254, 302], [1262, 303], [1271, 305], [1280, 306], [1289, 307], [1298, 307], [1307, 309], [1316, 311], [1324, 313], [1333, 314], [1342, 316], [1351, 318], [1358, 323], [1360, 332], [1364, 340], [1372, 343], [1381, 345], [1389, 348], [1398, 352], [1405, 357], [1410, 364], [1410, 373], [1404, 380], [1397, 386], [1390, 391], [1383, 397], [1379, 404], [1378, 413], [1376, 422], [1371, 429], [1363, 435], [1356, 439], [1347, 443], [1339, 446], [1331, 450], [1324, 455], [1317, 461], [1311, 468], [1310, 476], [1315, 484], [1319, 492], [1323, 500], [1325, 504]],
      rock_thorns: [[1325, 504], [1333, 507], [1342, 509], [1351, 510], [1360, 511], [1369, 513], [1377, 516], [1386, 519], [1392, 522]],
      rock_lake: [[1325, 504], [1319, 510], [1311, 515], [1303, 520], [1296, 525], [1288, 529], [1280, 532], [1271, 535], [1262, 537], [1253, 538], [1244, 539], [1235, 540], [1227, 542], [1218, 545], [1210, 548], [1201, 550], [1192, 551], [1183, 552], [1174, 552], [1165, 553], [1156, 553], [1147, 553], [1138, 553], [1129, 551], [1120, 549], [1112, 548], [1103, 546], [1094, 545], [1085, 545], [1076, 544], [1067, 544], [1058, 544]],
      lake_lakein: [[1058, 544], [1062, 560], [1068, 580], [1080, 605]],
      lake_bridge: [[1058, 544], [1049, 546], [1040, 547], [1032, 548], [1023, 552], [1015, 555], [1006, 557], [998, 560], [989, 563], [981, 567], [974, 571], [970, 569]],
      bridge_under: [[970, 569], [955, 570], [940, 571]],
      bridge_path: [[970, 569], [963, 563], [955, 559], [946, 557], [938, 555], [929, 555], [920, 555], [911, 554], [902, 553], [893, 552], [888, 551]],
      path_far: [[888, 551], [879, 551], [870, 553], [862, 557], [855, 562], [847, 566], [838, 568], [829, 568], [820, 567], [811, 567], [802, 567], [793, 566], [784, 565], [776, 563], [767, 560], [758, 558], [750, 556], [741, 557], [733, 561], [725, 565], [717, 569], [709, 573], [701, 576], [692, 578], [683, 580], [674, 581], [665, 582], [656, 583], [650, 582]],
      path_along: [[888, 551], [880, 562], [868, 572], [850, 584], [815, 592], [785, 604], [765, 618], [745, 608], [760, 595], [790, 588], [830, 582], [860, 574], [878, 563]],
      far_mid: [[650, 582], [656, 583], [665, 582], [674, 581], [683, 580], [692, 578], [701, 576], [709, 573], [717, 569], [725, 565], [733, 561], [741, 557], [750, 556], [758, 558], [767, 560], [776, 563], [784, 565]],
      far_station: [[650, 582], [641, 583], [632, 583], [623, 582], [615, 580], [606, 577], [598, 574], [590, 569], [582, 566], [573, 564], [564, 565], [560, 561]]
    },
    /* une direction = une phrase ; « alt » = une phrase qui se comprend mais qui mène Tom au mauvais endroit */
    /* mask = [début, fin] en secondes dans la voix sophia_dN : au haut-parleur, la radio grésille à la place du mot clef
       (left/right, past/into…) pour que Sophia puisse encore se tromper. À MESURER DE NOUVEAU si la voix est réenregistrée.
       twin = au « ? », la tuile piège s'allume avec la bonne tuile */
    STEPS: [
      { id: 'sophia_d1', s: 'Go down the path.', extra: ['left', 'bridge'], from: 'bench', to: 'rock', seg: 'bench_rock', arrive: 'tom_at_rock', alt: null },
      { id: 'sophia_d2', s: 'Turn right at the big rock.', mask: [0.48, 1.0], twin: { right: 'left' }, extra: ['left', 'lake'], from: 'rock', to: 'lake', seg: 'rock_lake', arrive: 'tom_at_lake',
        alt: { s: 'turn left at the big rock', k: 'thorns', seg: 'rock_thorns', pose: 'thorns', line: 'tom_thorns', snd: 'ouch', hot: 'rock' } },
      { id: 'sophia_d3', s: 'Go past the lake.', mask: [0.27, 0.77], twin: { past: 'into' }, extra: ['into', 'rock'], from: 'lake', to: 'bridge', seg: 'lake_bridge', arrive: 'tom_at_bridge',
        alt: { s: 'go into the lake', k: 'wet', seg: 'lake_lakein', pose: 'wet', line: 'tom_wet', snd: 'splash', hot: 'lake' } },
      { id: 'sophia_d4', s: 'Go across the bridge.', mask: [0.47, 0.93], twin: { across: 'under' }, extra: ['under', 'path'], from: 'bridge', to: 'path', seg: 'bridge_path', arrive: 'tom_at_path',
        alt: { s: 'go under the bridge', k: 'bump', seg: 'bridge_under', pose: 'bump', line: 'tom_bump', snd: 'bonk', hot: 'bridge' } },
      { id: 'sophia_d5', s: 'Follow the cobbled path.', mask: [0.65, 9], twin: { follow: 'go' }, extra: ['go', 'along', 'river'], from: 'path', to: 'far', seg: 'path_far', arrive: 'tom_gotit',
        alt: { s: 'go along the river', k: 'river', seg: 'path_along', pose: 'walk', line: 'tom_along', line2: 'tom_circles', snd: 'step', hot: 'path' } },
      { id: 'sophia_d6', s: 'Stop at the station.', mask: [0.855, 9], twin: { station: 'bridge' }, extra: ['bridge', 'go'], from: 'far', to: 'station', seg: 'far_station', arrive: 'tom_at_station',
        alt: { s: 'stop at the bridge', k: 'which', seg: 'far_mid', pose: 'walk', line: 'tom_which', snd: 'step', hot: 'bridge' } }
    ],
    /* les lieux où Tom peut être (quand Sophia doit le retrouver) */
    FIND: [{ k: 'bench', x: 1115, y: 250 }, { k: 'rock', x: 1245, y: 490 }, { k: 'lake', x: 1090, y: 630 }, { k: 'station', x: 540, y: 530 }, { k: 'peakL', x: 455, y: 140 }, { k: 'peakR', x: 885, y: 138 }],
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

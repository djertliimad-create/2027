// Unit 1: transmitting and transforming motion
import { T, V, PI, TAU, Q, clamp, lerp, ease, rev, tube, shaft, box, ball, plate, gear, ringGear, rack, bevelGear, bearingBC, spring, thread, belt, arrow, rotArrow, stripe, open, fade, glow, onTop, circlePath, linkShape, mat, RED, BLUE, GREEN, ORANGE } from '../kit.js';

/** Curved arrow in the XY plane, for gears seen from the front. dir = +1 anticlockwise */
const spinArrow = (r, dir, c = ORANGE, w = .08, start = .5, sw = PI * .8) => { const g = new T.Group(), a = rotArrow(r, sw, c, w, start); a.children[0].rotation.y = 0; if (dir < 0) a.children[0].scale.x = -1; g.add(a); return g; };
const axle = (r, L, m = 'steel') => { const s = new T.Shape(); s.absarc(0, 0, r, 0, TAU, false); return plate(s, L, m, { seg: 40, bevel: .04 }); };
const dot = (r, a, z, c = 'white', s = .13) => { const b = new T.Mesh(new T.CylinderGeometry(s, s, .04, 24), mat(c)); b.rotation.x = PI / 2; b.position.set(r * Math.cos(a), r * Math.sin(a), z); return b; };
const dashed = (r, z, c = '#18202b', n = 40) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const t = new T.Mesh(new T.TorusGeometry(r, .022, 6, 8, TAU / n * .6), new T.MeshBasicMaterial({ color: c, transparent: true })); t.rotation.z = i * TAU / n; t.position.z = z; g.add(t); } return onTop(g); };

export default [
  {
    id: 10, slug: 'poulies-courroie', unit: 1, title: 'البكرات والسيور', fr: 'Poulies et courroies', floor: -2.7,
    formula: { step: 4, lines: ['r = {N_2|N_1} = {d_1|d_2}'], note: 'القائدة (1)  -  المنقادة (2)' },
    steps: [
      { s: 'نَسْتَعْمِلُ الْبَكَرَاتِ وَالسُّيُورَ لِنَقْلِ الدَّوَرَانِ بَيْنَ عَمُودَيْنِ مُتَبَاعِدَيْنِ.', p: 'أعمدة متباعدة', c: [22, 14, 21, .3, 0, 0] },
      { s: 'اَلْبَكَرَةُ الْقَائِدَةُ مُرَكَّبَةٌ عَلَى عَمُودِ الْمُحَرِّكِ. إِنَّهَا تَجُرُّ السَّيْرَ بِالِالْتِصَاقِ.', p: 'القائدة تجر السير', c: [28, 14, 20.5, -.3, 0, 0] },
      { s: 'وَالسَّيْرُ يُدَوِّرُ الْبَكَرَةَ الْمُنْقَادَةَ فِي نَفْسِ الِاتِّجَاهِ.', p: 'نفس اتجاه الدوران', c: [6, 10, 20.5, .3, 0, 0] },
      { s: 'هُنَا قُطْرُ الْمُنْقَادَةِ ضِعْفُ قُطْرِ الْقَائِدَةِ، فَتَدُورُ بِنِصْفِ السُّرْعَةِ. عُدَّ الدَّوْرَاتِ.', p: 'قطر أكبر ← سرعة أقل', c: [2, 8, 20.5, .3, 0, 0], min: 9 },
      { s: 'أُكْرَةُ الشَّدِّ تَضْغَطُ عَلَى الْجِهَةِ الرَّخْوَةِ لِلسَّيْرِ، حَتَّى لَا يَنْزَلِقَ.', p: 'أكرة الشد على الجهة الرخوة', c: [12, 12, 20, .3, -.2, 0] },
    ],
    q: 'اَلْبَكَرَةُ الْمُنْقَادَةُ أَكْبَرُ مِنَ الْقَائِدَةِ: هَلِ السُّرْعَةُ تَزِيدُ أَمْ تَنْقُصُ؟', a: 'اَلسُّرْعَةُ تَنْقُصُ: إِنَّهُ مُخَفِّضٌ لِلسُّرْعَةِ.',
    build(K) {
      const r1 = .95, r2 = 1.9, A = 5.2, x0 = -2.4, g = K.group(); g.position.set(x0, 0, 0);
      const pul = (r, c, n) => { const p = new T.Group(), rim = rev([[-.55, .3], [.55, .3], [.55, r + .16], [.44, r + .16], [.44, r - .02], [-.44, r - .02], [-.44, r + .16], [-.55, r + .16]], c); rim.rotation.y = PI / 2; p.add(rim, axle(.3, 2.6)); for (let i = 0; i < n; i++) p.add(dot(r * .62, i * TAU / n, .56, i ? 'dark' : 'white', i ? r * .1 : r * .16)); const bar = box(r * .9, r * .12, .05, 'white'); bar.position.set(r * .45 + .1, 0, .57); p.add(bar); return p; };
      const p1 = pul(r1, 'red', 1), p2 = pul(r2, 'blue', 1); p2.position.x = A; const b = belt(r1, r2, A, .12, .8, 'black'); g.add(p1, p2, b); const mot = K.group(); const mb = rev([[-1.2, 0], [-1.2, 1.05], [1.0, 1.05], [1.2, .85], [1.2, 0]], 'teal'); mb.rotation.y = PI / 2; mot.add(mb); mot.position.set(x0, 0, -2.6); for (let i = 0; i < 10; i++) { const f = box(.07, .16, 1.9, 'teal'), o = new T.Group(); f.position.y = 1.1; o.add(f); o.rotation.z = i * TAU / 10; mot.add(o); }
      const ten = K.group(); const tr = rev([[-.45, .12], [.45, .12], [.45, .42], [-.45, .42]], 'orange'); tr.rotation.y = PI / 2; ten.add(tr, axle(.12, 1.6, 'dark')); const a1 = K.add(spinArrow(r1 + .55, 1, RED, .08, .9, PI * .7)), a2 = K.add(spinArrow(r2 + .5, 1, BLUE, .08, .6, PI * .6)); a1.position.set(x0, 0, .7); a2.position.set(x0 + A, 0, .7); const at = K.add(arrow(GREEN, .1));
      K.label(V(x0 - .2, .5, .6), 'بكرة قائدة', 'Poulie motrice', -110, -250, 1, 3); K.label(V(x0 + A + .4, -.9, .6), 'بكرة منقادة', 'Poulie réceptrice', 40, 270, 1, 3); K.label(V(.2, 1.5, .3), 'سير', 'Courroie', 60, -120, 1, 2); K.label(V(x0, .2, -2.6), 'محرك', 'Moteur', 40, -330, 2, 2); K.label(() => ten.position.clone(), 'أكرة الشد', 'Galet tendeur', -160, 130, 5, 5);
      let n0 = null; const update = t => { const w = t.t * 1.9; p1.rotation.z = w; p2.rotation.z = w * r1 / r2; b.move(w * r1); const k = t.k(5, .4, 1.2); ten.visible = t.i >= 5; const px = .05, py = -(r1 + (r2 - r1) * (px - x0) / A) - .1; ten.position.set(px, lerp(py - 3, py - .47, k), 0); fade(at, k * (t.i === 5 ? 1 : 0)); at.set(V(px, py - 2.1, .5), V(px, py - 1.05, .5)); fade(a1, t.k(2, .3, .5)); fade(a2, t.k(3, .3, .5)); };
      const draw = (c, t, U) => { if (t.i !== 4) return; const s = t.since(4), k = t.k(4, .5, .5), n1 = s * 1.9 / TAU, bx = (x, col, v, lab) => { c.globalAlpha = k; c.fillStyle = col; U.rr(c, x - 125, 60, 250, 110, 18); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.direction = 'rtl'; c.font = `700 26px ${U.F}`; c.fillText(lab, x, 98); c.direction = 'ltr'; c.font = `900 46px ${U.F}`; c.fillText(v.toFixed(1), x, 150); }; bx(330, RED, n1, 'دورات القائدة'); bx(940, BLUE, n1 * r1 / r2, 'دورات المنقادة'); };
      return { update, draw };
    },
  },
  {
    id: 11, slug: 'engrenage-exterieur', unit: 1, title: 'المتسننات الأسطوانية: تسنن خارجي', fr: 'Engrenage cylindrique extérieur', floor: -3, drift: 5,
    formula: { step: 4, lines: ['r = {N_2|N_1} = {Z_1|Z_2} = {1|2}'], note: 'الترس: 14 سنا  -  العجلة: 28 سنا' },
    steps: [
      { s: 'اَلْمُتَسَنِّنَاتُ تَنْقُلُ الدَّوَرَانَ بَيْنَ عَمُودَيْنِ مُتَوَازِيَيْنِ وَمُتَقَارِبَيْنِ.', p: 'عمودان متوازيان ومتقاربان', c: [32, 20, 20, 0, 0, 0] },
      { s: 'اَلْمُسَنَّنُ الصَّغِيرُ اِسْمُهُ التُّرْسُ، وَالْكَبِيرُ اِسْمُهُ الْعَجَلَةُ.', p: 'الصغير: ترس — الكبير: عجلة', c: [18, 14, 19, 0, 0, 0] },
      { s: 'فِي التَّسَنُّنِ الْخَارِجِيِّ، يَدُورُ الْمُسَنَّنَانِ فِي اتِّجَاهَيْنِ مُتَعَاكِسَيْنِ.', p: 'اتجاهان متعاكسان', c: [3, 8, 19, 0, .2, 0] },
      { s: 'عَدَدُ أَسْنَانِ الْعَجَلَةِ ضِعْفُ أَسْنَانِ التُّرْسِ. إِذَنْ، دَوْرَتَانِ لِلتُّرْسِ تُعْطِيَانِ دَوْرَةً وَاحِدَةً لِلْعَجَلَةِ.', p: 'أسنان أكثر ← سرعة أقل', c: [2, 6, 19, 0, .2, 0], min: 9 },
      { s: 'لِكَيْ يَتَشَابَكَ الْمُسَنَّنَانِ، يَجِبُ أَنْ يَكُونَ لَهُمَا نَفْسُ الْمُودُولِ m.', p: 'شرط التشابك: نفس المودول m', c: [10, 10, 10, -1.1, .1, 0] },
    ],
    q: 'مَا هُوَ شَرْطُ تَشَابُكِ مُسَنَّنَيْنِ؟', a: 'أَنْ يَكُونَ لَهُمَا نَفْسُ الْمُودُولِ.',
    build(K) {
      const m = .22, z1 = 14, z2 = 28, a = m * (z1 + z2) / 2, x1 = -3.0 + .1, x2 = x1 + a, g1 = K.add(gear(z1, m, 1, 'orange', { bore: .4 })), g2 = K.add(gear(z2, m, 1, 'blue', { bore: .5, web: true })); g1.position.x = x1; g2.position.x = x2; g1.add(axle(.4, 3.6), dot(.95, 0, .51)); g2.add(axle(.5, 3.6), dot(2.35, 0, .51, 'white', .18));
      const A1 = K.add(spinArrow(2.1, -1, RED, .08, .95, PI * .55)), A2 = K.add(spinArrow(3.55, 1, BLUE, .08, .55, PI * .45)); A1.position.set(x1, 0, .6); A2.position.set(x2, 0, .6); const d1 = K.add(dashed(g1.r, .53, RED)), d2 = K.add(dashed(g2.r, .53, BLUE, 70)); d1.position.x = x1; d2.position.x = x2;
      K.label(V(x1, -.8, .5), 'ترس', 'Pignon (Z₁ = 14)'.replace('₁', '1'), -40, 250, 2, 4); K.label(V(x2 + .3, -2.2, .5), 'عجلة', 'Roue (Z2 = 28)', 190, 130, 2, 4);
      const update = t => { const w = t.t * 1.3; g1.rotation.z = -w; g2.rotation.z = w * z1 / z2 + PI + PI / z2; fade(A1, t.i === 3 || t.i === 4 ? t.k(3, .3, .5) : 0); fade(A2, t.i === 3 || t.i === 4 ? t.k(3, .8, .5) : 0); fade(d1, t.k(5, .5, .6)); fade(d2, t.k(5, .5, .6)); };
      const draw = (c, t, U) => { if (t.i !== 4) return; const s = t.since(4), k = t.k(4, .5, .5), n = s * 1.3 / TAU, bx = (x, col, v, lab) => { c.globalAlpha = k; c.fillStyle = col; U.rr(c, x - 125, 46, 250, 110, 18); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.direction = 'rtl'; c.font = `700 26px ${U.F}`; c.fillText(lab, x, 84); c.direction = 'ltr'; c.font = `900 46px ${U.F}`; c.fillText(v.toFixed(1), x, 136); }; bx(250, RED, n, 'دورات الترس'); bx(560, BLUE, n / 2, 'دورات العجلة'); };
      return { update, draw };
    },
  },
  {
    id: 12, slug: 'engrenage-interieur', unit: 1, title: 'المتسننات الأسطوانية: تسنن داخلي', fr: 'Engrenage cylindrique intérieur', floor: -3.3, drift: 5,
    formula: { step: 4, lines: ['a = {d_2 - d_1|2}'], note: 'التباعد المحوري a' },
    steps: [
      { s: 'فِي التَّسَنُّنِ الدَّاخِلِيِّ، تَكُونُ أَسْنَانُ الْعَجَلَةِ مِنَ الدَّاخِلِ.', p: 'أسنان العجلة من الداخل', c: [34, 20, 20, 0, 0, 0] },
      { s: 'اَلتُّرْسُ يَدُورُ دَاخِلَ التَّاجِ الْمُسَنَّنِ.', p: 'الترس داخل التاج المسنن', c: [16, 12, 19, 0, 0, 0] },
      { s: 'اَلْمُسَنَّنَانِ يَدُورَانِ فِي نَفْسِ الِاتِّجَاهِ.', p: 'نفس اتجاه الدوران', c: [3, 6, 19, 0, .1, 0] },
      { s: 'اَلْعَمُودَانِ قَرِيبَانِ جِدًّا. اَلتَّبَاعُدُ الْمِحْوَرِيُّ هُوَ نِصْفُ الْفَرْقِ بَيْنَ الْقُطْرَيْنِ.', p: 'تباعد محوري صغير', c: [3, 5, 17, .3, .1, 0] },
      { s: 'إِذَنْ، هَذَا الْحَلُّ يَأْخُذُ مَكَانًا أَصْغَرَ مِنَ التَّسَنُّنِ الْخَارِجِيِّ.', p: 'الميزة: حجم أصغر', c: [30, 18, 20, 0, 0, 0] },
    ],
    q: 'فِي التَّسَنُّنِ الدَّاخِلِيِّ، كَيْفَ يَكُونُ اتِّجَاهُ الدَّوَرَانِ؟', a: 'اَلْمُسَنَّنَانِ يَدُورَانِ فِي نَفْسِ الِاتِّجَاهِ.',
    build(K) {
      const m = .22, z1 = 12, z2 = 24, a = m * (z2 - z1) / 2, R = K.add(ringGear(z2, m, 1, 'purple', 3.15)), g = K.add(gear(z1, m, 1.1, 'orange', { bore: .38 })); g.position.x = a; g.add(axle(.38, 3), dot(.85, 0, .56)); const mk = dot(2.98, 0, .51, 'white', .11); R.add(mk); const back = rev([[-.12, .35], [.12, .35], [.12, 3.15], [-.12, 3.15]], 'white'); back.rotation.y = PI / 2; back.position.z = -.62; R.add(back); const sh2 = axle(.35, 1.6); sh2.position.z = -1.4; R.add(sh2);
      const A1 = K.add(spinArrow(1.72, 1, RED, .08, 1.2, PI * .6)), A2 = K.add(spinArrow(3.6, 1, BLUE, .09, .6, PI * .4)); A1.position.set(a, 0, .75); A2.position.z = .6; const ax = K.add(onTop(arrow(GREEN, .06, true))); ax.set(V(0, 0, 1.6), V(a, 0, 1.6)); const c0 = K.add(onTop(ball(.1, 'black')));  c0.position.set(0, 0, 1.6);
      K.label(V(-2, 2.2, .5), 'تاج مسنن', 'Couronne', -170, -90, 1, 3); K.label(() => V(a, -.8, .5), 'ترس', 'Pignon', 60, 260, 1, 3); K.label(V(a / 2, 0, 1.6), 'a', 'Entraxe', -190, -170, 4, 4);
      return t => { const w = t.t * 1.2; g.rotation.z = w; R.rotation.z = w * z1 / z2; const k = t.i === 3 ? 1 : 0; fade(A1, k * t.k(3, .3, .5)); fade(A2, k * t.k(3, .8, .5)); fade(ax, t.i === 4 ? t.k(4, .5, .5) : 0); c0.visible = t.i === 4; };
    },
  },
  {
    id: 13, slug: 'module-dent', unit: 1, title: 'مميزات السن والمودول m', fr: 'Caractéristiques de la denture', floor: -3.4, drift: 2,
    formula: { step: 3, lines: ['d = m × Z', 'd_a = d + 2m', 'd_f = d - 2.5m'], note: '' },
    steps: [
      { s: 'اَلْمُودُولُ m هُوَ الَّذِي يُحَدِّدُ حَجْمَ السِّنِّ. كُلَّمَا كَبُرَ الْمُودُولُ، كَبُرَتِ السِّنُّ.', p: 'المودول m يحدد حجم السن', c: [16, 12, 21, 0, 0, 0], min: 8.5 },
      { s: 'اَلْقُطْرُ الْأَسَاسِيُّ d هُوَ الْقُطْرُ الَّذِي يَتَلَامَسُ عِنْدَهُ الْمُسَنَّنَانِ.', p: 'القطر الأساسي d', c: [4, 6, 18, 0, 0, 0] },
      { s: 'لِحِسَابِهِ، نَضْرِبُ الْمُودُولَ فِي عَدَدِ الْأَسْنَانِ Z.', p: 'd = m × Z', c: [4, 6, 18, 0, 0, 0] },
      { s: 'رَأْسُ السِّنِّ يَرْتَفِعُ بِمِقْدَارِ m، وَجَذْرُ السِّنِّ يَنْخَفِضُ بِمِقْدَارِ وَاحِدْ فَاصِلْ خَمْسَةٌ وَعِشْرُونَ m.', d: 'رأس السن يرتفع بمقدار m، وجذر السن ينخفض بمقدار \u200e1.25 m.', p: 'الرأس: m — الجذر: \u200e1.25 m', c: [2, 4, 6.6, 0, 2.5, 0] },
      { s: 'وَهَكَذَا نَحْصُلُ عَلَى قُطْرِ الرَّأْسِ، وَعَلَى قُطْرِ الْجَذْرِ.', p: 'قطر الرأس da وقطر الجذر df', c: [8, 8, 18.5, 0, 0, 0] },
    ],
    q: 'مُودُولٌ يُسَاوِي اِثْنَيْنْ، وَعَدَدُ الْأَسْنَانِ ثَلَاثُونَ. مَا هُوَ الْقُطْرُ الْأَسَاسِيُّ؟', qd: 'المودول m = 2 mm وعدد الأسنان Z = 30. ما هو القطر الأساسي d؟', a: 'd = 2 × 30 = 60 mm',
    say2: 'اِثْنَانْ فِي ثَلَاثِينَ، يُسَاوِي سِتِّينَ مِلِّيمِتْرًا.',
    build(K) {
      const z = 12, m = .44, gs = [], ms = [.16, .28, .44]; ms.forEach((q, i) => { const n = Math.round(5.28 / q / 2) * 2 - 0, g = K.add(gear(n, q, .9, ['sky', 'yellow', 'orange'][i], { bore: .55 })); g.rotation.z = PI / 2; gs.push(g); }); const G = gs[2], r = m * z / 2;
      const D = [dashed(r, .48, RED, 48), dashed(r + m, .48, BLUE, 56), dashed(r - 1.25 * m, .48, GREEN, 40)].map(q => K.add(q)); const aa = K.add(onTop(arrow(BLUE, .035, true))), af = K.add(onTop(arrow(GREEN, .035, true))), ad = K.add(onTop(arrow(RED, .05, true)));
      K.label(() => V(-r * .74, r * .68, .5), 'القطر الأساسي', 'd', -170, -110, 2, 3); K.label(V(.62, r + m / 2, .5), 'm', '', 200, -30, 4, 4); K.label(V(.62, r - .6 * m, .5), '1.25 m', '', 200, 60, 4, 4); K.label(V((r + m) * .72, (r + m) * .7, .5), 'قطر الرأس', 'da', 110, -120, 5, 5); K.label(V(-(r - 1.25 * m) * .75, -(r - 1.25 * m) * .66, .5), 'قطر الجذر', 'df', -230, 130, 5, 5);
      const update = t => { const s = t.since(1), i = t.i > 1 ? 2 : clamp(Math.floor((s - .4) / (K.len(1) / 3)), 0, 2); gs.forEach((g, j) => { g.visible = j === i; }); const w = t.i <= 1 ? .25 * s : 0; gs.forEach(g => g.rotation.z = PI / 2 + w); fade(D[0], t.k(2, .3, .8)); fade(D[1], t.k(4, .4, .6)); fade(D[2], t.k(4, 2.4, .6)); fade(ad, t.i === 2 || t.i === 3 ? t.k(2, .8, .6) : 0); ad.set(V(-r, 0, .6), V(r, 0, .6)); fade(aa, t.i === 4 ? t.k(4, .5, .5) : 0); aa.set(V(.62, r, .6), V(.62, r + m, .6)); fade(af, t.i === 4 ? t.k(4, 2.5, .5) : 0); af.set(V(.62, r - 1.25 * m, .6), V(.62, r, .6)); };
      const draw = (c, t, U) => { if (t.i !== 1) return; const i = clamp(Math.floor((t.since(1) - .4) / (K.len(1) / 3)), 0, 2); c.fillStyle = '#fff'; U.rr(c, 50, 46, 250, 92, 18); c.fill(); U.fml(c, 'm = ' + ['1.5', '2.5', '4'][i], 88, 108, 52, U.u.c); };
      return { update, draw };
    },
  },
  {
    id: 14, slug: 'engrenage-conique', unit: 1, title: 'المتسننات المخروطية', fr: 'Engrenage conique', floor: -3.1,
    formula: { step: 4, lines: ['r = {N_2|N_1} = {Z_1|Z_2}'], note: 'القائدة (1)  -  المنقادة (2)' },
    steps: [
      { s: 'اَلْمُحَرِّكُ أُفُقِيٌّ، وَالْخَلَّاطُ عَمُودِيٌّ. كَيْفَ نُغَيِّرُ اتِّجَاهَ مِحْوَرِ الدَّوَرَانِ؟', p: 'عمودان متعامدان', c: [30, 18, 20, .4, 0, 0] },
      { s: 'نَسْتَعْمِلُ مُتَسَنِّنَاتٍ مَخْرُوطِيَّةً: أَسْنَانُهَا مَحْفُورَةٌ عَلَى مَخْرُوطٍ.', p: 'الأسنان على مخروط', c: [22, 22, 16, .2, 0, 0] },
      { s: 'مِحْوَرَا الْعَمُودَيْنِ مُتَعَامِدَانِ، وَيَلْتَقِيَانِ فِي نُقْطَةٍ وَاحِدَةٍ S.', p: 'المحوران يلتقيان في نقطة S', c: [0, 6, 17.5, .4, 0, 0] },
      { s: 'نِسْبَةُ النَّقْلِ تُحْسَبُ بِنَفْسِ الطَّرِيقَةِ: عَدَدُ أَسْنَانِ الْقَائِدَةِ عَلَى عَدَدِ أَسْنَانِ الْمُنْقَادَةِ.', p: 'نفس قانون نسبة النقل', c: [34, 24, 17.5, .3, 0, 0] },
      { s: 'اِنْتَبِهْ: هَذِهِ الْمُتَسَنِّنَاتُ تُوَلِّدُ جُهْدًا مِحْوَرِيًّا، لِذَلِكَ نُوَجِّهُ الْأَعْمِدَةَ بِمُدَحْرَجَاتٍ KB.', p: 'جهد محوري ← مدحرجات KB', c: [12, 14, 18, .5, 0, 0] },
    ],
    q: 'مَتَى نَسْتَعْمِلُ الْمُتَسَنِّنَاتِ الْمَخْرُوطِيَّةَ؟', a: 'عِنْدَمَا يَكُونُ الْعَمُودَانِ مُتَعَامِدَيْنِ وَمُتَلَاقِيَيْنِ.',
    build(K) {
      const m = .24, z1 = 13, z2 = 23, d1 = Math.atan(z1 / z2), d2 = PI / 2 - d1, G1 = K.group(), G2 = K.group(), b1 = bevelGear(z1, m, d1, 1.05, 'orange', { bore: .4, hub: .5 }), b2 = bevelGear(z2, m, d2, 1.05, 'blue', { bore: .45, hub: .5 }); const O = V(-.6, 1.55, 0);
      const s1 = new T.Group(); s1.add(b1, shaft([[2.6, .4]], b1.back - 1.7), stripe(b1.back + .1, b1.back + .85, .4)); G1.add(s1); G1.position.copy(O); const s2 = new T.Group(); s2.add(b2, shaft([[2.1, .45]], b2.back - 1.5), stripe(b2.back + .05, b2.back + .55, .45)); G2.add(s2); G2.position.copy(O); G2.rotation.z = -PI / 2;
      const S = K.add(onTop(ball(.12, 'red'))); S.position.copy(O); const l1 = K.add(onTop(arrow(RED, .035))), l2 = K.add(onTop(arrow(BLUE, .035))); const r1 = K.add(rotArrow(.85, PI * 1.4, RED, .08)); r1.position.set(O.x + b1.back + .7, O.y, 0); const r2 = K.add(rotArrow(1, -PI * 1.4, BLUE, .08)); r2.rotation.z = PI / 2; r2.position.set(O.x, O.y - b2.back - .35, 0); const f1 = K.add(arrow(GREEN, .12)), f2 = K.add(arrow(GREEN, .12));
      K.label(() => V(O.x + 2.6, O.y + 1, .5), 'مسنن قائد', 'Pignon conique', 60, -150, 2, 2); K.label(() => V(O.x + 1.6, O.y - 1.9, 1.2), 'عجلة مخروطية', 'Roue conique', 220, 170, 2, 2); K.label(O, 'S', 'Sommet commun', -230, -60, 3, 3); K.label(V(O.x + 4.6, O.y, .3), 'عمود محرك', 'Arbre moteur', -30, -170, 1, 1); K.label(V(O.x, O.y - 3.2, .4), 'عمود مستقبل', 'Arbre récepteur', -260, -20, 1, 1); K.label(() => V(O.x + 5, O.y + .9, 0), 'جهد محوري', 'Effort axial', -40, -120, 5, 5);
      return t => { const w = t.t * 1.2; s1.rotation.x = w; s2.rotation.x = -w * z1 / z2 + PI / z2; const k3 = t.i === 3 ? 1 : 0; S.visible = !!k3; fade(l1, k3 * t.k(3, .3, .6)); fade(l2, k3 * t.k(3, .9, .6)); l1.set(V(O.x + 5.2, O.y, .5), V(O.x + .1, O.y, .5)); l2.set(V(O.x, O.y - 4.5, .5), V(O.x, O.y - .1, .5)); fade(r1, k3 ? 0 : 1); fade(r2, k3 ? 0 : 1); const p = .15 * Math.sin(t.t * 4); fade(f1, t.i === 5 ? t.k(5, .3, .5) : 0); fade(f2, t.i === 5 ? t.k(5, .6, .5) : 0); f1.set(V(O.x + 3.6 + p, O.y + .8, .5), V(O.x + 5.2 + p, O.y + .8, .5)); f2.set(V(O.x - 1.7, O.y - 2.2 - p, .7), V(O.x - 1.7, O.y - 3.7 - p, .7)); };
    },
  },
  {
    id: 15, slug: 'motoreducteur', unit: 1, title: 'المحرك المخفض', fr: 'Motoréducteur à deux étages', floor: -3.7, drift: 4,
    formula: { step: 4, lines: ['r_g = r_1 × r_2', 'r_g = {1|2} × {1|2} = {1|4}'], note: 'نسبة النقل الإجمالية' },
    steps: [
      { s: 'اَلْمُحَرِّكُ يَدُورُ بِسُرْعَةٍ كَبِيرَةٍ جِدًّا. اَلْآلَةُ تَحْتَاجُ إِلَى سُرْعَةٍ أَصْغَرَ وَمُزْدَوِجَةٍ أَكْبَرَ.', p: 'تخفيض السرعة ورفع المزدوجة', c: [32, 18, 22.5, -.4, -.1, 0] },
      { s: 'فِي الْمَرْحَلَةِ الْأُولَى: اَلتُّرْسُ الصَّغِيرُ يُدَوِّرُ عَجَلَةً كَبِيرَةً، فَتَنْقُصُ السُّرْعَةُ.', p: 'المرحلة الأولى: تخفيض أول', c: [-24, 14, 20, -.6, 0, 0] },
      { s: 'عَلَى نَفْسِ الْعَمُودِ الْوَسِيطِ يُوجَدُ تُرْسٌ ثَانٍ. إِنَّهُ يُدَوِّرُ عَجَلَةَ الْخُرُوجِ، فَتَنْقُصُ السُّرْعَةُ مَرَّةً ثَانِيَةً.', p: 'المرحلة الثانية: تخفيض ثان', c: [36, 14, 20, .3, 0, 0] },
      { s: 'لِحِسَابِ النِّسْبَةِ الْإِجْمَالِيَّةِ، نَضْرِبُ نِسْبَةَ الْمَرْحَلَةِ الْأُولَى فِي نِسْبَةِ الْمَرْحَلَةِ الثَّانِيَةِ.', p: 'النسبة الإجمالية = جداء النسب', c: [16, 16, 21.5, -.2, 0, 0] },
      { s: 'اَلنَّتِيجَةُ: سُرْعَةُ الْخُرُوجِ أَقَلُّ بِأَرْبَعِ مَرَّاتٍ، وَلَكِنَّ الْمُزْدَوِجَةَ أَكْبَرُ.', p: 'سرعة أقل، ومزدوجة أكبر', c: [38, 18, 22, .1, 0, 0] },
    ],
    q: 'إِذَا كَانَتْ سُرْعَةُ الْمُحَرِّكِ أَلْفًا وَأَرْبَعَ مِئَةِ دَوْرَةٍ فِي الدَّقِيقَةِ، فَمَا هِيَ سُرْعَةُ الْخُرُوجِ؟', qd: 'سرعة المحرك 1400 دورة في الدقيقة. ما هي سرعة الخروج؟', a: 'N = 1400 × 1/4 = 350 tr/min', say2: 'ثَلَاثُ مِئَةٍ وَخَمْسُونَ دَوْرَةً فِي الدَّقِيقَةِ.',
    build(K) {
      const m = .14, z1 = 13, z2 = 26, a = m * (z1 + z2) / 2, y0 = 1.35, y1 = y0 - a, mk = (z, c, b, x, off, o = {}) => { const g = new T.Group(), q = gear(z, m, b, c, { bore: .3, ...o }); q.rotation.y = PI / 2; g.add(q); g.position.x = x; g.rotation.x = off; return g; };
      const sh = [y0, y1, y0].map(y => { const g = K.group(); g.position.y = y; return g; }), dn = 1.5 * PI, up = PI / 2;
      sh[0].add(shaft([[2.6, .3]], -2.7), mk(z1, 'orange', .7, -.95, dn), stripe(-.55, -.2, .3)); sh[1].add(shaft([[3.7, .3]], -1.85), mk(z2, 'blue', .6, -.95, up + PI / z2, { web: true }), mk(z1, 'orange', .8, .95, up)); sh[2].add(shaft([[3.9, .36]], .1), mk(z2, 'green', .7, .95, dn + PI / z2, { bore: .36, web: true }), stripe(1.95, 3.9, .36));
      const mot = K.group(); mot.position.set(-3.65, y0, 0); mot.add(rev([[-1.35, 0], [-1.35, .75], [-1.15, .95], [1.1, .95], [1.1, 0]], 'teal'), tube(1.1, 1.3, .32, 1.25, 'teal')); for (let i = 0; i < 12; i++) { const f = box(1.9, .16, .06, 'teal'), o = new T.Group(); f.position.y = 1.0; o.add(f); o.rotation.x = i * TAU / 12; mot.add(o); }
      const hb = (x, w, top, bot, hz, hs) => { const s = new T.Shape(); s.moveTo(-hz, bot); s.lineTo(hz, bot); s.lineTo(hz, top - .6); s.lineTo(hz - .6, top); s.lineTo(-hz + .6, top); s.lineTo(-hz, top - .6); s.closePath(); hs.forEach(([y, q]) => s.holes.push(circlePath(q, 0, y))); const g = plate(s, w, 'cast', { op: .3 }); g.rotation.y = PI / 2; g.position.x = x; return K.add(g); }; hb(-1.75, .26, 3.35, -3.5, 2.15, [[y0, .32], [y1, .32]]); hb(1.75, .26, 3.35, -3.5, 2.15, [[y0, .38], [y1, .32]]); hb(0, .18, y0 + .7, y0 - .7, .7, [[y0, .34]]); const base = K.add(box(4.2, .16, 4.8, 'cast')); base.position.y = -3.58;
      const r1 = K.add(rotArrow(.62, PI * 1.4, RED, .06)); r1.position.set(-2.12, y0, 0); const r3 = K.add(rotArrow(.85, PI * 1.4, GREEN, .09)); r3.position.set(3, y0, 0);
      K.label(V(-3.7, y0 + .9, .4), 'محرك كهربائي', 'Moteur', -20, -140, 1, 1); K.label(V(-.95, y0 + .6, .6), 'ترس الدخول', 'Pignon', -130, -230, 2, 2); K.label(V(-.95, y1 - 1, 1.3), 'عجلة', 'Roue', -230, 90, 2, 2); K.label(V(.2, y1, .3), 'العمود الوسيط', 'Arbre intermédiaire', -290, 110, 3, 3); K.label(V(.95, y0 + 1.2, 1.2), 'عجلة الخروج', 'Roue de sortie', 170, -120, 3, 3); K.label(V(3.6, y0, .3), 'عمود الخروج', 'Arbre de sortie', -30, 220, 5, 5);
      return t => { const w = t.t * 2.6; sh[0].rotation.x = w; sh[1].rotation.x = -w / 2; sh[2].rotation.x = w / 4; fade(r1, 1); fade(r3, 1); };
    },
  },
  {
    id: 16, slug: 'vis-ecrou', unit: 1, title: 'نظام برغي - صامولة', fr: 'Système vis-écrou', floor: -2.1, drift: 3,
    formula: { step: 4, lines: ['L = n × p'], note: 'n: عدد الدورات  -  p: الخطوة' },
    steps: [
      { s: 'هَذَا النِّظَامُ يُحَوِّلُ حَرَكَةً دَوَرَانِيَّةً إِلَى حَرَكَةٍ انْتِقَالِيَّةٍ.', p: 'دوران ← انتقال', c: [22, 18, 20, 0, 0, 0] },
      { s: 'اَلْبُرْغِيُّ يَدُورُ فِي مَكَانِهِ، وَالصَّامُولَةُ مَمْنُوعَةٌ مِنَ الدَّوَرَانِ، فَتَنْتَقِلُ.', p: 'البرغي يدور والصامولة تنتقل', c: [16, 18, 18, 0, 0, 0] },
      { s: 'عِنْدَمَا نَعْكِسُ اتِّجَاهَ الدَّوَرَانِ، تَرْجِعُ الصَّامُولَةُ.', p: 'عكس الدوران ← رجوع', c: [16, 18, 18, 0, 0, 0] },
      { s: 'اُنْظُرْ جَيِّدًا: كُلُّ دَوْرَةٍ وَاحِدَةٍ لِلْبُرْغِيِّ تُعْطِي انْتِقَالًا بِخُطْوَةٍ وَاحِدَةٍ.', p: 'دورة واحدة = خطوة واحدة', c: [6, 12, 13.5, -.4, .5, 0], min: 9 },
      { s: 'نَجِدُ هَذَا النِّظَامَ فِي الْمِلْزَمَةِ، وَفِي رَافِعَةِ السَّيَّارَاتِ، وَفِي آلَاتِ التَّشْغِيلِ.', p: 'أمثلة: ملزمة، رافعة', c: [30, 20, 20, 0, 0, 0] },
    ],
    q: 'خُطْوَةُ الْبُرْغِيِّ خَمْسَةُ مِلِّيمِتْرَاتٍ. كَمْ تَنْتَقِلُ الصَّامُولَةُ بَعْدَ أَرْبَعِ دَوْرَاتٍ؟', qd: 'خطوة البرغي \u200e5 mm. كم تنتقل الصامولة بعد 4 دورات؟', a: 'L = 4 × 5 = 20 mm', say2: 'أَرْبَعَةْ فِي خَمْسَةْ، تُسَاوِي عِشْرِينَ مِلِّيمِتْرًا.',
    build(K) {
      const p = .62, S = K.group(); S.add(thread(-3.4, 3.4, .72, p, 'steel', { trap: true, depth: .42 }), shaft([[1.2, .42], [.4, .75]], -5), shaft([[.35, .75], [.6, .42]], 3.4), stripe(-4.6, -4, .43)); const wh = K.group(); S.add(wh); const rim = new T.Mesh(new T.TorusGeometry(1.15, .11, 14, 50), mat('red')); rim.rotation.y = PI / 2; wh.add(rim); for (let i = 0; i < 3; i++) { const q = box(.12, 1.1, .16, 'red'), o = new T.Group(); q.position.y = .6; o.add(q); o.rotation.x = i * TAU / 3; wh.add(o); } const knob = tube(-.55, 0, 0, .13, 'black'); knob.position.y = 1.15; wh.add(knob); wh.position.x = -4.9;
      for (const x of [-3.62, 3.62]) { const s = new T.Shape(); s.moveTo(-1, -1.7); s.lineTo(1, -1.7); s.lineTo(.9, 0); s.absarc(0, 0, .95, 0, PI, false); s.closePath(); const b = plate(s, .45, 'cast'); b.rotation.y = PI / 2; b.position.x = x; K.add(b); } const base = K.add(box(8.2, .3, 2.6, 'cast')); base.position.y = -1.85; const rail = K.add(box(6.6, .25, .9, 'dark')); rail.position.y = -1.58;
      const N = K.group(), nb = new T.Shape(); nb.moveTo(-1.1, -1.42); nb.lineTo(1.1, -1.42); nb.lineTo(1.1, 1.1); nb.lineTo(-1.1, 1.1); nb.closePath(); nb.holes.push(circlePath(.73)); const nn = plate(nb, 1.5, 'orange'); nn.rotation.y = PI / 2; N.add(nn); const ptr = box(.05, .5, .05, 'red'); ptr.position.set(-.75, 1.35, 1.1); N.add(ptr); const r = K.add(rotArrow(1.5, PI * 1.2, RED, .09)); r.position.x = -4.9; const r2 = K.add(rotArrow(1.5, -PI * 1.2, RED, .09)); r2.position.x = -4.9; const a = K.add(arrow(BLUE, .11)), pa = K.add(onTop(arrow(GREEN, .026, true)));
      const ticks = K.group(); for (let i = 0; i <= 9; i++) { const b = box(.035, .3, .035, 'black'); b.position.set(-2.95 + i * p, 1.55, 1.1); ticks.add(b); }
      K.label(V(2.6, .7, .2), 'برغي', 'Vis', 60, -190, 1, 2); K.label(() => N.position.clone().add(V(.2, 1.1, .8)), 'صامولة', 'Écrou', 60, -170, 1, 3); K.label(V(-2.95 + p * 2.5, 1.75, 1.1), 'خطوة p', 'Pas', 0, -90, 4, 4);
      return t => { const w0 = 1.7; let n; const L1 = K.len(1), L2 = K.len(2), L3 = K.len(3), s = t.since(1), f = u => u * w0 / TAU, a1 = f(L1 + L2), a3 = a1 - f(L3) * 1.0; if (s < 0) n = 0; else if (t.i <= 2) n = f(s); else if (t.i === 3) n = a1 - f(t.since(3)); else if (t.i === 4) { const q = t.since(4) - 1.2, c = Math.max(0, q), st = Math.floor(c / 2.2), fr = clamp((c / 2.2 - st) / .72); n = Math.round(a3) * ease(clamp(t.since(4) / 1)) + a3 * (1 - ease(clamp(t.since(4) / 1))) + st + ease(fr); } else { const c = Math.max(0, K.len(4) - 1.2), st = Math.floor(c / 2.2), fr = clamp((c / 2.2 - st) / .72); n = Math.round(a3) + st + ease(fr) + .9 * Math.sin(t.since(5) * .9); }
        S.rotation.x = n * TAU; N.position.x = -2.2 + n * p; const back = t.i === 3; fade(r, back ? 0 : 1); fade(r2, back ? 1 : 0); const x = N.position.x; fade(a, t.i === 4 ? 0 : t.i >= 5 ? 0 : 1); if (back) a.set(V(x - .1, -.2, 1.5), V(x - 1.9, -.2, 1.5)); else a.set(V(x + .1, -.2, 1.5), V(x + 1.9, -.2, 1.5)); ticks.visible = ptr.visible = t.i === 4; fade(pa, t.i === 4 ? t.k(4, .5, .5) : 0); pa.set(V(-2.95 + 2 * p, 1.85, 1.1), V(-2.95 + 3 * p, 1.85, 1.1)); };
    },
  },
  {
    id: 17, slug: 'bielle-manivelle', unit: 1, title: 'نظام ساعد - مدورة', fr: 'Système bielle-manivelle', floor: -2.5, drift: 3,
    formula: { step: 4, lines: ['C = 2 × r'], note: 'C: المشوار  -  r: نصف قطر المدورة' },
    steps: [
      { s: 'اَلْمُدَوِّرَةُ تَدُورُ، وَالْمُنْزَلَقُ يَتَحَرَّكُ ذَهَابًا وَإِيَابًا.', p: 'دوران ← ذهاب وإياب', c: [20, 16, 21, .3, 0, 0] },
      { s: 'اَلْأَجْزَاءُ هِيَ: اَلْمُدَوِّرَةُ، ثُمَّ السَّاعِدُ، ثُمَّ الْمُنْزَلَقُ، ثُمَّ الدَّلِيلُ.', p: 'مدورة، ساعد، منزلق، دليل', c: [12, 14, 20, .3, 0, 0] },
      { s: 'اَلسَّاعِدُ لَهُ وَصْلَتَانِ مُتَمَحْوِرَتَانِ فِي A وَ B، وَالْمُنْزَلَقُ لَهُ وَصْلَةٌ انْزِلَاقِيَّةٌ مَعَ الدَّلِيلِ.', p: 'متمحورة في A و B، وانزلاقية', c: [4, 8, 19, .3, 0, 0] },
      { s: 'اَلْمَسَافَةُ الَّتِي يَقْطَعُهَا الْمُنْزَلَقُ تُسَمَّى الْمِشْوَارَ. إِنَّهَا ضِعْفُ نِصْفِ قُطْرِ الْمُدَوِّرَةِ.', p: 'المشوار C = 2r', c: [0, 6, 19, .3, 0, 0], min: 8.5 },
      { s: 'هَذَا النِّظَامُ انْعِكَاسِيٌّ. فِي مُحَرِّكِ السَّيَّارَةِ، اَلْمِكْبَسُ هُوَ الَّذِي يُدَوِّرُ الْمُدَوِّرَةَ.', p: 'نظام انعكاسي: محرك السيارة', c: [26, 18, 20.5, .3, 0, 0] },
    ],
    q: 'نِصْفُ قُطْرِ الْمُدَوِّرَةِ ثَلَاثُونَ مِلِّيمِتْرًا. مَا هُوَ الْمِشْوَارُ؟', qd: 'نصف قطر المدورة \u200e30 mm. ما هو المشوار؟', a: 'C = 2 × 30 = 60 mm', say2: 'اِثْنَانْ فِي ثَلَاثِينَ، يُسَاوِي سِتِّينَ مِلِّيمِتْرًا.',
    build(K) {
      const r = 1.1, L = 3.4, x0 = -2.9, z = .55, cr = K.group(); cr.position.x = x0; const ds = new T.Shape(); ds.absarc(0, 0, 1.55, 0, TAU, false); cr.add(plate(ds, .4, 'orange', { seg: 60, bevel: .04 }), axle(.35, 1.9)); const pin = axle(.22, .8, 'dark'); pin.position.set(r, 0, z - .1); cr.add(pin); const bar = box(1, .1, .03, 'white'); bar.position.set(.5, 0, .21); cr.add(bar);
      const rod = K.group(); rod.add(plate(linkShape(L, .46, .36, .23, .2), .36, 'blue', { bevel: .04 })); const P = K.group(), pb = box(1.5, 1.15, 1.2, 'red'); pb.position.z = -.35; P.add(pb); const pp = axle(.2, .8, 'dark'); pp.position.z = z - .1; P.add(pp);
      const xm = x0 + L; for (const s of [-1, 1]) { const g = K.add(box(4.6, .22, 1.5, 'cast')); g.position.set(xm + .1, s * .7, -.35); } const bk = K.add(box(4.6, 1.6, .12, 'cast', { op: .35 })); bk.position.set(xm + .1, 0, -1.05); const st = K.add(box(4.6, 1.65, .5, 'cast')); st.position.set(xm + .1, -1.62, -.6); const sf = K.add(box(1, 2.4, .5, 'cast')); sf.position.set(x0, -1.25, -.75);
      const ra = K.add(spinArrow(1.9, -1, RED, .08, .9, PI * .6)); ra.position.set(x0, 0, .3); const da = K.add(arrow(GREEN, .1, true)), ca = K.add(onTop(arrow(GREEN, .055, true))), rr = K.add(onTop(arrow(RED, .05, true))); const F = K.add(arrow(RED, .14)); const A = V(), B = V();
      const m1 = K.add(box(.04, 1.6, .04, 'green')), m2 = K.add(box(.04, 1.6, .04, 'green')); m1.position.set(x0 + L - r, 1.35, .6); m2.position.set(x0 + L + r, 1.35, .6);
      K.label(V(x0 - .7, .9, .3), 'مدورة', 'Manivelle', -60, -230, 2, 2); K.label(() => A.clone().lerp(B, .5).setZ(.8), 'ساعد', 'Bielle', 30, -260, 2, 2); K.label(() => B.clone().add(V(.45, .2, .3)), 'منزلق (مكبس)', 'Coulisseau / piston', 80, -220, 2, 2); K.label(V(xm + 1.2, -.75, .4), 'دليل', 'Glissière', 60, 200, 2, 2); K.label(() => A.clone().setZ(1), 'A', '', -70, -120, 3, 3); K.label(() => B.clone().setZ(1), 'B', '', 60, -150, 3, 3); K.label(V(xm, 1.98, .6), 'المشوار C', 'Course', 0, -95, 4, 4);
      return t => { const w = -t.t * 1.7, x = x0 + r * Math.cos(w), y = r * Math.sin(w); cr.rotation.z = w; A.set(x, y, z); const bx = x + Math.sqrt(L * L - y * y); B.set(bx, 0, z); rod.position.set(x, y, z); rod.rotation.z = Math.atan2(-y, bx - x); P.position.x = bx; fade(ra, t.i === 5 ? .0 : 1); fade(da, t.i === 1 ? 1 : 0); da.set(V(xm - 1.2, 1.35, .3), V(xm + 1.2, 1.35, .3)); const k = t.i === 4 ? t.k(4, .4, .6) : 0; fade(ca, k); ca.set(V(xm - r, 1.95, .6), V(xm + r, 1.95, .6)); m1.visible = m2.visible = k > .5; fade(rr, k); rr.set(V(x0, 0, .9), V(x, y, .9)); const push = t.i >= 5 && Math.sin(w) < 0 && Math.cos(w) * 1 < 2; const out = t.i === 5 && Math.sin(w) > 0; fade(F, out ? 1 : 0); F.set(V(bx + 2.6, 0, 0), V(bx + .8, 0, 0)); };
    },
  },
  {
    id: 18, slug: 'pignon-cremaillere', unit: 1, title: 'نظام ترس - شبيكة', fr: 'Système pignon-crémaillère', floor: -2.3, drift: 3,
    formula: { step: 4, lines: ['L = π × m × Z'], note: 'انتقال الشبيكة في دورة واحدة' },
    steps: [
      { s: 'اَلتُّرْسُ عَجَلَةٌ مُسَنَّنَةٌ، وَالشُّبَيْكَةُ عَارِضَةٌ مُسَنَّنَةٌ مُسْتَقِيمَةٌ.', p: 'ترس + شبيكة (عارضة مسننة)', c: [24, 18, 20, 0, 0, 0] },
      { s: 'يَدُورُ التُّرْسُ فِي مَكَانِهِ، فَتَنْتَقِلُ الشُّبَيْكَةُ فِي خَطٍّ مُسْتَقِيمٍ.', p: 'دوران الترس ← انتقال الشبيكة', c: [10, 12, 18, 0, 0, 0] },
      { s: 'اَلنِّظَامُ انْعِكَاسِيٌّ: إِذَا دَفَعْنَا الشُّبَيْكَةَ، يَدُورُ التُّرْسُ.', p: 'نظام انعكاسي', c: [10, 12, 18, 0, 0, 0] },
      { s: 'فِي دَوْرَةٍ وَاحِدَةٍ، تَنْتَقِلُ الشُّبَيْكَةُ بِمُحِيطِ الدَّائِرَةِ الْأَسَاسِيَّةِ لِلتُّرْسِ.', p: 'دورة = محيط الدائرة الأساسية', c: [2, 8, 18.5, 0, 0, 0], min: 8 },
      { s: 'نَجِدُهُ فِي مِقْوَدِ السَّيَّارَةِ، وَفِي الْأَبْوَابِ الْآلِيَّةِ.', p: 'أمثلة: مقود السيارة، الأبواب الآلية', c: [28, 20, 20, 0, 0, 0] },
    ],
    q: 'مَا هِيَ الشُّبَيْكَةُ؟', a: 'عَارِضَةٌ مُسَنَّنَةٌ: كَأَنَّهَا عَجَلَةٌ قُطْرُهَا كَبِيرٌ جِدًّا.',
    build(K) {
      const m = .28, z = 12, r = m * z / 2, g = K.add(gear(z, m, 1, 'orange', { bore: .42 })); g.add(axle(.42, 2.6), dot(1.15, 0, .51, 'white', .15)); const y0 = -r - .0, R = K.add(rack(16, m, .95, 'blue', .55)); g.position.y = .5; R.position.y = .5 + y0; const bed = K.add(box(15, .3, 1.8, 'cast')); bed.position.y = .5 + y0 - 1.25 * m - .72; const dc = K.add(dashed(r, .53, RED, 44)); dc.position.y = .5; const ln = K.add(onTop(box(16, .03, .03, 'red'))); ln.position.set(0, .5 + y0, .5);
      const a1 = K.add(spinArrow(r + m + .4, -1, RED, .09, .7, PI * .6)); a1.position.set(0, .5, .5); const a2 = K.add(arrow(GREEN, .13)), hand = K.add(arrow(BLUE, .17)); const nose = box(.1, .5, .05, 'yellow'); nose.position.set(0, -1.25 * m - .28, .5); R.add(nose); const Ls = K.add(onTop(arrow(GREEN, .07)));
      K.label(V(.3, 1.6, .5), 'ترس', 'Pignon', 210, -110, 1, 2); K.label(() => V(2.8, .5 + y0 - .5, .5), 'شبيكة', 'Crémaillère', 90, 170, 1, 2); K.label(V(-r * .7, .5 + r * .7, .5), 'دائرة أساسية', 'Cercle primitif', -200, -110, 4, 4);
      return t => { const s = t.since(1); let f; const L1 = K.len(1), L2 = K.len(2), L3 = K.len(3), amp = 1.35, f12 = amp * Math.sin(Math.min(Math.max(s, 0), L1 + L2) * .8); f = f12; if (t.i === 3) f = f12 * (1 - t.k(3, 0, 1)) + .95 * Math.sin(Math.max(0, t.since(3) - .8) * 1.1) * 1; if (t.i === 4) { const e3 = .95 * Math.sin((L3 - .8) * 1.1); f = lerp(e3, -PI, t.k(4, 0, .9)); f += TAU * ease((t.since(4) - 1.2) / 4.6); } if (t.i >= 5) f = lerp(PI, 0, t.k(5, 0, 2)) + 1.0 * Math.sin(Math.max(0, t.since(5) - 1.6) * .8);
        g.rotation.z = f + PI / 2; const adv = f * r; R.position.x = adv; const df = t.i <= 2 ? Math.cos(Math.max(0, s) * .8) : t.i === 3 ? Math.cos((t.since(3) - .8) * 1.1) : 1; fade(a1, 0); a1.scale.x = df > 0 ? -1 : 1; fade(a1, t.i === 2 ? Math.min(1, Math.abs(df) * 3) : 0); const dir = df > 0 ? 1 : -1, yy = .5 + y0 - 1.25; fade(a2, t.i === 2 ? Math.min(1, Math.abs(df) * 3) : 0); a2.set(V(-.9 * dir - 2.4, yy + .1, 1), V(.9 * dir - 2.4, yy + .1, 1)); fade(hand, t.i === 3 ? Math.min(1, Math.abs(df) * 3) * t.k(3, .8, .4) : 0); hand.set(V(-.9 * dir - 2.4, yy + .1, 1), V(.9 * dir - 2.4, yy + .1, 1)); const k4 = t.i === 4 ? 1 : 0; fade(dc, k4 * t.k(4, .3, .5)); ln.visible = k4 > 0; fade(Ls, k4 && f > -PI + .15 ? 1 : 0); if (k4) Ls.set(V(-PI * r, yy - .02, .9), V(adv + .001, yy - .02, .9)); };
    },
  },
];

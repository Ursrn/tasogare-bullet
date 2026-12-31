// スキンのピックアップと期間限定：何が、いつ出るかの表と、期間限定スキンの形、布、待機モーション
// 限定装備（limited.js）と同じで、日本時間の日付だけで決まる。lim の付いた衣装は「期間限定スキン」のガチャにだけ出る
const LIMSKINS = [
  { id: 'kl_taika', star: 6, name: '大輪', pose: '手のひらから火の玉を打ち上げ、背中の花火を大きく咲かせる。', note: '背負った花火は、一度も消えたことがない。導火線がどこにあるかは、本人も忘れた。', ramp: [0x0a0816, 0x1c1740, 0x3a2f74, 0xf6e4bc], glow: 0xffc23c, acc: 0xff4632, mark: 0xffd878, plate: 0x141028, add: 'taika', helm: 'taika' },
  { id: 'kl_kitsune', star: 5, name: '宵宮の狐', pose: '提灯を掲げ、狐火をひとまわり歩かせる。', note: '祭りの帰り道、提灯がひとつ多い夜がある。数え直すと、狐がひとり減っている。', ramp: [0x1c0a14, 0x8c1a2c, 0xc83a38, 0xf8ecd8], glow: 0xffa63c, acc: 0xf4ecdc, add: 'kitsune', helm: 'kitsune', nof: 1 },
  { id: 'kl_shinkai', star: 5, name: '深海の潜り手', pose: '兜の弁をゆるめて泡を逃がし、くらげを泳がせる。', note: '潜水服の中は、いつも水深四百メートル。陸に上がった日のことは、まだ数えている途中。', ramp: [0x06141c, 0x17424e, 0x347c8a, 0xe2f2ea], glow: 0x48ffd8, acc: 0xd8984a, add: 'shinkai', helm: 'shinkai', nof: 1 },
  { id: 'kl_toudai', star: 4, name: '岬の灯台守', pose: '肩の灯りを回し、沖のほうを順に照らす。', note: '船はもう来ない。それでも灯りを回すのは、歩いて帰る人がいるから。', ramp: [0x2c1a04, 0xc4860a, 0xf4be20, 0xfff4cc], glow: 0xfff2a8, acc: 0x1c3c60, mark: 0xfff0a0, plate: 0x1c2c40, add: 'toudai', helm: 'toudai' },
  { id: 'kl_kijutsu', star: 5, name: '月下の奇術師', pose: '手の中で札を広げ、宙に放って一周させる。', note: '種も仕掛けもある。見つけた人には、次の公演の席が届く。', ramp: [0x0c0818, 0x281a50, 0x5a3c9c, 0xf6f0ff], glow: 0xc88cff, acc: 0xe8d8ff, mark: 0xe0b8ff, plate: 0x181028, add: 'kijutsu', helm: 'kijutsu' },
  { id: 'kl_douke', star: 4, name: '綱渡りの道化', pose: '三つの玉を、左右の手で投げては受ける。', note: '落ちるところを見に来た客が、毎晩いちばん大きな拍手をして帰る。', ramp: [0x200818, 0xa01a58, 0xe43e80, 0xfff0dc], glow: 0x40f4d4, acc: 0x18a89c, mark: 0x40f4d4, plate: 0xf4e8d8, add: 'douke', helm: 'douke' },
];
for (const k of LIMSKINS) { Object.assign(k, { slot: 'skin', lim: 1, bare: 1 }); SKINS.push(k); ITEM[k.id] = k; }
// 期間限定の回。並んだ順に1週間ずつ出て、最後まで行くと最初に戻る。k: 限定の衣装
const SKSERIES = [
  { t: '花火の上がる夜', s: '屋台の灯りが消えるまで', k: ['kl_taika', 'kl_kitsune'], c: ['#1a1046', '#d8402c', '#ffc84a'] },
  { t: '深海行き、最終便', s: '窓の外は、もう泡だけ', k: ['kl_shinkai', 'kl_toudai'], c: ['#04222e', '#148890', '#ffd060'] },
  { t: '真夜中のサーカス', s: '天幕は、朝には消えている', k: ['kl_kijutsu', 'kl_douke'], c: ['#1c0c3c', '#b02c78', '#80f8e0'] },
];
// ピックアップの順番。週の番号で1つずつ進む。長さがちがうので、組み合わせは毎週変わる
const SKUP = { 6: ['bd_god', 'k_shinku', 'bd_gik'], 5: ['k_denno', 'bd_mar', 'k_kikou', 'bd_enf', 'k_hoshi', 'bd_iro', 'k_ou'], 4: [['k_ame', 'bd_exe'], ['k_guren', 'bd_gho'], ['k_neko', 'bd_fix'], ['k_sajin', 'bd_aft'], ['k_sakura', 'bd_mkt'], ['k_tetsu', 'bd_ops'], ['k_snow', 'bd_was']] };

const SkLim = {
  FIRST: Math.floor((Date.UTC(2026, 11, 28) - 4 * DAY) / (7 * DAY)), // 最初の回の週。始まる前に公開された分は、最初の回に足す
  is: T => T === 'skin' || T === 'skup' || T === 'sklim',
  week(k = 0) { return Math.max(this.FIRST, Market.week()) + k; },
  // 札ごとの回。up: 出やすい衣装、key: 回ごとに違う名前、end: 終わる時刻。常設の「仕立屋の夜」では null
  at(T, k = 0) {
    const w = this.week(k), n = w - this.FIRST, o = { from: Market.monday(w), end: Market.monday(w + 1), key: T + w }; if (T === 'sklim') { const u = SKSERIES[n % SKSERIES.length]; return { ...u, ...o, up: u.k }; } if (T !== 'skup') return null;
    const up = [SKUP[6][n % 3], SKUP[5][n % SKUP[5].length], ...SKUP[4][n % SKUP[4].length]], hx = v => '#' + v.toString(16).padStart(6, '0'), r = ITEM[up[0]]; return { ...o, up, t: r.name, c: [hx(r.ramp[1]), hx(new THREE.Color(r.ramp[2]).lerp(new THREE.Color(r.acc), .55).getHex()), '#ffd84a'] };
  },
  // 札ごとの品ぞろえ。ピックアップと期間限定では、仕立屋の夜と BLACK DOSSIER の24着がいっしょに出る
  list(T) { if (T === 'skin') return Skin.all(); return [...(T === 'sklim' ? this.at(T).up.map(i => ITEM[i]) : []), ...Skin.all(), ...DOSSIER]; },
  // ★ごとの中身。U: 出やすい衣装（その★が出たときの半分）、R: 残り
  odds(T) { const up = this.at(T)?.up || [], L = this.list(T); return [6, 5, 4].map(n => { const l = L.filter(k => k.star === n); return { n, p: SKINPULL.rate[n], L: l, U: l.filter(k => up.includes(k.id)), R: l.filter(k => !up.includes(k.id)) }; }); },
  pick(g, rnd) { const L = g.U.length && (!g.R.length || rnd() < .5) ? g.U : g.R; return L[Math.min(L.length - 1, rnd() * L.length | 0)]; },
  // その限定の衣装が、次に出る回
  when(id) { for (let k = 0; k < SKSERIES.length; k++) { const u = this.at('sklim', k); if (u.up.includes(id)) return { ...u, on: !k }; } },
  from: k => k.lim ? '期間限定' : k.series === 'bd' ? 'BLACK DOSSIER' : '仕立屋の夜',
};

// ---- 頭 ----
Object.assign(Wear.helms, {
  // 大輪：ねじり鉢巻と、額から開く金の火花
  taika(H, g, k) {
    const W = Wear, M = KD.metal; H(W.dome(.126, .16, .14, .84, 2.4, 16, 11), xf(0, .004, -.006), k.ramp[1], KD.leather); H(W.arc(.112, .128, -.2, -.08, .62, 5.66, .02, 12, .98), xf(0, 0, -.008), k.ramp[0], KD.leather);
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.2832, b = a + .36, p = (q, y) => [Math.sin(q) * .134, .094 + y - Math.cos(q) * .012, Math.cos(q) * .146 - .004]; H(limb(p(a, -.012), p(b, .014), .017, .0171, 7), null, i % 2 ? k.acc : 0xfff6e4, KD.cloth); } // ねじり鉢巻
    for (const s of [-1, 1]) { H(limb([s * .03, .1, -.15], [s * .12, .17, -.2], .015, .009, 6), null, k.acc, KD.cloth); H(limb([s * .03, .1, -.15], [s * .1, .0, -.21], .014, .008, 6), null, 0xfff6e4, KD.cloth); }
    const b = new Builder(), L = (q, x, c) => b.add('l', q, x, c); H(CylZ(.03, .034, .022, 12), xf(0, .104, .146, -.15), k.ramp[3], M); L(new THREE.OctahedronGeometry(.017).scale(1, 1, .6), xf(0, .106, .162), k.acc);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .34, l = .2 - Math.abs(i - 4) * .019, p = r => [Math.sin(a) * r, .104 + Math.cos(a) * r, .142 - r * .28]; H(limb(p(.03), p(l), .0072, .0026, 5), null, k.ramp[3], M); L(new THREE.OctahedronGeometry(i % 2 ? .009 : .013), xf(...p(l + .012)), i % 2 ? k.acc : k.glow); } g.add(b.group({ l: Hero.neon() }));
  },
  // 宵宮の狐：白い狐の面と、立った大きな耳
  kitsune(H, g, k) {
    const W = Wear, wh = 0xfbf4e8, F = (T, c, d = KD.gloss) => H(Hero.facet(T, [0, 0, -.05], true), null, c, d); H(W.dome(.124, .156, .138, .6, 2.45, 16, 11), xf(0, .004, -.008), 0x1a1018, KD.hair); H(W.arc(.112, .13, -.2, -.07, .6, 5.68, .02, 12, .98), xf(0, 0, -.008), k.ramp[1], KD.cloth);
    for (const s of [-1, 1]) {
      const T = [0, .168, .088], B = [s * .062, .142, .1], C = [s * .118, .082, .052], D = [s * .122, -.01, .044], E = [s * .078, -.088, .088], N0 = [s * .024, .05, .14], N1 = [s * .022, -.026, .218], J = [s * .034, -.07, .158], Z = [0, .056, .148], N = [0, -.02, .226], Q = [0, -.066, .206], U = [0, -.112, .118], Y = [s * .072, .04, .114];
      F([[T, B, Z], [B, N0, Z], [B, Y, N0], [B, C, Y], [C, D, Y], [Z, N0, N1], [Z, N1, N], [N0, Y, N1], [Y, J, N1], [Y, D, E], [Y, E, J], [N, N1, Q], [N1, J, Q], [J, E, U], [J, U, Q]], wh);
      H(limb([s * .026, .036, .15], [s * .098, .072, .084], .009, .005, 5), null, k.ramp[1], KD.gloss); for (const [y, l] of [[-.018, .034], [-.04, .026]]) H(limb([s * .06, y, .134], [s * (.066 + l), y + .006, .098], .0048, .002, 5), null, k.ramp[2], KD.gloss); H(limb([s * .012, .13, .118], [s * .03, .096, .128], .007, .002, 5), null, k.ramp[2], KD.gloss);
      // 耳
      const e0 = [s * .04, .148, .02], e1 = [s * .118, .09, .0], e2 = [s * .122, .3, -.02], e3 = [s * .07, .13, -.06]; F([[e0, e1, e2], [e0, e3, e2], [e1, e3, e2]], wh, KD.hair); const q = v => [lerp(v[0], s * .09, .3), lerp(v[1], .18, .22), v[2] + .012]; F([[q(e0), q(e1), q(e2)]], k.ramp[2], KD.hair); H(limb([s * .1175, .278, -.017], [s * .122, .304, -.02], .012, .002, 5), null, 0x1a1018, KD.hair);
      // 赤い組みひもと鈴
      H(limb([s * .12, .04, .02], [s * .15, -.13, .03], .007, .0071, 6), null, k.ramp[2], KD.cloth); H(new THREE.SphereGeometry(.02, 12, 9), xf(s * .152, -.15, .032), 0xf0b83c, KD.metal);
    }
    H(new THREE.OctahedronGeometry(.014).scale(1.2, .8, .8), xf(0, -.02, .228), 0x1a1018, KD.gloss); H(new THREE.SphereGeometry(.013, 10, 7).scale(1, 1.5, .5), xf(0, .118, .118, -.4), k.ramp[2], KD.gloss);
    const b = new Builder(); for (const s of [-1, 1]) b.add('l', limb([s * .036, .03, .151], [s * .088, .058, .105], .0085, .003, 5), null, k.glow); g.add(b.group({ l: Hero.neon() }));
  },
  // 深海の潜り手：真鍮の丸い兜と、光る丸窓
  shinkai(H, g, k) {
    const W = Wear, br = k.acc, dk = 0x8a5a28, M = KD.metal; H(W.flat(new THREE.SphereGeometry(1, Lite.seg(26), Lite.seg(18)).scale(.182, .188, .184)), xf(0, .012, -.012), br, M); H(W.ring(.178, .013, 26), xf(0, .012, -.012, 1.5708), dk, M); H(Cyl(.15, .172, .05, 22), xf(0, -.158, -.008), dk, M);
    const sky = Tex.canvas(256, c => { const q = c.createRadialGradient(110, 90, 10, 128, 128, 150); q.addColorStop(0, '#d8fff4'); q.addColorStop(.25, '#48f0d0'); q.addColorStop(.7, '#0c6c7c'); q.addColorStop(1, '#042c3c'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(2,20,30,.85)'; for (const x of [92, 164]) { c.beginPath(); c.ellipse(x, 136, 13, 22, x < 128 ? .25 : -.25, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, r] of [[70, 74, 12], [94, 56, 6], [186, 190, 7], [196, 170, 4], [176, 206, 4]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });
    const m = new THREE.Mesh(new THREE.CircleGeometry(.1, Lite.seg(28)), new THREE.MeshBasicMaterial({ map: sky })); m.material.userData.hero = 1; m.position.set(0, .012, .176); m.frustumCulled = false; g.add(m); const b = new Builder(), L = (q, x, c) => b.add('l', q, x, c);
    H(CylZ(.122, .13, .05, 24, true), xf(0, .012, .158), dk, M); H(new THREE.TorusGeometry(.112, .016, 9, Lite.seg(28)), xf(0, .012, .184), br, M); for (let i = 0; i < 8; i++) { const a = i * .7854 + .39; H(CylZ(.011, .011, .02, 6), xf(Math.sin(a) * .113, .012 + Math.cos(a) * .113, .2), 0xffe0a0, M); } for (const s of [-1, 1]) H(limb([s * .036, -.09, .19], [s * .036, .112, .19], .0055, .0056, 6), null, dk, M);
    for (const s of [-1, 1]) { const q = xf(s * .178, .02, -.004, 0, s * 1.5708); H(CylZ(.066, .072, .03, 18), q, dk, M); H(new THREE.TorusGeometry(.056, .012, 8, Lite.seg(20)), q.clone().multiply(xf(0, 0, .018)), br, M); L(CylZ(.046, .046, .006, 18), q.clone().multiply(xf(0, 0, .018)), 0x1fb8a8); H(Cyl(.022, .026, .06, 10), xf(s * .1, .165, -.09, -.6, 0, s * -.5), dk, M); }
    H(Cyl(.03, .042, .036, 12), xf(0, .208, -.012), dk, M); H(Cyl(.012, .012, .05, 8), xf(0, .24, -.012), br, M); H(W.ring(.036, .008, 16), xf(0, .262, -.012), 0xe04a34, M); for (const a of [0, 1.5708]) H(limb([Math.sin(a) * -.034, .262, Math.cos(a) * -.034 - .012], [Math.sin(a) * .034, .262, Math.cos(a) * .034 - .012], .005, .0051, 5), null, 0xe04a34, M);
    H(rbox(.06, .034, .03, .008), xf(0, .152, .13, -.7), dk, M); L(rbox(.04, .018, .01, .004), xf(0, .164, .148, -.7), k.glow); g.add(b.group({ l: Hero.neon() }));
  },
  // 岬の灯台守：つばの広い雨よけ帽
  toudai(H, g, k) {
    const W = Wear, c = k.ramp, n = Lite.on ? 14 : 26, rg = (f, r, y, z) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.2832, bk = (1 - Math.cos(a)) / 2; return [Math.sin(a) * r, y - f * bk, Math.cos(a) * r * 1.08 + z - f * .5 * bk]; });
    H(W.dome(.13, .162, .142, .84, 2.4, 16, 11), xf(0, .004, -.006), c[0], KD.leather); H(Hero.loft([rg(0, .034, .226, -.016), rg(0, .096, .236, -.016), rg(0, .136, .176, -.008), rg(.012, .15, .112, 0)], [0, .1, 0], true), null, c[2], KD.gloss); H(Hero.facet(rg(0, .034, .226, -.016).slice(0, -1).map((p, i, L) => [p, L[(i + 1) % L.length], [0, .256, -.02]]), [0, 0, 0], true), null, c[3], KD.gloss);
    H(Hero.loft([rg(.012, .148, .114, 0), rg(.07, .212, .092, -.004), rg(.12, .262, .074, -.012)], [0, .4, 0], true), null, c[2], KD.gloss); const E = rg(.12, .262, .074, -.012); for (let i = 0; i < n; i++) H(limb(E[i], E[i + 1], .0075, .0076, 5), null, c[1], KD.gloss); H(Hero.loft([rg(.012, .153, .116, 0), rg(.006, .148, .142, -.002)], [0, .1, 0], true), null, k.acc, KD.leather);
    H(W.plate([[-.026, -.03], [.026, -.03], [.034, .012], [0, .036], [-.034, .012]], .01, .004), xf(0, .142, .152, -.2), 0xd8dee6, KD.metal); for (const s of [-1, 1]) H(limb([s * .14, .09, .02], [s * .098, -.15, .07], .009, .0091, 6), null, k.acc, KD.leather); H(W.arc(.112, .13, -.21, -.07, .6, 5.68, .022, 12, 1), xf(0, 0, -.008), c[1], KD.gloss);
    const b = new Builder(); b.add('l', W.plate([[-.01, -.014], [.01, -.014], [.012, .008], [0, .018], [-.012, .008]], .006, .002), xf(0, .143, .166, -.2), k.glow); g.add(b.group({ l: Hero.neon() }));
  },
  // 月下の奇術師：傾いた高い帽子と、片方だけの月の飾り
  kijutsu(H, g, k) {
    const W = Wear, c = k.ramp, G = KD.gloss, m = xf(.01, .1, -.012, -.1, 0, -.13), P = (q, x, h, d) => H(q, m.clone().multiply(x || new THREE.Matrix4()), h, d); H(W.dome(.124, .156, .138, .82, 2.4, 16, 11), xf(0, .004, -.006), c[1], KD.leather); H(W.arc(.112, .128, -.2, -.07, .6, 5.68, .02, 12, .98), xf(0, 0, -.008), c[0], KD.leather);
    H(W.arc(.128, .124, .034, .13, -1.2, 1.2, .02, 10, 1.02), null, c[0], KD.leather); P(Cyl(.156, .126, .2, 26), xf(0, .115, 0), c[1], G); P(Cyl(.16, .158, .012, 26), xf(0, .218, 0), c[2], G); P(Cyl(.222, .226, .014, 30), xf(0, .02, 0, 0, 0, 0, 1, 1, 1.02), c[1], G); P(W.ring(.225, .009, 30), xf(0, .021, 0, 0, 0, 0, 1, 1, 1.02), c[3], G); P(Cyl(.1345, .1265, .062, 26), xf(0, .058, 0), c[3], KD.cloth); P(W.ring(.161, .005, 26), xf(0, .224, 0), c[3], G);
    const b = new Builder(), L = (q, x, h) => b.add('l', q, m.clone().multiply(x), h); L(W.ring(.136, .0055, 26), xf(0, .094, 0), k.glow); const S = new THREE.Shape(); S.absarc(0, 0, .058, .9, 5.38, false); S.absarc(.03, 0, .046, 5.1, 1.18, true); L(new THREE.ExtrudeGeometry(S, { depth: .012, bevelEnabled: false, curveSegments: 10 }), xf(-.1, .1, .116, -.1, -.62, .3), 0xffe9a0); for (const [x, y, s] of [[.03, .165, 1], [.076, .135, .65], [-.004, .19, .6]]) L(new THREE.OctahedronGeometry(.017 * s).scale(.55, 1.5, .5), xf(x, y, .148 - Math.abs(x) * .3), 0xfff4d0);
    for (const [i, a] of [[0, 2.1], [1, 2.35], [2, 1.88]]) P(W.plate([[-.016, 0], [.016, 0], [.03, .12], [0, .2 - i * .03], [-.02, .12]], .006, .002), xf(Math.sin(a) * .142, .05, Math.cos(a) * .142, -.3, a, i * .2 - .15), i % 2 ? c[2] : c[3], KD.cloth); g.add(b.group({ l: Hero.neon() })); // 羽根
  },
  // 綱渡りの道化：左右で色のちがう頭巾に、鈴の付いた三本の角
  douke(H, g, k) {
    const W = Wear, c = k.ramp, C = KD.cloth; for (const s of [-1, 1]) { const q = W.flat(new THREE.SphereGeometry(1, 10, 11, s > 0 ? Math.PI / 2 + .84 : -Math.PI / 2, s > 0 ? Math.PI - .84 : Math.PI - .84, 0, 2.4).scale(.13, .162, .142)); H(q, xf(0, .004, -.006), s > 0 ? c[2] : k.acc, C); }
    const horn = (p, h, e) => { const n = Lite.on ? 6 : 10; let a = p[0], r0 = p[3]; const at = t => { const u = 1 - t; return [0, 1, 2].map(i => u * u * p[0][i] + 2 * u * t * p[1][i] + t * t * p[2][i]); }; for (let i = 1; i <= n; i++) { const b = at(i / n), r1 = lerp(p[3], .014, i / n); H(limb(a, b, r0, r1, 9), null, i % 4 === 3 ? c[3] : h, C); a = b; r0 = r1; } H(new THREE.SphereGeometry(.027, 12, 9), xf(...p[2]), 0xf4c048, KD.metal); H(rbox(.034, .005, .034, .002), xf(p[2][0], p[2][1] - .006, p[2][2]), 0x4a2c10); };
    horn([[.072, .1, -.01], [.2, .33, -.02], [.315, .09, .03], .076], c[2]); horn([[-.072, .1, -.01], [-.2, .33, -.02], [-.315, .09, .03], .076], k.acc); horn([[0, .13, -.05], [.02, .36, -.14], [0, .16, -.33], .076], c[1]);
    H(W.arc(.134, .13, .068, .094, .0, 6.2832, .02, 18, 1.08), xf(0, .004, -.002), c[3], C); for (let i = 0; i < 7; i++) { const a = (i - 3) * .36; H(W.plate([[-.024, .0], [.024, 0], [0, -.05]], .008, .002), xf(Math.sin(a) * .138, .078, Math.cos(a) * .148, 0, a), i % 2 ? k.acc : c[2], C); }
    // 首のひだ襟
    const n = Lite.on ? 24 : 44, R = r => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * 6.2832; return [Math.sin(a) * r, -.18 + (i % 2 ? .034 : -.034) * (r > .15 ? 1 : .4) - (r > .15 ? .02 : 0), Math.cos(a) * r * .95]; }); H(Hero.loft([R(.1), R(.24)], [0, 0, 0], true), null, c[3], C); H(Hero.loft([R(.09), R(.2)].map(q => q.map(([x, y, z]) => [x, y + .045, z])), [0, .2, 0], true), null, c[2], C);
    const b = new Builder(); for (const s of [-1, 1]) b.add('l', new THREE.OctahedronGeometry(.012).scale(.7, 1.6, .5), xf(s * .056, -.07, .108), k.glow); g.add(b.group({ l: Hero.neon() }));
  },
});

// ---- 体 ----
// 前で合わせる襟。w: 幅、c: 色
const limLapel = (A, B, W, c, e, w = .05) => { for (const s of [-1, 1]) { const P = [[s * .1, .5, .07], [s * .105, .42, .162], [s * .075, .25, .214], [s * -.04, .02, .172]]; for (let i = 0; i < 3; i++) { const a = P[i], b = P[i + 1], o = i === 2 ? s < 0 ? .004 : 0 : 0, q = (p, d) => [p[0] + s * d, p[1] + d * .1, p[2] - Math.abs(d) * .35 + o]; A(B.chest, Hero.facet([[q(a, 0), q(a, w), q(b, w)], [q(a, 0), q(b, w), q(b, 0)]], [0, .25, -.3], true), null, c, KD.cloth); A(B.chest, limb(q(a, w), q(b, w), .0055, .0056, 5), null, e, KD.gloss); } } };
Object.assign(Wear.sets, {
  taika(A, L, k, c, B, W) {
    const M = KD.metal, go = c[3], C = KD.cloth; limLapel(A, B, W, k.acc, go, .062); for (const y of [.36, .12]) L(B.chest, new THREE.OctahedronGeometry(.02).scale(1, 1, .4), xf(0, y, y > .3 ? .206 : .196), k.glow);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) { A(B.chest, W.arc(.165 + i * .02, .1 + i * .028, -.035 - i * .045, .072 - i * .045, -1.5, 1.5, .02, 9, 1, .018), xf(s * .236, .43, 0, 0, s * 1.5708).multiply(xf(0, 0, 0, -.28)), [c[2], k.acc, c[1]][i], i === 1 ? C : M); A(B.chest, W.arc(.169 + i * .02, .167 + i * .02, -.042 - i * .045, -.03 - i * .045, -1.5, 1.5, .012, 9, 1, .018), xf(s * .236, .43, 0, 0, s * 1.5708).multiply(xf(0, 0, 0, -.28)), go, M); }
      const u = s > 0 ? B.ual : B.uar, f = s > 0 ? B.fal : B.far, t = s > 0 ? B.thl : B.thr, h = s > 0 ? B.shl : B.shr; A(u, W.ring(.142, .012, 16), xf(0, -.2, 0), k.acc, C);
      A(f, W.arc(.118, .146, -.21, -.02, 0, 6.2832, .02, 14, 1), null, c[1], M); for (const y of [-.03, -.2]) A(f, W.ring(y < -.1 ? .124 : .148, .009, 16), xf(0, y, 0), go, M); for (let i = 0; i < 8; i++) { const a = i * .7854, p = r => [Math.sin(a) * r * .5 + .0, -.115 + Math.cos(a) * r, .148 - r * .1]; L(f, limb(p(.014), p(.046), .0042, .0018, 4), xf(0, 0, 0, 0, s * .9), i % 2 ? k.acc : k.glow); }
      A(t, W.arc(.118, .13, -.34, -.1, -1.25, 1.25, .018, 8, 1, .03), xf(0, 0, 0, 0, s * .5), c[1], M); A(t, W.arc(.121, .119, -.352, -.335, -1.25, 1.25, .014, 8, 1, .03), xf(0, 0, 0, 0, s * .5), go, M);
      A(h, W.plate([[-.05, -.05], [.05, -.05], [.06, .03], [0, .09], [-.06, .03]], .024, .008), xf(0, .01, .076), go, M); A(h, W.arc(.094, .11, -.33, -.05, -1.6, 1.6, .02, 8, 1, .01), null, c[1], M); for (const y of [-.1, -.17, -.24, -.31]) A(h, W.ring(.112 - (y + .1) * -.07, .0085, 14), xf(0, y, 0, .1), k.acc, C);
      // 腰に下げた尺玉
      const q = xf(s * .2, -.09, .07); A(B.hips, new THREE.SphereGeometry(.068, 16, 12), q, c[0], KD.leather); for (const r of [[0, 0, 0], [1.5708, 0, 0], [0, 0, 1.5708]]) A(B.hips, W.ring(.069, .006, 18), q.clone().multiply(xf(0, 0, 0, ...r)), k.acc, C); A(B.hips, limb([s * .2, -.03, .07], [s * .17, .07, .09], .007, .0071, 6), null, go, C); L(B.hips, new THREE.SphereGeometry(.012, 8, 6), xf(s * .206, -.022, .076), k.glow);
    }
    // 太い帯と、ねじった金の綱
    A(B.hips, W.arc(.202, .2, .0, .13, 0, 6.2832, .024, 20, .82), null, k.acc, C); for (let i = 0; i < 26; i++) { const p = (j, y) => { const a = j / 26 * 6.2832; return [Math.sin(a) * .218, y, Math.cos(a) * .182]; }; A(B.hips, limb(p(i, .052), p(i + 1.2, .078), .0135, .0136, 6), null, i % 2 ? go : 0xd89a34, C); } A(B.hips, new THREE.SphereGeometry(.036, 12, 9), xf(0, .064, .19), go, C); for (const s of [-1, 1]) { A(B.hips, limb([s * .01, .05, .2], [s * .05, -.15, .215], .014, .02, 7), null, go, C); A(B.hips, limb([s * .05, -.15, .215], [s * .054, -.2, .215], .024, .03, 8), null, k.acc, C); }
    A(B.chest, W.arc(.17, .15, .44, .56, .62, 5.66, .022, 14, .86), null, k.acc, C); A(B.chest, W.arc(.173, .17, .55, .564, .62, 5.66, .026, 14, .86), null, go, M);
  },
  kitsune(A, L, k, c, B, W) {
    const C = KD.cloth, wh = c[3], go = 0xf0b83c, M = KD.metal; limLapel(A, B, W, wh, k.ramp[0], .05); A(B.chest, W.arc(.165, .14, .44, .55, .66, 5.62, .02, 14, .86), null, wh, C);
    // たすきの紅白の綱と、鈴
    const P = Array.from({ length: 19 }, (_, i) => { const u = i / 18, a = lerp(1.15, -1.9, u); return [Math.sin(a) * .25, lerp(.44, .02, u), Math.cos(a) * .21 + .012]; }); for (let i = 0; i < 18; i++) A(B.chest, limb(P[i], P[i + 1], .021, .0211, 7), null, i % 2 ? wh : c[2], C); for (const i of [4, 8, 12]) { A(B.chest, new THREE.SphereGeometry(.031, 12, 9), xf(P[i][0], P[i][1] - .036, P[i][2] + .012), go, M); A(B.chest, rbox(.04, .006, .02, .002), xf(P[i][0], P[i][1] - .042, P[i][2] + .034), 0x3a1c10); }
    for (const s of [-1, 1]) { const u = s > 0 ? B.ual : B.uar, f = s > 0 ? B.fal : B.far, t = s > 0 ? B.thl : B.thr, h = s > 0 ? B.shl : B.shr;
      A(u, W.arc(.2, .15, -.24, .0, 0, 6.2832, .016, 14, 1), xf(s * .01, 0, 0), c[2], C); A(u, W.dome(.15, .085, .15, 0, 1.6, 14, 5), xf(s * .01, -.002, 0), c[2], C); A(u, W.arc(.203, .194, -.246, -.205, 0, 6.2832, .018, 14, 1), xf(s * .01, 0, 0), wh, C); for (let i = 0; i < 9; i++) { const a = i * .698; A(u, W.plate([[-.026, 0], [.026, 0], [0, .044]], .006, .002), xf(Math.sin(a) * .188 + s * .01, -.2, Math.cos(a) * .188, -.24, a), wh, C); } // 広がった袖
      for (let i = 0; i < 5; i++) A(f, W.ring(.122 - i * .005, .014, 14), xf(0, -.04 - i * .036, 0, i % 2 ? .15 : -.13), i % 2 ? wh : k.ramp[0], C); A(h, W.arc(.09, .108, -.32, -.04, 0, 6.2832, .018, 12, 1), null, wh, C); for (let i = 0; i < 4; i++) A(h, W.ring(.108 - i * .006, .008, 14), xf(0, -.08 - i * .07, 0, i % 2 ? .2 : -.2), c[2], C); A(t, W.ring(.112, .012, 14), xf(0, -.3, 0), wh, C); }
    A(B.hips, W.arc(.202, .2, -.005, .125, 0, 6.2832, .024, 18, .82), null, k.ramp[0], C); A(B.hips, W.ring(.21, .011, 24), xf(0, .06, 0, 0, 0, 0, 1, 1, .82), go, C); L(B.hips, new THREE.OctahedronGeometry(.02).scale(1, 1, .5), xf(0, .06, .186), k.glow);
    // 背中の大きな蝶結び
    for (const s of [-1, 1]) { A(B.hips, W.plate([[0, -.016], [s * .05, -.06], [s * .17, -.045], [s * .185, .06], [s * .055, .075], [0, .024]], .05, .012), xf(0, .15, -.235, -.1), c[2], C); A(B.hips, W.plate([[0, 0], [s * .1, -.3], [s * .02, -.33]], .014, .005), xf(s * .1, .13, -.2, .1, 0, s * .2), wh, C); } A(B.hips, rbox(.058, .07, .06, .018), xf(0, .15, -.215), wh, C);
  },
  shinkai(A, L, k, c, B, W) {
    const M = KD.metal, br = k.acc, dk = 0x8a5a28, R = KD.leather; A(B.chest, W.arc(.25, .16, .33, .5, 0, 6.2832, .03, 24, .84), null, br, M); A(B.chest, W.ring(.17, .02, 24), xf(0, .505, 0, 0, 0, 0, 1, 1, .9), dk, M); A(B.chest, W.ring(.25, .014, 26), xf(0, .335, 0, 0, 0, 0, 1, 1, .84), dk, M); for (let i = 0; i < 10; i++) { const a = i * .6283 + .31; A(B.chest, new THREE.SphereGeometry(.015, 8, 6), xf(Math.sin(a) * .222, .4, Math.cos(a) * .19), 0xffe0a0, M); }
    A(B.chest, W.plate([[-.11, .1], [.11, .1], [.1, -.09], [.05, -.13], [-.05, -.13], [-.1, -.09]], .03, .01), xf(0, .2, .172, -.03), br, M); A(B.chest, CylZ(.058, .062, .03, 20), xf(0, .2, .214), dk, M); L(B.chest, CylZ(.044, .044, .012, 20), xf(0, .2, .232), 0x0c5860); L(B.chest, limb([0, .2, .242], [.022, .226, .242], .004, .002, 4), null, 0xffffff); for (let i = 0; i < 7; i++) { const a = (i - 3) * .6; L(B.chest, rbox(.005, .012, .006, .001), xf(Math.sin(a) * .036, .2 + Math.cos(a) * .036, .24, 0, 0, -a), k.glow); } // 圧力計
    for (const s of [-1, 1]) { A(B.chest, Cyl(.068, .068, .34, 16), xf(s * .08, .2, -.26), br, M); for (const y of [.37, .03]) A(B.chest, new THREE.SphereGeometry(.068, 14, 8), xf(s * .08, y, -.26), dk, M); for (const y of [.1, .3]) A(B.chest, W.ring(.07, .009, 16), xf(s * .08, y, -.26), dk, M); L(B.chest, rbox(.012, .16, .01, .003), xf(s * .08, .2, -.33), k.glow);
      const H = [[s * .1, .42, -.25], [s * .26, .52, -.18], [s * .28, .44, .08], [s * .16, .3, .2]]; let a = H[0]; for (let i = 1; i <= 12; i++) { const t = i / 12, u = 1 - t, b = [0, 1, 2].map(j => u ** 3 * H[0][j] + 3 * u * u * t * H[1][j] + 3 * u * t * t * H[2][j] + t ** 3 * H[3][j]); A(B.chest, limb(a, b, i % 2 ? .02 : .025, i % 2 ? .0201 : .0251, 7), null, i % 2 ? c[0] : c[1], R); a = b; }
      const u = s > 0 ? B.ual : B.uar, f = s > 0 ? B.fal : B.far, t = s > 0 ? B.thl : B.thr, h = s > 0 ? B.shl : B.shr, ft = s > 0 ? B.ftl : B.ftr; for (const y of [-.06, -.12, -.18, -.24]) A(u, W.ring(.138 - (y + .06) * -.05, .018, 16), xf(0, y, 0), c[y < -.1 && y > -.2 ? 2 : 1], R); A(f, W.arc(.126, .146, -.12, -.01, 0, 6.2832, .022, 14, 1), null, c[2], R); A(f, W.arc(.142, .118, -.235, -.12, 0, 6.2832, .024, 14, 1), null, br, M); L(f, W.ring(.13, .006, 16), xf(0, -.125, 0), k.glow);
      A(t, W.arc(.126, .13, -.34, -.06, 0, 6.2832, .02, 14, 1), null, c[1], R); A(t, rbox(.05, .11, .06, .01), xf(s * .13, -.2, .03), dk, M); A(h, W.dome(.1, .09, .1, 0, 1.6, 12, 5), xf(0, .02, .02, 1.35), br, M); A(h, W.arc(.104, .112, -.24, -.06, 0, 6.2832, .02, 14, 1), null, c[1], R); A(h, W.arc(.118, .1, -.34, -.22, 0, 6.2832, .026, 14, 1), null, br, M); A(ft, rbox(.15, .05, .32, .014), xf(0, -.066, .06), dk, M); A(ft, W.dome(.076, .07, .1, 0, 1.6, 12, 5), xf(0, -.03, .14), br, M); }
    A(B.hips, W.arc(.208, .2, .02, .11, 0, 6.2832, .026, 18, .82), null, c[0], R); for (const a of [-.75, -.25, .25, .75, 1.6, -1.6, 2.4, -2.4]) A(B.hips, rbox(.074, .09, .05, .01), xf(Math.sin(a) * .222, .055, Math.cos(a) * .186, 0, a), Math.abs(a) < 1 ? br : dk, M); // 重り
  },
  toudai(A, L, k, c, B, W) {
    const G = KD.gloss, R = KD.leather, M = KD.metal, nv = k.acc; A(B.chest, W.arc(.225, .212, -.05, .36, .1, 6.18, .016, 22, .8), null, c[2], G); A(B.chest, W.arc(.215, .14, .36, .47, .3, 5.98, .018, 18, .82), null, c[2], G); A(B.chest, W.arc(.176, .15, .45, .57, .5, 5.78, .024, 14, .86), null, c[1], G); A(B.chest, W.arc(.23, .228, .1, .15, .1, 6.18, .014, 22, .8), null, 0xe8f0f4, M); // 反射の帯
    A(B.chest, W.plate([[-.12, .2], [.12, .2], [.16, .06], [.15, -.24], [-.15, -.24], [-.16, .06]], .03, .008), xf(0, .2, .186), c[2], G); A(B.chest, rbox(.01, .42, .01, .003), xf(.03, .19, .226), c[1], G); A(B.chest, rbox(.3, .05, .01, .003), xf(0, .125, .222), 0xe8f0f4, M); for (const y of [.33, .22, .04]) { A(B.chest, limb([-.05, y, .23], [.06, y, .23], .0085, .0086, 6), null, nv, R); A(B.chest, Cyl(.013, .013, .055, 8), xf(-.03, y, .242, 0, 0, .2), 0xe8d0a0, KD.cloth); } A(B.chest, W.arc(.236, .22, .27, .37, -.0, 6.2832, .014, 22, .8, 0), null, c[1], G); // 肩の当て布
    for (const s of [-1, 1]) { const u = s > 0 ? B.ual : B.uar, f = s > 0 ? B.fal : B.far, h = s > 0 ? B.shl : B.shr, ft = s > 0 ? B.ftl : B.ftr; A(u, W.arc(.152, .14, -.26, -.02, 0, 6.2832, .016, 14, 1), null, c[2], G); A(u, W.arc(.154, .152, -.2, -.155, 0, 6.2832, .014, 14, 1), null, 0xe8f0f4, M); A(f, W.arc(.14, .142, -.18, .0, 0, 6.2832, .016, 14, 1), null, c[2], G); A(f, W.arc(.146, .144, -.2, -.15, 0, 6.2832, .02, 14, 1), null, nv, R);
      A(h, W.arc(.112, .122, -.34, -.02, 0, 6.2832, .02, 14, 1), null, nv, G); A(h, W.ring(.124, .013, 16), xf(0, -.02, 0), c[2], G); A(ft, rbox(.13, .07, .27, .02), xf(0, -.036, .05), nv, G); A(ft, rbox(.138, .024, .285, .008), xf(0, -.076, .05), c[2], G); A(B.hips, rbox(.09, .11, .04, .01), xf(s * .16, -.09, .16, 0, s * .6), c[1], G); }
    A(B.hips, W.arc(.226, .224, .05, .095, 0, 6.2832, .016, 20, .82), null, nv, R); A(B.hips, rbox(.07, .055, .02, .006), xf(0, .072, .192), 0xd8dee6, M);
    // 左肩の回る灯り：台と、上の屋根。中の灯りは rig
    const q = xf(.29, .49, -.03); A(B.chest, Cyl(.075, .09, .05, 14), q, nv, M); A(B.chest, W.ring(.084, .008, 16), q.clone().multiply(xf(0, .03, 0)), 0xd8dee6, M); for (let i = 0; i < 6; i++) { const a = i * 1.047; A(B.chest, limb([Math.sin(a) * .068, .03, Math.cos(a) * .068], [Math.sin(a) * .068, .16, Math.cos(a) * .068], .005, .0051, 5), q, 0xd8dee6, M); } A(B.chest, Cyl(.014, .086, .056, 14), q.clone().multiply(xf(0, .186, 0)), 0xd23c2c, M); A(B.chest, new THREE.SphereGeometry(.015, 8, 6), q.clone().multiply(xf(0, .22, 0)), 0xd8dee6, M);
    A(B.chest, limb([.17, .46, .13], [.15, .02, .2], .016, .0161, 6), null, nv, R); for (let i = 0; i < 5; i++) A(B.chest, new THREE.TorusGeometry(.082 + (i % 2) * .008, .013, 6, Lite.seg(20)), xf(-.13, .16, -.215 - i * .012, .1, .1), i % 2 ? 0xe8d8b0 : 0xc8b488, KD.cloth); // 背中の巻いた綱
  },
  kijutsu(A, L, k, c, B, W) {
    const C = KD.cloth, G = KD.gloss, wh = c[3], M = KD.metal; A(B.chest, W.plate([[-.075, .2], [.075, .2], [.05, .02], [0, -.12], [-.05, .02]], .012, .004), xf(0, .22, .188, -.04), wh, C); for (const y of [.31, .24, .17]) L(B.chest, new THREE.OctahedronGeometry(.01).scale(1, 1.4, .6), xf(0, y, .212), k.glow);
    for (const s of [-1, 1]) { A(B.chest, W.plate([[s * .05, .24], [s * .15, .2], [s * .17, .1], [s * .115, .08], [s * .02, -.12]], .02, .006), xf(0, .22, .184, -.04), c[2], G); A(B.chest, W.plate([[0, 0], [s * .062, .036], [s * .066, -.036]], .02, .007), xf(0, .424, .19, -.1), k.glow === 0 ? wh : c[2], G); A(B.chest, limb([s * .05, .465, .19], [s * .15, .42, .19], .0055, .0056, 5), null, wh, G); A(B.chest, limb([s * .17, .32, .188], [s * .02, .1, .2], .0055, .0056, 5), null, wh, G);
      const u = s > 0 ? B.ual : B.uar, f = s > 0 ? B.fal : B.far, t = s > 0 ? B.thl : B.thr, h = s > 0 ? B.shl : B.shr; A(u, W.dome(.166, .11, .155, 0, 1.55, 12, 5), xf(s * .008, -.01, 0, 0, 0, s * -.3), c[2], C); A(u, W.ring(.157, .007, 18), xf(s * .008, -.012, 0, 0, 0, s * -.3), wh, G); A(f, W.arc(.16, .126, -.2, -.1, 0, 6.2832, .016, 14, 1), null, c[2], C); A(f, W.arc(.15, .11, -.23, -.17, 0, 6.2832, .014, 14, 1), null, wh, C); L(f, new THREE.OctahedronGeometry(.012), xf(s * .148, -.15, .03), k.glow);
      A(h, W.arc(.1, .12, -.3, .05, 0, 6.2832, .02, 14, 1), null, c[0], G); A(h, W.arc(.127, .118, .0, .07, 0, 6.2832, .02, 14, 1), null, c[2], G); A(h, W.ring(.127, .006, 18), xf(0, .07, 0), wh, G); for (let i = 0; i < 4; i++) A(t, W.plate([[-.024, 0], [0, .042], [.024, 0], [0, -.042]], .006, .002), xf(s * .094, -.08 - i * .09, .05, 0, s * 1.05), i % 2 ? c[2] : c[3], C); }
    A(B.chest, new THREE.SphereGeometry(.02, 10, 8), xf(0, .424, .206), wh, G); A(B.chest, W.arc(.21, .15, .43, .62, .78, 5.5, .018, 14, .9), null, c[2], C); A(B.chest, W.arc(.213, .209, .606, .622, .78, 5.5, .022, 14, .9), null, wh, G); // 高い襟
    A(B.hips, W.arc(.2, .196, .02, .11, 0, 6.2832, .02, 18, .82), null, c[2], C); L(B.hips, W.plate([[-.02, 0], [0, .03], [.02, 0], [0, -.03]], .01, .003), xf(0, .066, .172), k.glow); A(B.chest, limb([.13, .12, .182], [.07, .04, .182], .004, .0041, 5), null, 0xf0c860, M); A(B.chest, limb([.07, .04, .182], [.02, .09, .194], .004, .0041, 5), null, 0xf0c860, M);
  },
  douke(A, L, k, c, B, W) {
    const C = KD.cloth, wh = c[3], tl = k.acc, go = 0xf4c048, M = KD.metal; for (const s of [-1, 1]) A(B.chest, W.arc(.216, .208, -.06, .37, s > 0 ? .0 : -3.1416, s > 0 ? 3.1416 : 0, .014, 12, .8), null, s > 0 ? tl : c[2], C); // 左右で色を分けた上着
    for (const s of [-1, 1]) A(B.chest, W.plate([[0, .2], [s * .12, .2], [s * .16, .06], [s * .14, -.24], [0, -.24]], .028, .008), xf(0, .2, .182), s > 0 ? tl : c[2], C); for (let y = 0; y < 3; y++) for (let x = -1; x < 2; x++) { const a = x * .42 + (y % 2 ? .21 : 0); if (y % 2 && x === 1) continue; A(B.chest, W.plate([[-.036, 0], [0, .058], [.036, 0], [0, -.058]], .008, .002), xf(x * .088 + (y % 2 ? .044 : 0), .29 - y * .11, .217), (x + y) % 2 ? wh : k.ramp[0], C); } for (const y of [.34, .23, .12, .01]) A(B.chest, new THREE.SphereGeometry(.022, 12, 9), xf(0, y, .228), go, M);
    for (const s of [-1, 1]) { const u = s > 0 ? B.ual : B.uar, f = s > 0 ? B.fal : B.far, t = s > 0 ? B.thl : B.thr, h = s > 0 ? B.shl : B.shr, ft = s > 0 ? B.ftl : B.ftr, a = s > 0 ? c[2] : tl, b = s > 0 ? tl : c[2]; A(u, new THREE.SphereGeometry(1, 16, 11), xf(s * .02, -.05, 0, 0, 0, 0, .172, .15, .168), a, C); for (let i = 0; i < 6; i++) { const q = i * 1.047; A(u, limb([Math.sin(q) * .06 + s * .02, .09, Math.cos(q) * .06], [Math.sin(q) * .176 + s * .02, -.05, Math.cos(q) * .172], .011, .012, 5), null, wh, C); A(u, limb([Math.sin(q) * .176 + s * .02, -.05, Math.cos(q) * .172], [Math.sin(q) * .12 + s * .01, -.18, Math.cos(q) * .12], .012, .01, 5), null, wh, C); } A(u, W.ring(.13, .014, 16), xf(0, -.2, 0), go, C);
      A(f, W.arc(.13, .138, -.2, -.01, 0, 6.2832, .016, 14, 1), null, b, C); for (let i = 0; i < 8; i++) { const q = i * .7854; A(f, W.plate([[-.036, 0], [.036, 0], [0, .075]], .007, .002), xf(Math.sin(q) * .14, -.18, Math.cos(q) * .14, .24, q), wh, C); } A(t, W.arc(.132, .128, -.34, -.03, 0, 6.2832, .016, 14, 1), null, a, C); for (let i = 0; i < 3; i++) A(t, W.plate([[-.028, 0], [0, .05], [.028, 0], [0, -.05]], .006, .002), xf(s * .1, -.09 - i * .1, .086, 0, s * .85), wh, C);
      for (let i = 0; i < 5; i++) A(h, W.arc(.112 - i * .005, .114 - i * .005, -.075 - i * .058, -.02 - i * .058, 0, 6.2832, .016, 14, 1), null, i % 2 ? wh : b, C); A(ft, rbox(.13, .06, .27, .02), xf(0, -.04, .05), a, C); let p = [0, -.04, .16], r = .05; for (const [q, z] of [[[0, -.03, .24], .036], [[0, .02, .29], .024], [[0, .075, .28], .013]]) { A(ft, limb(p, q, r, z, 9), null, a, C); p = q; r = z; } A(ft, new THREE.SphereGeometry(.024, 10, 8), xf(...p), go, M); }
    A(B.hips, W.arc(.21, .204, .03, .1, 0, 6.2832, .02, 18, .82), null, k.ramp[0], C); A(B.hips, W.ring(.212, .01, 22), xf(0, .065, 0, 0, 0, 0, 1, 1, .82), go, M); L(B.hips, W.plate([[-.022, 0], [0, .034], [.022, 0], [0, -.034]], .01, .003), xf(0, .065, .18), k.glow);
  },
});

// ---- 布の絵。[外, 内]。512の正方形で、下が裾 ----
const limHex = c => '#' + new THREE.Color(c).getHexString();
const LIMTEX = {
  taika(g, inn, k) {
    const q = g.createLinearGradient(0, 0, 0, 512), V = inn ? [[0, '#3c0c14'], [.5, '#b42a20'], [1, '#ffb040']] : [[0, '#0c0a24'], [.55, '#1c1650'], [.85, '#43246c'], [1, '#8a2c54']]; V.forEach(([o, c]) => q.addColorStop(o, c)); g.fillStyle = q; g.fillRect(0, 0, 512, 512); if (inn) return; const r = seeded(77); g.lineCap = 'round';
    // 背に咲く花火
    for (const [x, y, R, n, C] of [[256, 235, 176, 34, ['#fff2c0', '#ffc23c', '#ff5a32']], [96, 372, 84, 22, ['#e0fcff', '#5ad8ff', '#4a78ff']], [410, 356, 92, 24, ['#ffe0f0', '#ff6aa8', '#b83ae0']], [252, 446, 50, 16, ['#f4ffd8', '#9af070', '#38b060']]]) for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * 6.283, d0 = R * (.14 + j * .3), d1 = R * (.36 + j * .32), s = r() * .06; g.strokeStyle = C[j]; g.lineWidth = R * .03 * (1 - j * .15); g.beginPath(); g.moveTo(x + Math.sin(a) * d0, y - Math.cos(a) * d0); g.quadraticCurveTo(x + Math.sin(a + s) * (d0 + d1) / 2, y - Math.cos(a + s) * (d0 + d1) / 2, x + Math.sin(a) * d1, y - Math.cos(a) * d1 + R * .03 * j); g.stroke(); if (j === 2) { g.fillStyle = C[0]; g.beginPath(); g.arc(x + Math.sin(a) * (d1 + R * .06), y - Math.cos(a) * (d1 + R * .06) + R * .06, R * .02, 0, 7); g.fill(); } }
    g.fillStyle = '#ffd878'; for (let i = 0; i < 70; i++) g.fillRect(r() * 512, r() * 512, 2, 2); g.fillStyle = '#0a0818'; for (let x = 0; x < 512;) { const w = 16 + r() * 26, h = 22 + r() * 40; g.fillRect(x, 500 - h, w, h + 12); x += w + 2; } g.fillStyle = '#ffc23c'; for (let i = 0; i < 40; i++) g.fillRect(r() * 512, 470 + r() * 24, 3, 4); g.fillRect(0, 498, 512, 14); g.fillRect(0, 0, 9, 512); g.fillRect(503, 0, 9, 512);
  },
  kitsune(g, inn, k) {
    const c = k.ramp; g.fillStyle = inn ? '#f8ecd8' : limHex(c[1]); g.fillRect(0, 0, 512, 512); if (inn) return; for (let y = 0; y < 14; y++) for (let x = 0; x < 10; x++) { const X = x * 58 + (y % 2 ? 29 : 0), Y = 512 - y * 26; for (const [r, h] of [[29, '#e8584a'], [23, limHex(c[1])], [16, '#e8584a'], [10, limHex(c[1])]]) { g.fillStyle = h; g.beginPath(); g.arc(X, Y, r, Math.PI, 0); g.fill(); } } // 波の模様
    const q = g.createLinearGradient(0, 0, 0, 400); q.addColorStop(0, 'rgba(110,16,32,1)'); q.addColorStop(1, 'rgba(110,16,32,0)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); g.fillStyle = '#f8ecd8'; g.fillRect(0, 474, 512, 38); g.fillRect(0, 0, 14, 512); g.fillRect(498, 0, 14, 512); g.fillStyle = '#1c0a14'; for (let i = 0; i < 22; i++) { g.beginPath(); g.moveTo(i * 24, 512); g.lineTo(i * 24 + 12, 484); g.lineTo(i * 24 + 24, 512); g.fill(); }
    g.fillStyle = '#f8ecd8'; g.beginPath(); g.arc(256, 210, 62, 0, 7); g.fill(); g.fillStyle = '#c83a38'; g.beginPath(); g.moveTo(208, 172); g.lineTo(232, 196); g.lineTo(280, 196); g.lineTo(304, 172); g.lineTo(296, 224); g.lineTo(256, 258); g.lineTo(216, 224); g.fill(); g.fillStyle = '#f8ecd8'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256 + s * 10, 224); g.lineTo(256 + s * 32, 210); g.lineTo(256 + s * 28, 222); g.fill(); }
  },
  toudai(g, inn, k) {
    const c = k.ramp, q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, inn ? '#1c3c60' : limHex(c[2])); q.addColorStop(1, inn ? '#2c5c88' : '#e0a412'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); if (inn) return; g.fillStyle = '#c4860a'; for (const x of [88, 210, 302, 424]) g.fillRect(x, 0, 5, 512); g.fillStyle = '#e8f0f4'; g.fillRect(0, 330, 512, 44); g.fillStyle = '#1c3c60'; g.fillRect(0, 322, 512, 8); g.fillRect(0, 374, 512, 8); g.fillRect(0, 486, 512, 26);
  },
  kijutsu(g, inn, k) {
    const q = g.createLinearGradient(0, 0, 0, 512), r = seeded(9); (inn ? [[0, '#3a2478'], [.6, '#8a58d0'], [1, '#f0d8ff']] : [[0, '#0e0a22'], [.6, '#22154a'], [1, '#4a2e88']]).forEach(([o, c]) => q.addColorStop(o, c)); g.fillStyle = q; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { const s = 1 + r() * 2.5; g.fillRect(r() * 512, r() * 512, s, s); } if (inn) return;
    g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(250, 220, 92, 0, 7); g.fill(); g.fillStyle = '#1c1240'; g.beginPath(); g.arc(288, 204, 80, 0, 7); g.fill(); const D = (x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - s * 1.4); g.lineTo(x + s, y); g.lineTo(x, y + s * 1.4); g.lineTo(x - s, y); g.fill(); }; D(306, 200, 15, '#fff4d0'); D(340, 246, 9, '#fff4d0'); D(330, 156, 8, '#fff4d0'); for (let i = 0; i < 12; i++) D(i * 46 + 6, 452, 20, i % 2 ? '#c88cff' : '#f6f0ff'); g.fillStyle = '#f6f0ff'; g.fillRect(0, 498, 512, 14); g.fillRect(0, 0, 9, 512); g.fillRect(503, 0, 9, 512);
  },
  douke(g, inn, k) {
    const c = [limHex(k.ramp[2]), limHex(k.acc), '#fff0dc', limHex(k.ramp[1])]; g.fillStyle = inn ? c[3] : c[2]; g.fillRect(0, 0, 512, 512); if (inn) return; for (let y = -1; y < 7; y++) for (let x = 0; x < 9; x++) { const X = x * 64, Y = y * 92 + (x % 2 ? 46 : 0); g.fillStyle = c[(x + y + 9) % 3]; g.beginPath(); g.moveTo(X, Y - 46); g.lineTo(X + 64, Y); g.lineTo(X, Y + 46); g.lineTo(X - 64, Y); g.fill(); } g.strokeStyle = '#f4c048'; g.lineWidth = 3; for (let i = -9; i < 18; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + s * 712, 512); g.stroke(); } g.fillStyle = '#f4c048'; g.fillRect(0, 494, 512, 18);
  },
};
Object.assign(HEMS, { fire: [[0, .84], [.08, 1], [.2, .94], [.32, 1.08], [.5, 1.14], [.68, 1.08], [.8, .94], [.92, 1], [1, .84]], happi: [[0, .5], [.2, .52], [.5, .54], [.8, .52], [1, .5]], rain: [[0, .98], [.25, 1], [.48, 1.02], [.5, .66], [.52, 1.02], [.75, 1], [1, .98]], tail: [[0, .34], [.12, .46], [.28, .84], [.4, 1.12], [.49, 1.2], [.5, .5], [.51, 1.2], [.6, 1.12], [.72, .84], [.88, .46], [1, .34]], half: [[0, .5], [.2, .74], [.5, .9], [.8, .74], [1, .5]], zig: Array.from({ length: 15 }, (_, i) => [i / 14, i % 2 ? .62 : .42]) });

// ---- 動く飾り ----
const limStar = (n, r0, r1, w0, w1, C, tip = 0) => { const b = new Builder(); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, s = Math.sin(a), c = Math.cos(a); b.add('l', limb([s * r0, c * r0, 0], [s * r1, c * r1, 0], w0, w1, 5), null, C[i % C.length]); if (tip) b.add('l', new THREE.OctahedronGeometry(tip), xf(s * (r1 + tip * 1.6), c * (r1 + tip * 1.6), 0), 0xfff4d0); } return b.group({ l: Wear.glow() }); };
Object.assign(Dress.prototype, {
  rig(o, bone, at) { o.traverse(q => { q.frustumCulled = false; }); at(bone).add(o); this.on.push(o); return o; },
  _taika(k, at) {
    this.cape(HEMS.fire, { len: 1.16, wide: .42, r0: .262, y0: .44, a0: 1.3 }); const g = this.rig(new THREE.Group(), BONE.chest, at); g.position.set(0, .5, -.33); g.rotation.x = -.06; const N = Lite.on ? .6 : 1, R = [limStar(Math.round(20 * N), .1, .2, .003, .008, [0xfff0b0, 0xffd050]), limStar(Math.round(26 * N), .235, .35, .004, .0095, [0xffb030, 0xff5a28]), limStar(Math.round(30 * N), .385, .475, .003, .008, [0xff3c4a, 0xffc040, 0xff3c4a, 0x5ae0ff], .011)]; g.add(...R);
    const ball = this.rig(new THREE.Mesh(new THREE.OctahedronGeometry(.034, 1), Wear.glow({ vertexColors: false, color: 0xfff2b8 })), BONE.chest, at), sp = [0xffd060, 0xff5a34, 0x68e4ff].map(c => this.many(new THREE.OctahedronGeometry(.017), Lite.on ? 10 : 20, c, at(BONE.chest)));
    this.move = (t, S, I) => {
      const o = I.open || 0, q = clamp(1 - S.sp * .5 - S.low * .3, .45, 1); R.forEach((r, i) => { const e = clamp(o * 1.5 - i * .22, 0, 1), f = Math.sin(e * Math.PI) * .2; r.rotation.z = t * (.16 - i * .1) + e * (i % 2 ? -1 : 1) * .8; r.scale.setScalar(q * (1 + f + .025 * Math.sin(t * 2.2 - i)) * (1 + o * .16)); }); const h = I.h, u = I.fire || 0; ball.visible = u > .01 && u < .99 && !!h; if (ball.visible) { const e = u < .4 ? 0 : (u - .4) / .6; ball.position.set(lerp(h.x, .05, e), h.y + .12 + e * .62, h.z * (1 - e * .6)); ball.scale.setScalar((u < .4 ? u / .4 : 1 - e * .3) * (1 + .25 * Math.sin(t * 30))); ball.rotation.y = t * 9; }
      const v = I.spark || 0; sp.forEach((m, j) => { m.visible = v > 0 && v < 1; if (m.visible) for (let i = 0; i < m.count; i++) { const a = i / m.count * 6.2832 + j * .5, d = (1 - (1 - v) ** 3) * (.36 + j * .17), z = Math.sin(i * 2.4 + j) * .4; this.set(m, i, .05 + Math.sin(a) * d, 1.12 + Math.cos(a) * d - v * v * .28, .1 + z * d, (1 - v * v) * 1.35, t * 5, i); } });
    };
  },
  _kitsune(k, at, c) {
    this.skirt(HEMS.happi, { len: .92, r0: .212, r1: .36, a0: .5, y0: .06 });
    // 大きな尾。根元から先へ、遅れて揺れる
    const T = [], mt = this.m ||= Wear.mat(), n = 7; let p = this.rig(new THREE.Group(), BONE.hips, at); p.position.set(0, -.03, -.15); p.scale.setScalar(1.42); const rad = [.05, .078, .102, .116, .11, .084, .046]; for (let i = 0; i < n; i++) { const b = new Builder(), C = i > 4 ? 0x2a1420 : i > 3 ? c[2] : 0xfaf0e0; b.add('m', Wear.flat(new THREE.SphereGeometry(rad[i], 9, 7).scale(1, 1, 1.12)), xf(0, 0, -.055), C, 0, KD.hair); for (let j = 0; j < 5; j++) { const a = j * 1.2566 + i; b.add('m', new THREE.ConeGeometry(rad[i] * .42, rad[i] * 1.6, 4), xf(Math.sin(a) * rad[i] * .72, Math.cos(a) * rad[i] * .72, -.12, -1.5708 + Math.cos(a) * -.4, 0, Math.sin(a) * .4), C, 0, KD.hair); } const g = b.group({ m: mt }, 1); g.traverse(o => { o.frustumCulled = false; o.castShadow = !!o.isMesh; }); const s = new THREE.Group(); s.add(g); if (i) s.position.z = -.105; p.add(s); T.push(s); p = s; }
    // 腰の提灯
    const q = new Builder(), l = this.rig(new THREE.Group(), BONE.hips, at), F = [[0, .045], [.03, .078], [.07, .094], [.11, .094], [.15, .078], [.18, .045]]; for (let i = 0; i < 5; i++) q.add('l', new THREE.CylinderGeometry(F[i][1], F[i + 1][1], F[i + 1][0] - F[i][0], Lite.seg(16)), xf(0, -.09 - (F[i][0] + F[i + 1][0]) / 2, 0), [0xff8a3a, 0xffb050, 0xffd080, 0xffb050, 0xff8a3a][i]); for (let i = 1; i < 5; i++) q.add('m', Wear.ring(F[i][1] + .001, .003, 18), xf(0, -.09 - F[i][0], 0), 0xa02420); for (const y of [-.084, -.276]) q.add('m', Cyl(.048, .048, .018, 14), xf(0, y, 0), 0x1a1018, 0, KD.gloss); q.add('m', limb([0, 0, 0], [0, -.08, 0], .004, .0041, 5), null, 0xd83a34); q.add('m', limb([0, -.285, 0], [0, -.37, 0], .006, .013, 6), null, 0xd83a34); for (const [x, y] of [[-.018, -.16], [.018, -.16]]) q.add('m', Wear.plate([[-.014, 0], [.012, .02], [.006, -.012]], .003, .001), xf(x, y, .092, 0, 0, x > 0 ? 0 : 1.4), 0x3a1018); l.add(q.group({ m: mt, l: Hero.neon() }, 1));
    const fi = [0, 1, 2, 3, 4].map(i => { const g = new THREE.Group(); [[.052, 0x3a78ff], [.036, 0x70d8ff], [.019, 0xf0fcff]].forEach(([r, h], j) => { const m = new THREE.Mesh(Wear.flat(new THREE.SphereGeometry(r, 7, 5)).scale(1, 1.6, 1), Wear.glow({ vertexColors: false, color: h, transparent: j < 2, opacity: [.5, .8, 1][j], depthWrite: j > 1 })); g.add(m); }); return this.rig(g, BONE.chest, at); });
    this.move = (t, S, I) => {
      T.forEach((s, i) => { const f = 1 + S.sp * 2.2; s.rotation.x = (i ? .27 - i * .012 : -.42) * (1 - S.sp * .55) + Math.sin(t * 1.4 * f - i * .55) * .05 + S.up * .12; s.rotation.y = Math.sin(t * 1.05 * f - i * .6) * (.075 + (I.gu || 0) * .1) + S.lag * -.35 + (i ? .045 : .2); }); const e = I.map || 0, h = I.h; l.position.set(.215, .03, .09); l.rotation.set(-S.sp * .4 + Math.sin(t * 2) * .05, 0, .09 + S.lag * .5 + Math.sin(t * 1.6) * .06); if (e > 0 && h) l.position.lerp(Dress.P.set(h.x, h.y + .08, h.z + .05), e); // 腰から手もとへ
      const o = I.orb || 0; fi.forEach((g, i) => { const v = Math.min(1, Math.sin(clamp(o * 1.3 - i * .06, 0, 1) * Math.PI) * 2.4); g.visible = v > .02; if (!g.visible) return; const a = 2.6 - o * 7.5 + i * .5, r = .62; g.position.set(Math.sin(a) * r, .2 + Math.sin(a * 2 + i) * .1 + i * .04, Math.cos(a) * r); g.children.forEach((m, j) => { const f = 1 + .2 * Math.sin(t * (12 + j * 4) + i); m.scale.set(v / f, v * f, v / f); }); });
    };
  },
  _shinkai(k, at, c) {
    if (!this.md) this.strip(BONE.chest, [.13, .06, -.27], .028, .7, k.acc, c[0], { ph: 0, sway: 1.3 }); if (!this.md) this.strip(BONE.chest, [-.13, .06, -.27], .028, .85, c[2], c[0], { ph: 1.6, sway: 1.3 });
    const J = [[.44, .72, -.2, 1.05, 0x64ffe0], [-.46, .52, -.24, .85, 0xff9ad0], [-.3, .98, -.34, .65, 0x8ac8ff]].map(([x, y, z, s, h], i) => { const b = new Builder(), A = new THREE.Color(h), D = A.clone().multiplyScalar(.55).getHex(); b.add('l', Wear.flat(new THREE.SphereGeometry(.09, Lite.seg(14), 6, 0, 6.2832, 0, 1.55).scale(1, .92, 1)), null, h); b.add('l', new THREE.SphereGeometry(.045, 10, 7), xf(0, .03, 0), 0xf4fffc); b.add('l', Wear.ring(.09, .008, 18), null, 0xffffff); for (let j = 0; j < 8; j++) { const a = j * .7854; b.add('l', limb([Math.sin(a) * .035, .078, Math.cos(a) * .035], [Math.sin(a) * .091, .006, Math.cos(a) * .091], .0035, .004, 4), null, D); } const g = new THREE.Group(), q = b.group({ l: Wear.glow() }); g.add(q); g.bell = q; const nt = Lite.on ? 2 : 4; g.ten = Array.from({ length: nt }, (_, j) => { const a = j * 6.2832 / nt, w = Hero.cloth(1, Lite.on ? 6 : 9, (u, v, t, o) => { const f = Math.sin(t * 2.6 - v * 5 + j + i) * .035 * v; o.set(Math.sin(a) * .058 + (u - .5) * .018 * (1 - v * .7) + f, -v * (.2 + (j % 2) * .07), Math.cos(a) * .058 + f * .6); }, h, h); g.add(w); return w; }); g.home = new V3(x, y, z); g.s = s; g.traverse(o => { if (o.isMesh) o.castShadow = false; }); return this.rig(g, BONE.chest, at); });
    const B = this.many(new THREE.SphereGeometry(.02, 8, 6), 16, 0xc8fff4, at(BONE.chest));
    this.move = (t, S, I) => {
      const o = I.orb || 0, e = o * o * (3 - 2 * o); J.forEach((g, i) => { const H = g.home, a0 = Math.atan2(H.x, H.z), a = a0 + e * 6.2832, r = lerp(Math.hypot(H.x, H.z), .6, Math.sin(o * Math.PI)), p = Math.sin(t * 2.1 + i * 2); g.position.set(Math.sin(a) * r - S.lag * .3, H.y + Math.sin(t * .9 + i * 2) * .045 - Math.sin(o * Math.PI) * .22 * (H.y - .3), Math.cos(a) * r - S.sp * .22); g.rotation.set(S.sp * .5 + .1 * Math.sin(t * .7 + i), t * .2, .12 * Math.sin(t * .8 + i)); g.scale.setScalar(g.s * (1 - S.sp * .15)); g.bell.scale.set(1 + p * .07, 1 - p * .1, 1 + p * .07); for (const w of g.ten) w.wave(t); });
      const v = I.gu > 0 ? 1 : 0; B.visible = v > 0; if (v) for (let i = 0; i < 16; i++) { const q = (t * .42 + i * .137) % 1; this.set(B, i, .1 + Math.sin(i * 2.3 + t * 2) * (.05 + q * .12), .82 + q * .62, -.08 + Math.cos(i * 1.9 + t) * .09, Math.min(1, q * 6) * (1 - q * .5) * Math.min(1, I.gu * 2.4) * (.6 + (i % 3) * .35)); }
    };
  },
  _toudai(k, at, c) {
    this.skirt(HEMS.rain, { len: .7, r0: .235, r1: .41, a0: .16, y0: .06 }); const b = new Builder(); b.add('l', Cyl(.034, .034, .11, 12), null, 0xfff6c0); b.add('l', CylZ(.05, .038, .03, 14), xf(0, 0, .036), 0xffffff); b.add('m', rbox(.07, .1, .02, .006), xf(0, 0, -.036), 0x2a3a50, 0, KD.metal); const g = this.rig(b.group({ l: this.lm = Wear.glow(), m: this.m ||= Wear.mat() }, 1), BONE.chest, at); g.position.set(...(this.md ? [.226, .555, -.03] : [.29, .585, -.03]));
    const m = this.rig(new THREE.Mesh(new THREE.ConeGeometry(.2, 1.1, Lite.seg(18), 1, true).rotateX(-1.5708).translate(0, 0, .58), Wear.glow({ vertexColors: false, color: 0xffe890, transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })), BONE.chest, at); m.position.copy(g.position); m.renderOrder = 4;
    this.move = (t, S, I) => { const v = I.map || 0, a = lerp(.5 + Math.sin(t * .6) * .5, .5 + (I.fly || 0) * .7, Math.min(1, v * 1.4)); g.rotation.y = a; m.rotation.set(.04, a, 0); m.visible = v > .02; m.material.opacity = .24 * v; const q = .8 + .15 * Math.sin(t * 2.4) + v * .4; this.lm.color.setRGB(q, q, q); };
  },
  _kijutsu(k, at, c) {
    this.cape(HEMS.half, { len: 1.02, wide: .4, r0: .258, y0: .45, a0: 1.15 }); this.skirt(HEMS.tail, { len: .84, r0: .2, r1: .31, a0: .75, y0: .09, tex: false, out: c[1], inn: c[2] });
    const S0 = [0xd8306a, 0x2a1a50, 0x8a4ae0, 0xd8306a, 0x2a1a50, 0x8a4ae0, 0xe8a020], C = S0.map((h, i) => { const b = new Builder(), B = new THREE.Shape([[-.042, -.062], [.042, -.062], [.042, .062], [-.042, .062]].map(p => new THREE.Vector2(...p))); b.add('l', new THREE.ExtrudeGeometry(B, { depth: .003, bevelEnabled: false }), null, 0xfffaf0); const d = i % 2 ? [[0, .03], [.022, 0], [0, -.03], [-.022, 0]] : [[0, .032], [.012, .008], [.03, 0], [.012, -.008], [0, -.032], [-.012, -.008], [-.03, 0], [-.012, .008]]; b.add('l', new THREE.ExtrudeGeometry(new THREE.Shape(d.map(p => new THREE.Vector2(...p))), { depth: .002, bevelEnabled: false }), xf(0, 0, .003), h); b.add('l', Box(.072, .112, .001), xf(0, 0, -.001), 0x5a3ca8); b.add('l', new THREE.OctahedronGeometry(.02).scale(1, 1.5, .1), xf(0, 0, -.002), 0xe8d0ff); return this.rig(b.group({ l: this.cm ||= Wear.glow() }), BONE.chest, at); });
    this.move = (t, S, I) => { // ふだんは背中のまわりに浮かび、手の中へ集まってから宙を回る
      const f = I.map || 0, o = I.orb || 0, e = o * o * (3 - 2 * o), h = I.h; C.forEach((g, i) => { const u = i - 3, a = 3.1416 + u * .34 + e * 6.2832, r = .52 + Math.sin(o * Math.PI) * .1; g.position.set(Math.sin(a) * r - S.lag * .3, .5 + Math.cos(u * .6) * .16 + Math.sin(t * 1.3 + i) * .02 + Math.sin(o * Math.PI) * Math.sin(a * 2) * .12, Math.cos(a) * r * .9 - S.sp * .16); g.rotation.set(S.sp * -.3, a + Math.sin(o * Math.PI) * t * 0, u * -.12 + Math.sin(t + i) * .05); if (f > 0 && h) { g.position.lerp(Dress.P.set(h.x + Math.sin(u * .24) * .15, h.y + .06 + Math.cos(u * .24) * .15, h.z + .05 + i * .004), f); g.rotation.y = lerp(g.rotation.y - 6.2832 * Math.round(g.rotation.y / 6.2832), 0, f); g.rotation.z = lerp(g.rotation.z, u * -.24, f); } });
    };
  },
  _douke(k, at, c) {
    this.skirt(HEMS.zig, { len: .8, r0: .212, r1: .42, a0: .12, y0: .07, nu: 42 }); const B = [k.glow, 0xffc83c, 0xff5a9c].map(h => { const b = new Builder(); b.add('l', new THREE.SphereGeometry(.045, 14, 10), null, h); b.add('l', Wear.ring(.045, .007, 18), xf(0, 0, 0, .5), 0xfff8ec); return this.rig(b.group({ l: this.bm ||= Wear.glow() }), BONE.chest, at); });
    this.move = (t, S, I) => { const v = I.map || 0; B.forEach((g, i) => { const a = t * .8 + i * 2.094, u = ((I.t || 0) * .72 + i / 3) % 1, lr = u < .5 ? 1 : -1, q = (u % .5) * 2, x = lerp(-.2, .2, q) * -lr; g.position.set(Math.sin(a) * .42, .84 + Math.sin(t * 1.7 + i * 2) * .04, Math.cos(a) * .36 - .1 - S.sp * .16); if (v > 0) g.position.lerp(Dress.P.set(x, .3 + Math.sin(q * Math.PI) * (lr > 0 ? .52 : .4), .42), v); g.rotation.set(t * 2, t * 3, 0); }); };
  },
});

// ---- 待機モーション。決まりは idle.js と同じ ----
Object.assign(IDLES, {
  // 大輪：手のひらに火の玉を灯して打ち上げ、背中の花火を開く
  kl_taika: { T: 10, f(t, I, E) {
    const a = E(t, .3, 1.2, 7.2, 8.6), up = E(t, 2.6, 3.4, 7, 8.4); I.lw = a; Idle.path(I.lh, t, [[.6, .2, .22, .34], [2.4, .17, .3, .36], [2.8, .18, .2, .34], [3.5, .3, .86, .2], [6.8, .32, .84, .18], [8.2, .3, .2, .2]]); I.fire = clamp((t - 1.3) / 2.9, 0, 1) % 1; I.spark = clamp((t - 4.2) / 2, 0, 1) % 1; I.open = E(t, 4.1, 5, 6.4, 8.8);
    I.hx = .24 * E(t, .6, 1.4, 2.5, 3.1) - .36 * E(t, 3, 3.8, 6.6, 8); I.hy = .2 * a; I.cx = -.1 * up; I.cy = .12 * a; I.rw = up; I.rh.set(-.44, .08, .04); I.py = .012 * up; I.gu = E(t, 4.1, 4.5, 5.6, 8) * .8; I.px = -.4 * a;
  } },
  // 宵宮の狐：提灯を手に取って掲げ、狐火がまわりを歩く
  kl_kitsune: { T: 10, f(t, I, E) {
    const a = E(t, .3, 1.1, 8.2, 9.3), up = E(t, 1.6, 2.6, 7.2, 8.2); I.lw = a; Idle.path(I.lh, t, [[.7, .28, .0, .18], [1.5, .27, .02, .22], [2.8, .3, .6, .38], [7, .28, .62, .38], [8.3, .27, .02, .2], [9.2, .25, .0, .14]]); I.map = E(t, 1.1, 1.7, 8, 8.7); I.orb = clamp((t - 2.6) / 5, 0, 1) % 1; const q = Math.sin(clamp((t - 2.6) / 5, 0, 1) * 6.2832);
    I.hy = .3 * E(t, 1, 1.8, 2.6, 3.4) + q * -.4; I.hz = .16 * E(t, 3, 3.8, 4.6, 5.4) - .14 * E(t, 5.4, 6, 6.8, 7.6); I.hx = .16 * E(t, .5, 1, 1.8, 2.6) - .06 * up; I.cy = .1 * up; I.cx = -.03 * up; I.px = .5 * a; I.gu = .3 * up; I.py = -.008 * a;
  } },
  // 深海の潜り手：兜の弁に手をかけて泡を逃がす。くらげが体を一周する
  kl_shinkai: { T: 11, f(t, I, E) {
    const a = E(t, .4, 1.4, 4, 5), b = E(t, 5.2, 6.4, 8.8, 10.2), tw = Math.sin((t - 1.6) * 7) * E(t, 1.5, 1.7, 2.7, 2.9); I.lw = a + b; if (t < 5.1) I.lh.set(.13 + tw * .02, .9, .1 + tw * .025); else I.lh.set(.4, .28 + Math.sin(t * 1.4) * .04, .3); I.rw = b; I.rh.set(-.42, .2 - Math.sin(t * 1.4) * .04, .24); I.le = a * .5; I.gu = E(t, 2.4, 3, 5.2, 6.6) * .42;
    I.orb = clamp((t - 4.4) / 5.6, 0, 1) % 1; I.hz = -.1 * a + tw * .02; I.hx = .1 * a - .16 * b; const q = Math.sin(clamp((t - 4.4) / 5.6, 0, 1) * 6.2832); I.hy = -.35 * q * b; I.cy = -.12 * q * b; I.cx = .03 * a - .05 * b; I.py = (.01 + Math.sin(t * 1.4) * .008) * b; I.px = q * -.5 * b;
  } },
  // 岬の灯台守：肩の灯りのつまみを回し、沖を右から左へ照らす
  kl_toudai: { T: 10, f(t, I, E) {
    const a = E(t, .3, 1.1, 2.6, 3.5), b = E(t, 3.4, 4.2, 8.2, 9.3), L = kf(t, [[2.8, 0], [4, -.85], [4.7, -.85], [7.2, .85], [7.9, .85], [9.2, 0]]); I.lw = a; I.lh.set(.26 + Math.sin(t * 9) * .012 * a, .66, .16); I.rw = b * .8; I.rh.set(-.3, -.02, .2); I.map = E(t, 1.8, 2.6, 8.4, 9.4); I.fly = L;
    I.hy = .5 * E(t, .4, 1.1, 2.2, 3) + L * .6; I.hz = -.12 * a; I.hx = .06 * a - .05 * b; I.cy = L * .3; I.px = L * .8; I.cx = .02 * b;
  } },
  // 月下の奇術師：手の中へ札を集めて扇に開き、宙へ放って一周させる。最後に胸へ手を当てて一礼
  kl_kijutsu: { T: 10.5, f(t, I, E) {
    const a = E(t, .3, 1.2, 6.9, 7.6), bow = E(t, 7.7, 8.5, 9.1, 10); I.lw = Math.max(a, bow); if (t < 7.6) Idle.path(I.lh, t, [[.6, .22, .2, .34], [2.8, .16, .38, .4], [3.3, .1, .32, .36], [3.8, .46, .5, .34], [6.6, .44, .46, .3], [7.5, .3, .3, .3]]); else I.lh.set(-.02, .3, .26); I.map = E(t, 1, 2.1, 3.3, 3.8); I.orb = clamp((t - 3.4) / 3.8, 0, 1) % 1;
    I.hx = .18 * E(t, .8, 1.6, 2.8, 3.4) - .1 * E(t, 3.6, 4.2, 6, 7) + .34 * bow; I.hy = .14 * E(t, .8, 1.6, 2.8, 3.4) + .34 * E(t, 3.5, 4, 5.8, 7); I.cx = .3 * bow; I.cy = .16 * E(t, 3.4, 3.9, 6, 7); I.rw = bow; I.rh.set(-.42, .12, -.06); I.gu = E(t, 3.4, 3.8, 4.4, 6.4) * .7 + bow * .2; I.gx = E(t, 3.4, 3.8, 4.4, 6.4) * .25; I.py = -.014 * bow; I.px = .4 * a;
  } },
  // 綱渡りの道化：三つの玉を投げては受け、体を左右に傾けて釣り合いを取る
  kl_douke: { T: 9, f(t, I, E) {
    const v = E(t, .6, 1.5, 7.2, 8.2), p = t * 4.52; I.map = v; I.lw = v; I.rw = v; I.lh.set(.2, .24 + Math.max(0, Math.sin(p)) * .07, .38); I.rh.set(-.2, .24 + Math.max(0, -Math.sin(p)) * .07, .38);
    I.hx = -.14 * v + Math.sin(p * 2) * .025 * v; I.hy = Math.sin(p) * .14 * v; I.hz = Math.sin(t * 1.4) * .16 * v; I.cr = Math.sin(t * 1.4) * .07 * v; I.px = Math.sin(t * 1.4) * -1 * v; I.py = Math.abs(Math.sin(p)) * .008 * v;
  } },
});

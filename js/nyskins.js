// 正月限定スキン「迎春」の3着：獅子神楽、金雲の未、必勝だるま。形、布、動く飾り、待機モーションと、正月のあいだだけ出るガチャの札
// 期間限定スキン（skinlim.js）と同じ値段と確率。ny の付いた衣装は、この札からだけ出る
const NYSKINS = [
  { id: 'kn_shishi', star: 6, name: '獅子神楽', pose: '獅子頭を振って歯を鳴らし、背中の扇を一斉に開く。', note: '噛まれた人は、一年のあいだ災いを避けられるという。並ぶ人がいるので、本人はなかなか帰れない。', ramp: [0x1c0608, 0xa8141a, 0xe02c22, 0xfff6e4], glow: 0xffd24a, acc: 0x127a4c, add: 'shishi', helm: 'shishi', nof: 1 },
  { id: 'kn_hitsuji', star: 5, name: '金雲の未', pose: '小さな羊を数えて跳ばせ、途中でうとうとする。', note: '羊を九十九まで数えた人はいない。百匹目は、いつも本人が先に寝ている。', ramp: [0x4a3a48, 0xe6d8c4, 0xf8efe0, 0xffffff], glow: 0xffb83c, acc: 0xe0a62c, mark: 0xc8881c, plate: 0xfff8ec, add: 'hitsuji', helm: 'hitsuji' },
  { id: 'kn_daruma', star: 4, name: '必勝だるま', pose: '右へ左へ大きく倒れ、何度でも起き上がる。', note: '七回転んで八回起きた。最初の一回をいつ起きたのかは、だれも数えていない。', ramp: [0x2a0608, 0xb01418, 0xde2a1e, 0xfff0d8], glow: 0xffd04a, acc: 0xecb43a, add: 'daruma', helm: 'daruma', nof: 1 },
];
for (const k of NYSKINS) { Object.assign(k, { slot: 'skin', lim: 1, ny: 1, bare: 1 }); SKINS.push(k); ITEM[k.id] = k; }

// ---- 頭 ----
Object.assign(Wear.helms, {
  // 獅子頭：赤い漆に金の眉と歯、白いたてがみ
  shishi(H, g, k) {
    const W = Wear, G = KD.gloss, M = KD.metal, red = k.ramp[2], dk = k.ramp[1], go = 0xf2ba3e, wh = k.ramp[3], bk = 0x140a0c, S = (r, x, y, z, c, d = G, sx = 1, sy = 1, sz = 1) => H(new THREE.SphereGeometry(r, Lite.seg(14), Lite.seg(10)).scale(sx, sy, sz), xf(x, y, z), c, d);
    H(W.dome(.13, .16, .146, .5, 2.45, 16, 11), xf(0, .004, -.012), dk, G); S(.13, 0, .078, .03, red, G, 1.06, .72, .98); H(rbox(.19, .072, .15, .026), xf(0, -.006, .146, .06), red, G); H(rbox(.15, .05, .06, .022), xf(0, .034, .17), red, G); H(rbox(.17, .062, .13, .008), xf(0, -.07, .13), bk); H(rbox(.178, .036, .15, .014), xf(0, -.118, .136, .1), red, G); S(.05, 0, -.085, .15, 0xc8303c, KD.leather, .9, .26, 1.2);
    S(.04, 0, .026, .222, go, M, 1.15, .74, .7); for (const s of [-1, 1]) S(.0125, s * .021, .018, .247, bk);
    // 歯は上下に金の列
    for (let i = -3; i <= 3; i++) { const x = i * .0245, z = .216 - Math.abs(i) * .003; H(rbox(.021, .022, .014, .004), xf(x, -.047, z), go, M); H(rbox(.021, .018, .014, .004), xf(x, -.096, z - .006), go, M); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { H(rbox(.014, .022, .022, .004), xf(s * .087, -.047, .196 - i * .03), go, M); H(rbox(.014, .018, .022, .004), xf(s * .083, -.096, .19 - i * .03), go, M); }
    H(limb([-.096, -.03, .205], [.096, -.03, .205], .006, .0061, 6), null, bk, G);
    const b = new Builder(), L = (q, x, c) => b.add('l', q, x, c);
    for (const s of [-1, 1]) {
      S(.04, s * .064, .074, .13, go, M); L(new THREE.SphereGeometry(.033, 12, 9), xf(s * .067, .074, .142), 0xfff2b8); S(.0165, s * .07, .072, .169, bk); L(new THREE.SphereGeometry(.005, 6, 5), xf(s * .064, .08, .183), 0xffffff);
      for (const [x, y, z, r] of [[.03, .118, .148, .022], [.062, .13, .134, .025], [.096, .124, .108, .023], [.122, .104, .078, .018]]) { S(r, s * x, y, z, go, M); } // 渦の眉
      H(new THREE.TorusGeometry(.026, .0075, 7, Lite.seg(18)), xf(s * .108, .012, .132, 0, s * 1.0), go, M); S(.011, s * .113, .012, .136, go, M); H(new THREE.TorusGeometry(.017, .006, 7, Lite.seg(14)), xf(s * .106, -.034, .16, 0, s * 1.2), go, M);
      H(W.plate([[0, -.03], [.075, -.012], [.1, .034], [.05, .04], [0, .03]].map(([x, y]) => [s * x, y]), .022, .008), xf(s * .124, .088, .0, 0, s * -.5, s * .22), red, G); H(W.plate([[0, -.014], [.052, 0], [.07, .022], [0, .016]].map(([x, y]) => [s * x, y]), .008, .003), xf(s * .13, .09, .032, 0, s * -.5, s * .22), go, M);
      for (let i = 0; i < 3; i++) H(limb([s * (.02 + i * .026), -.13, .18 - i * .02], [s * (.024 + i * .034), -.215 + i * .012, .15 - i * .02], .013, .003, 6), null, wh, KD.hair); // ひげ
    }
    S(.024, 0, .142, .118, go, M); L(new THREE.OctahedronGeometry(.02, 1), xf(0, .15, .13), k.glow);
    // たてがみ：頭頂から後ろへ、白と金の房
    const n = Lite.on ? 14 : 26, r = seeded(12); for (let i = 0; i < n; i++) { const a = lerp(-1.75, 1.75, i / (n - 1)), row = i % 2, x = Math.sin(a) * .118, y = .036 + Math.cos(a) * .118, z = -.02 - row * .05, l = .13 + r() * .07, p = [x * 1.0, y, z], q = [x * 1.42 + Math.sin(a) * .02, y + Math.cos(a) * .035 - .02, z - l * .62], e = [x * 1.55, y - .1 - r() * .05, z - l * 1.05]; const c = i % 5 === 2 ? go : wh; H(limb(p, q, .026, .023, 6), null, c, KD.hair); H(limb(q, e, .023, .003, 6), null, c, KD.hair); }
    g.add(b.group({ l: Hero.neon() }));
  },
  // 金雲の未：巻いた金の角と、もこもこの頭巾
  hitsuji(H, g, k) {
    const W = Wear, c = k.ramp, wl = 0xfff9ee, go = 0xf0b83c, M = KD.metal, r = seeded(27); H(W.dome(.13, .162, .146, .8, 2.45, 16, 11), xf(0, .004, -.008), c[2], KD.cloth); H(W.arc(.112, .13, -.2, -.07, .62, 5.66, .02, 12, .98), xf(0, 0, -.008), c[1], KD.cloth);
    const n = Lite.on ? 18 : 38; for (let i = 0; i < n; i++) { const v = i / n, y = 1 - v * 1.45, a = i * 2.39996, q = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.sin(a) * q, z = Math.cos(a) * q; if (z > .42 && y < .52) continue; H(W.flat(new THREE.SphereGeometry(.04 + r() * .012, 8, 6)), xf(x * .134, y * .162 + .006, z * .146 - .01), i % 6 ? wl : 0xf4e6cc, KD.cloth); }
    for (const s of [-1, 1]) {
      const N = Lite.on ? 11 : 20, P = u => { const a = u * 7.4 - .5, d = lerp(.1, .03, u); return [s * (.142 + u * .1), .058 + Math.cos(a) * d - .02, -.03 + Math.sin(a) * -d]; }; for (let i = 0; i < N; i++) { const u = i / N, w = (i + 1) / N; H(limb(P(u), P(w), lerp(.04, .009, u), lerp(.04, .006, w), 9), null, i % 3 === 2 ? 0xc88a22 : go, M); }
      H(W.plate([[0, -.02], [.06, -.04], [.09, -.02], [.05, .016], [0, .016]].map(([x, y]) => [s * x, y]), .014, .006), xf(s * .13, -.05, .04, 0, s * -.35, s * -.3), wl, KD.cloth); H(W.plate([[0, -.01], [.045, -.024], [.066, -.014], [0, .008]].map(([x, y]) => [s * x, y]), .004, .002), xf(s * .134, -.05, .06, 0, s * -.35, s * -.3), 0xf4a8a0, KD.cloth);
      H(limb([s * .12, -.06, .05], [s * .09, -.17, .09], .008, .0081, 6), null, 0xd8301f, KD.cloth);
    }
    H(new THREE.SphereGeometry(.03, 14, 10), xf(0, -.196, .118), go, M); H(rbox(.044, .006, .044, .002), xf(0, -.2, .118), 0x8a5a18, M); H(rbox(.007, .02, .01, .002), xf(0, -.212, .146), 0x3a1c10);
    const b = new Builder(); b.add('l', new THREE.OctahedronGeometry(.017).scale(.8, 1.3, .5), xf(0, .118, .152, -.4), k.glow); for (const s of [-1, 1]) b.add('l', new THREE.OctahedronGeometry(.009).scale(.8, 1.3, .5), xf(s * .036, .112, .148, -.4), 0xff6a4a); g.add(b.group({ l: Hero.neon() }));
  },
  // 必勝だるま：鶴の眉と亀のひげ、片方だけ入った目
  daruma(H, g, k) {
    const W = Wear, G = KD.gloss, go = k.acc; H(W.flat(new THREE.SphereGeometry(1, Lite.seg(28), Lite.seg(20)).scale(.178, .182, .172)), xf(0, .008, -.012), k.ramp[2], G); H(W.ring(.12, .018, 26), xf(0, -.142, -.008), go, KD.metal);
    const T = Tex.canvas(256, c => {
      c.fillStyle = '#fbe6cc'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(240,120,90,.35)'; for (const x of [44, 212]) { c.beginPath(); c.ellipse(x, 166, 26, 17, 0, 0, 7); c.fill(); } c.lineCap = 'round'; c.strokeStyle = c.fillStyle = '#17100f';
      for (const s of [-1, 1]) { const X = v => 128 + s * v; for (const [w, y] of [[15, 0], [10, 13], [7, 24]]) { c.lineWidth = w; c.beginPath(); c.moveTo(X(20 + y * .3), 82 - y * .2); c.quadraticCurveTo(X(58), 36 + y * 1.2, X(100), 72 + y); c.stroke(); } for (const [w, y] of [[11, 0], [8, 15], [6, 28]]) { c.lineWidth = w; c.beginPath(); c.moveTo(X(14), 184 + y * .5); c.quadraticCurveTo(X(52), 178 + y, X(82), 214 + y * .3); c.stroke(); } }
      for (const [x, on] of [[74, 1], [182, 0]]) { c.fillStyle = '#fff'; c.strokeStyle = '#17100f'; c.lineWidth = 6; c.beginPath(); c.arc(x, 118, 30, 0, 7); c.fill(); c.stroke(); if (on) { c.fillStyle = '#17100f'; c.beginPath(); c.arc(x + 3, 119, 16, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 3, 112, 5, 0, 7); c.fill(); } }
      c.strokeStyle = '#17100f'; c.lineWidth = 6; c.beginPath(); c.moveTo(116, 150); c.quadraticCurveTo(128, 162, 140, 150); c.stroke(); c.strokeStyle = '#c8281e'; c.lineWidth = 9; c.beginPath(); c.moveTo(102, 190); c.quadraticCurveTo(128, 204, 154, 190); c.stroke();
    }), m = new THREE.Mesh(new THREE.SphereGeometry(1, Lite.seg(24), Lite.seg(16), Math.PI / 2 - .76, 1.52, .98, 1.12).scale(.183, .187, .178), new THREE.MeshBasicMaterial({ map: T })); m.material.userData.hero = 1; m.position.set(0, .004, -.012); m.frustumCulled = false; g.add(m);
    { const n = Lite.on ? 18 : 34, P = i => { const a = i / n * 6.2832, u = Math.sin(a) * .8, v = 1.54 + Math.cos(a) * -.6, q = Math.sin(v) * .186; return [Math.sin(u) * q, .004 + Math.cos(v) * .19, Math.cos(u) * Math.sin(v) * .181 - .012]; }; for (let i = 0; i < n; i++) H(limb(P(i), P(i + 1), .0105, .0106, 6), null, go, KD.metal); } // 顔のふち
    // 額の金の筋と、ねじり鉢巻
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.2832, d = a + .36, p = (q, y) => [Math.sin(q) * .152, .117 + y - Math.cos(q) * .006, Math.cos(q) * .148 - .012]; H(limb(p(a, -.011), p(d, .013), .0165, .0166, 7), null, i % 2 ? 0xfff8ec : 0xffffff, KD.cloth); } for (const s of [-1, 1]) { H(limb([s * .02, .11, -.165], [s * .1, .17, -.22], .015, .009, 6), null, 0xfff8ec, KD.cloth); H(limb([s * .02, .11, -.165], [s * .08, .02, -.225], .014, .008, 6), null, 0xfff8ec, KD.cloth); }
    const b = new Builder(); b.add('l', CylZ(.026, .026, .012, 18), xf(0, .118, .146, -.2), 0xff4a30); g.add(b.group({ l: Hero.neon() }));
  },
});

// ---- 体 ----
// 腰に締める注連縄。r: 太さ
const nyRope = (A, bone, y, R, r, c0, c1, n = 26, zk = .84) => { const P = (j, o) => { const a = j / n * 6.2832, f = 1 + .5 * (1 + Math.cos(a)) * .3; return [Math.sin(a) * R, y + o * f, Math.cos(a) * R * zk]; }; for (let i = 0; i < n; i++) { const f = 1 + .35 * (1 + Math.cos(i / n * 6.2832)) / 2; A(bone, limb(P(i, -r * .55), P(i + 1.5, r * .55), r * f, r * f * 1.01, 7), null, i % 2 ? c0 : c1, KD.cloth); } };
const nyShide = (A, bone, m, s, c) => { const W = [[0, 0], [.036, -.03], [-.004, -.062], [.036, -.1]]; W.forEach(([x, y], i) => A(bone, Wear.plate([[-.022, .026], [.022, .014], [.022, -.026], [-.022, -.014]].map(q => q.map(v => v * s)), .005, .001), m.clone().multiply(xf(x * s, y * s, i * .001)), c, KD.cloth)); };
Object.assign(Wear.sets, {
  shishi(A, L, k, c, B, W) {
    const C = KD.cloth, G = KD.gloss, M = KD.metal, go = 0xf2ba3e, wh = c[3], gr = k.acc; limLapel(A, B, W, wh, go, .058); A(B.chest, W.arc(.168, .15, .44, .56, .62, 5.66, .022, 14, .86), null, wh, C);
    // 胸の神鏡
    A(B.chest, CylZ(.074, .08, .024, 24), xf(0, .23, .206), go, M); for (let i = 0; i < 10; i++) { const a = i * .6283; A(B.chest, new THREE.SphereGeometry(.0125, 8, 6), xf(Math.sin(a) * .079, .23 + Math.cos(a) * .079, .216), go, M); } L(B.chest, CylZ(.056, .056, .01, 24), xf(0, .23, .222), 0xfff2c0); L(B.chest, W.plate([[0, .036], [.012, .012], [.036, 0], [.012, -.012], [0, -.036], [-.012, -.012], [-.036, 0], [-.012, .012]], .004, .001), xf(0, .23, .23), 0xff7a2a);
    for (const s of [-1, 1]) {
      const u = s > 0 ? B.ual : B.uar, f = s > 0 ? B.fal : B.far, t = s > 0 ? B.thl : B.thr, h = s > 0 ? B.shl : B.shr, ft = s > 0 ? B.ftl : B.ftr;
      // 肩：赤い漆の椀に、金の渦と白い房
      A(B.chest, W.dome(.15, .13, .16, 0, 1.75, 16, 7), xf(s * .245, .4, 0, 0, 0, s * -.55), c[2], G); A(B.chest, W.ring(.15, .013, 22), xf(s * .232, .385, 0, 0, 0, s * -.55, 1, 1, 1.05), go, M); for (const [z, r] of [[.1, .032], [-.1, .032], [0, .04]]) A(B.chest, new THREE.TorusGeometry(r, .0085, 7, Lite.seg(16)), xf(s * .335, .468 - Math.abs(z) * .3, z, 0, s * (1.2 - z * 4), s * .4), go, M); for (let i = 0; i < 9; i++) { const a = -1.7 + i * .425; A(B.chest, limb([s * (.24 + Math.cos(a) * .135), .345 - Math.cos(a) * .07, Math.sin(a) * .155], [s * (.25 + Math.cos(a) * .17), .25 - Math.cos(a) * .08, Math.sin(a) * .185], .022, .005, 6), null, i % 3 === 1 ? go : wh, KD.hair); }
      A(u, W.arc(.142, .136, -.27, -.09, 0, 6.2832, .016, 14, 1), null, c[2], C); A(u, W.ring(.146, .01, 18), xf(0, -.26, 0), go, M);
      A(f, W.arc(.12, .146, -.21, -.02, 0, 6.2832, .02, 14, 1), null, wh, C); for (const y of [-.06, -.115, -.17]) A(f, W.ring(.146 + (y + .02) * .12, .009, 16), xf(0, y, 0), c[2], C); A(f, W.plate([[-.045, .07], [.045, .07], [.05, -.03], [0, -.07], [-.05, -.03]], .02, .007), xf(s * .1, -.12, .085, 0, s * .85), go, M); L(f, new THREE.OctahedronGeometry(.016).scale(1, 1.4, .5), xf(s * .118, -.115, .102, 0, s * .85), k.glow);
      A(t, W.arc(.142, .134, -.34, -.04, 0, 6.2832, .018, 14, 1), null, gr, C); for (let i = 0; i < 3; i++) A(t, new THREE.TorusGeometry(.03 - i * .003, .0055, 6, Lite.seg(14)), xf(s * .098, -.1 - i * .085, .1, 0, s * .78), wh, C); A(t, W.ring(.144, .011, 16), xf(0, -.335, 0), go, M);
      A(h, W.arc(.098, .118, -.33, -.02, 0, 6.2832, .02, 14, 1), null, wh, C); for (let i = 0; i < 4; i++) { const y = -.07 - i * .066, r = .118 - i * .005; A(h, W.ring(r, .0075, 14), xf(0, y, 0, .3), c[2], C); A(h, W.ring(r, .0075, 14), xf(0, y, 0, -.3), c[2], C); } A(h, W.dome(.09, .08, .09, 0, 1.6, 12, 5), xf(0, .02, .035, 1.35), c[2], G); A(h, new THREE.TorusGeometry(.04, .008, 7, Lite.seg(16)), xf(0, .02, .118), go, M);
      A(ft, rbox(.14, .07, .27, .022), xf(0, -.036, .05), c[2], G); for (const x of [-.044, 0, .044]) A(ft, limb([x, -.04, .165], [x * 1.1, -.062, .225], .022, .004, 7), null, go, M); A(ft, rbox(.146, .022, .28, .008), xf(0, -.078, .05), c[0], G);
    }
    // 腰の太い注連縄と紙垂
    A(B.hips, W.arc(.204, .2, .0, .13, 0, 6.2832, .024, 20, .82), null, c[1], C); nyRope(A, B.hips, .06, .222, .026, 0xf6e6b8, 0xdcc080, Lite.on ? 18 : 28); for (const a of [-.62, 0, .62]) nyShide(A, B.hips, xf(Math.sin(a) * .27, .012, Math.cos(a) * .238, -.08, a), 1.05, 0xffffff); for (const a of [-.31, .31]) { const x = Math.sin(a) * .262, z = Math.cos(a) * .23; A(B.hips, limb([x, .03, z], [x * 1.04, -.1, z + .012], .012, .02, 7), null, 0xe0c684, C); A(B.hips, W.ring(.015, .006, 10), xf(x, .012, z), c[2], C); }
  },
  hitsuji(A, L, k, c, B, W) {
    const C = KD.cloth, G = KD.gloss, M = KD.metal, go = 0xf0b83c, wl = 0xfff9ee, red = 0xd8301f, r = seeded(5), wool = (b, x, y, z, s) => A(b, W.flat(new THREE.SphereGeometry(s, 8, 6)), xf(x, y, z), r() < .16 ? 0xf2e2c6 : wl, C); limLapel(A, B, W, red, go, .055);
    const n = Lite.on ? 14 : 24; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; wool(B.chest, Math.sin(a) * (.2 + r() * .02), .45 + r() * .03 - .035 * Math.cos(a), Math.cos(a) * .165 - .01, .056 + r() * .014); } for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = i * .785; wool(B.chest, s * (.275 + (i % 2) * .03), .42 + Math.cos(a) * .055, Math.sin(a) * .1, .058); }
    for (const s of [-1, 1]) {
      const u = s > 0 ? B.ual : B.uar, f = s > 0 ? B.fal : B.far, t = s > 0 ? B.thl : B.thr, h = s > 0 ? B.shl : B.shr, ft = s > 0 ? B.ftl : B.ftr;
      A(u, W.arc(.168, .146, -.26, -.03, 0, 6.2832, .016, 14, 1), null, c[2], C); A(u, W.arc(.171, .168, -.268, -.23, 0, 6.2832, .018, 14, 1), null, red, C); for (let i = 0; i < 3; i++) A(u, new THREE.TorusGeometry(.024, .0055, 6, Lite.seg(12)), xf(s * .16, -.1 - (i % 2) * .05, (i - 1) * .052, 0, s * 1.5708), go, M);
      A(f, W.arc(.118, .14, -.18, -.02, 0, 6.2832, .018, 14, 1), null, c[1], C); for (let i = 0; i < 8; i++) { const a = i * .7854; wool(f, Math.sin(a) * .118, -.2, Math.cos(a) * .118, .038); } A(f, W.ring(.142, .008, 16), xf(0, -.04, 0), go, M); L(f, new THREE.OctahedronGeometry(.013), xf(s * .138, -.1, .03), k.glow);
      A(t, W.arc(.142, .134, -.35, -.04, 0, 6.2832, .018, 14, 1), null, red, C); A(t, W.arc(.145, .144, -.352, -.32, 0, 6.2832, .016, 14, 1), null, go, M); for (let i = 0; i < 8; i++) { const a = i * .7854; wool(h, Math.sin(a) * .106, -.03, Math.cos(a) * .106, .042); } A(h, W.arc(.096, .11, -.33, -.06, 0, 6.2832, .018, 14, 1), null, c[2], C); for (const y of [-.13, -.21, -.29]) A(h, W.ring(.112 + (y + .06) * .05, .0075, 14), xf(0, y, 0, .12), red, C);
      A(ft, rbox(.13, .07, .25, .022), xf(0, -.036, .045), 0x4a3430, G); for (const x of [-.034, .034]) A(ft, rbox(.058, .06, .075, .018), xf(x, -.04, .17), 0x35231f, G); A(ft, W.ring(.085, .012, 14), xf(0, .01, .0), go, M);
    }
    A(B.hips, W.arc(.206, .202, -.01, .135, 0, 6.2832, .024, 20, .82), null, red, C); for (const y of [.018, .106]) A(B.hips, W.ring(.212, .008, 24), xf(0, y, 0, 0, 0, 0, 1, 1, .82), go, M); for (let i = 0; i < 10; i++) { const a = i * .6283; A(B.hips, new THREE.TorusGeometry(.02, .005, 6, Lite.seg(12)), xf(Math.sin(a) * .216, .062, Math.cos(a) * .178, 0, a), go, M); } A(B.hips, rbox(.06, .05, .024, .008), xf(0, .062, .19), go, M); L(B.hips, new THREE.OctahedronGeometry(.016).scale(1, 1, .5), xf(0, .062, .206), k.glow);
  },
  daruma(A, L, k, c, B, W) {
    const C = KD.cloth, G = KD.gloss, M = KD.metal, go = k.acc, red = c[2], wh = c[3]; A(B.chest, W.flat(new THREE.SphereGeometry(1, Lite.seg(26), Lite.seg(18)).scale(.262, .29, .222)), xf(0, .19, .012), red, G);
    // 腹の金の筋
    for (const s of [-1, 1]) for (const [w, o] of [[.0095, 0], [.0065, .03]]) { let p = null; for (let i = 0; i <= 9; i++) { const u = i / 9, x = s * (.06 + o + Math.sin(u * 3.1416) * .115), y = .4 - u * .4, z = .012 + .226 * Math.sqrt(Math.max(.02, 1 - (x / .268) ** 2 - ((y - .19) / .297) ** 2)), q = [x, y, z]; if (p) A(B.chest, limb(p, q, w, w * 1.01, 6), null, go, M); p = q; } }
    A(B.chest, W.ring(.17, .026, 24), xf(0, .47, 0, 0, 0, 0, 1, 1, .88), wh, C); for (let i = 0; i < 16; i++) { const a = i * .3927; A(B.chest, new THREE.SphereGeometry(.018, 8, 6), xf(Math.sin(a) * .172, .496, Math.cos(a) * .152), i % 2 ? go : red, i % 2 ? M : G); }
    for (const s of [-1, 1]) {
      const u = s > 0 ? B.ual : B.uar, f = s > 0 ? B.fal : B.far, t = s > 0 ? B.thl : B.thr, h = s > 0 ? B.shl : B.shr, ft = s > 0 ? B.ftl : B.ftr;
      A(u, W.flat(new THREE.SphereGeometry(1, 16, 11).scale(.158, .15, .158)), xf(s * .015, -.05, 0), red, G); for (const y of [-.02, -.075]) A(u, W.ring(.16, .0065, 20), xf(s * .015, y, 0, 0, 0, s * -.2), go, M); A(u, W.arc(.13, .13, -.28, -.17, 0, 6.2832, .016, 14, 1), null, wh, C);
      A(f, W.arc(.122, .15, -.21, -.02, 0, 6.2832, .02, 14, 1), null, red, G); for (const y of [-.03, -.2]) A(f, W.ring(y < -.1 ? .128 : .152, .01, 16), xf(0, y, 0), go, M); L(f, new THREE.OctahedronGeometry(.018).scale(1, 1.4, .5), xf(s * .142, -.11, .03, 0, s * 1.4), k.glow);
      A(t, W.arc(.138, .13, -.34, -.06, 0, 6.2832, .018, 14, 1), null, wh, C); for (const y of [-.12, -.2, -.28]) A(t, W.ring(.14, .009, 16), xf(0, y, 0), red, C); A(h, W.arc(.096, .116, -.33, -.04, 0, 6.2832, .022, 14, 1), null, red, G); A(h, W.dome(.1, .09, .1, 0, 1.6, 12, 5), xf(0, .02, .03, 1.35), go, M); for (const y of [-.12, -.31]) A(h, W.ring(.116 + (y + .1) * .06, .0095, 14), xf(0, y, 0), go, M); A(ft, rbox(.15, .08, .28, .03), xf(0, -.034, .05), red, G); A(ft, rbox(.156, .026, .29, .01), xf(0, -.076, .05), go, M);
    }
    nyRope(A, B.hips, .06, .222, .024, wh, red, Lite.on ? 18 : 26); for (const s of [-1, 1]) { A(B.hips, limb([s * .02, .04, .22], [s * .07, -.13, .235], .014, .02, 7), null, s > 0 ? red : wh, C); A(B.hips, limb([s * .07, -.13, .235], [s * .076, -.19, .235], .026, .032, 8), null, go, C); } A(B.hips, new THREE.SphereGeometry(.04, 12, 9), xf(0, .06, .215), go, M);
  },
});

// ---- 布の絵 ----
Object.assign(LIMTEX, {
  // 緑に白の唐草。裾は赤と金
  shishi(g, inn) {
    if (inn) { const q = g.createLinearGradient(0, 0, 0, 512); [[0, '#5a0a10'], [.7, '#c02420'], [1, '#f0a83a']].forEach(([o, c]) => q.addColorStop(o, c)); g.fillStyle = q; g.fillRect(0, 0, 512, 512); return; } const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#0a5434'); q.addColorStop(1, '#148a56'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); g.lineCap = 'round'; g.strokeStyle = g.fillStyle = '#f6f4e4';
    const curl = (x, y, s, m, a0) => { g.beginPath(); for (let i = 0; i <= 34; i++) { const u = i / 34, a = a0 + m * u * 8.6, d = s * (1 - u * .86), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; g[i ? 'lineTo' : 'moveTo'](X, Y); } g.lineWidth = s * .17; g.stroke(); for (const v of [.4, 1.5, 2.7]) { const a = a0 + m * v, X = x + Math.cos(a) * s * 1.12, Y = y + Math.sin(a) * s * 1.12; g.save(); g.translate(X, Y); g.rotate(a); g.beginPath(); g.ellipse(s * .12, 0, s * .2, s * .1, .5, 0, 7); g.fill(); g.restore(); } };
    for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) curl(x * 114 + (y % 2 ? 57 : 0) + 4, 26 + y * 82, 36, (x + y) % 2 ? 1 : -1, (x * 1.7 + y * 2.3) % 6.28);
    g.fillStyle = '#c81e1a'; g.fillRect(0, 462, 512, 50); g.fillStyle = '#f2ba3e'; g.fillRect(0, 456, 512, 8); g.fillRect(0, 500, 512, 12); for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(i * 32 + 16, 482, 8, 0, 7); g.fill(); } g.fillRect(0, 0, 10, 512); g.fillRect(502, 0, 10, 512);
  },
  // 朝焼けの空に金の雲と羊
  hitsuji(g, inn) {
    const q = g.createLinearGradient(0, 0, 0, 512); (inn ? [[0, '#e8a050'], [1, '#d8382a']] : [[0, '#fdf4e4'], [.55, '#fbe2c0'], [1, '#f2a476']]).forEach(([o, c]) => q.addColorStop(o, c)); g.fillStyle = q; g.fillRect(0, 0, 512, 512); if (inn) return;
    g.fillStyle = '#e4482e'; g.beginPath(); g.arc(256, 210, 78, 0, 7); g.fill(); const cl = (x, y, s, c) => { g.fillStyle = c; g.beginPath(); for (const [a, b, r] of [[0, 0, 20], [24, -12, 26], [54, -8, 22], [78, 2, 17], [38, 6, 20]]) { g.moveTo(x + a * s + r * s, y + b * s); g.arc(x + a * s, y + b * s, r * s, 0, 7); } g.fill(); g.strokeStyle = '#fff2c4'; g.lineWidth = 3 * s; for (const [a, b, r] of [[24, -10, 14], [56, -6, 11], [2, 1, 9]]) { g.beginPath(); g.arc(x + a * s, y + b * s, r * s, .4, 4.9); g.stroke(); } }; for (const [x, y, s] of [[150, 252, 1.25], [286, 176, 1], [20, 110, 1], [390, 90, 1.1], [30, 330, 1.2], [360, 330, 1.35], [190, 390, 1], [-20, 440, 1.2], [420, 446, 1.1]]) cl(x, y, s, '#e8ac34');
    for (const [x, y] of [[120, 362], [330, 268], [452, 214]]) { g.fillStyle = '#fff'; for (const [a, b] of [[0, 0], [13, -6], [26, 0], [13, 6]]) { g.beginPath(); g.arc(x + a, y + b, 11, 0, 7); g.fill(); } g.fillStyle = '#3a2420'; g.beginPath(); g.ellipse(x - 13, y - 2, 7, 9, .3, 0, 7); g.fill(); g.fillRect(x + 2, y + 12, 4, 10); g.fillRect(x + 20, y + 12, 4, 10); } g.fillStyle = '#d8301f'; g.fillRect(0, 484, 512, 28); g.fillStyle = '#f0b83c'; g.fillRect(0, 478, 512, 7); g.fillRect(0, 0, 9, 512); g.fillRect(503, 0, 9, 512);
  },
  // 赤に金の福と、波
  daruma(g, inn) {
    g.fillStyle = inn ? '#fff0d8' : '#c41c18'; g.fillRect(0, 0, 512, 512); if (inn) return; g.strokeStyle = 'rgba(242,186,62,.75)'; g.lineWidth = 3; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const X = x * 64 + (y % 2 ? 32 : 0), Y = 290 - y * 22; if (y > 4) continue; g.fillStyle = '#c41c18'; g.beginPath(); g.arc(X, Y, 32, Math.PI, 0); g.fill(); for (const r of [31, 21, 11]) { g.beginPath(); g.arc(X, Y, r, Math.PI, 0); g.stroke(); } }
    g.fillStyle = '#f2ba3e'; g.beginPath(); g.arc(256, 112, 84, 0, 7); g.fill(); g.fillStyle = '#fff4dc'; g.beginPath(); g.arc(256, 112, 73, 0, 7); g.fill(); g.fillStyle = '#c41c18'; g.font = `900 108px ${MINCHO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('福', 256, 118); g.fillStyle = '#f2ba3e'; g.fillRect(0, 240, 512, 40); g.fillRect(0, 0, 10, 512); g.fillRect(502, 0, 10, 512);
  },
});

// ---- 動く飾り ----
Object.assign(Dress.prototype, {
  _shishi(k, at, c) {
    this.cape(HEMS.fire, { len: 1.14, wide: .43, r0: .262, y0: .43, a0: 1.25 }); for (const [x, p] of [[-.1, 0], [.1, 1.7], [0, 3.1]]) this.strip(BONE.chest, [x, .56, -.21], .075, x ? .62 : .78, 0xfffaf0, 0xf0d9a0, { ph: p, sway: 1.2 });
    // 扇：1枚の骨を並べて5つ。開き具合を1枚ずつ動かす
    const F = 5, N = Lite.on ? 7 : 11, b = new Builder(), bl = (r0, r1, h, w = .062) => b.add('l', Wear.plate([[-r0 * w, r0], [r0 * w, r0], [r1 * w * 1.6, r1], [-r1 * w * 1.6, r1]], .003, .001), null, h); bl(.01, .1, 0x3a1410, .1); bl(.1, .15, 0xf6c850); bl(.15, .255, 0xd8241c); bl(.255, .3, 0xfff4dc); bl(.3, .345, 0xd8241c); bl(.345, .368, 0xf6c850); const G = b.group({ l: Wear.glow() }), m = this.many(G.children[0].geometry, F * N, 0xffffff, at(BONE.chest), { vertexColors: true }); m.visible = true; const q = new THREE.Color(); for (let i = 0; i < F * N; i++) m.setColorAt(i, q.setScalar(i % N % 2 ? 1 : .76));
    const sp = [0xffd860, 0xfff4c8, 0xff5a3c].map(h => this.many(new THREE.OctahedronGeometry(.016).scale(1, 1.5, .4), Lite.on ? 10 : 20, h, at(BONE.chest)));
    this.move = (t, S, I) => {
      const o = I.open || 0, rest = clamp(.62 - S.sp * .4 - S.low * .2, .16, .7), up = 1 + o * .12; for (let f = 0; f < F; f++) { const u = f - 2, e = clamp(o * 1.6 - Math.abs(u) * .18, 0, 1), w = lerp(rest, 1, e) * (1 + .03 * Math.sin(t * 1.7 + f)) * 1.75, A = u * lerp(.6, .72, e) + S.lag * -.3 + (I.fan || 0) * Math.sin(t * 5 + f) * .05, R = .15 * up, px = Math.sin(A) * R, py = .4 + Math.cos(A) * R, pz = -.3 - Math.abs(u) * .012 - S.sp * .08; for (let i = 0; i < N; i++) this.set(m, f * N + i, px, py, pz - i * .0022, up, -.08, 0, -(A + (i / (N - 1) - .5) * w)); }
      const v = I.spark || 0; sp.forEach((p, j) => { p.visible = v > 0 && v < 1; if (p.visible) for (let i = 0; i < p.count; i++) { const a = i / p.count * 6.2832 + j, d = (1 - (1 - v) ** 3) * (.5 + j * .16 + (i % 3) * .06); this.set(p, i, Math.sin(a) * d, .52 + Math.cos(a) * d * .95 - v * v * .5, .1 + Math.sin(i * 2.4 + j) * .3 * d, (1 - v * v) * 1.4, t * 5 + i, i, t * 3); } });
    };
  },
  _hitsuji(k, at, c) {
    this.cape(HEMS.half, { len: 1.0, wide: .42, r0: .258, y0: .42, a0: 1.2 }); this.skirt(HEMS.happi, { len: .96, r0: .214, r1: .37, a0: .5, y0: .05 }); const mt = this.m ||= Wear.mat();
    const cl = [[.46, .74, -.24, 1, 0], [-.5, .5, -.2, .8, 2], [-.24, 1.0, -.36, .66, 4]].map(([x, y, z, s, p], i) => { const b = new Builder(); for (const [a, e, r] of [[-.1, 0, .05], [-.04, .03, .066], [.035, .026, .058], [.095, 0, .044], [0, -.012, .056]]) b.add('m', Wear.flat(new THREE.SphereGeometry(r, 10, 7).scale(1, .82, .8)), xf(a, e, 0), i === 1 ? 0xfff6e4 : 0xf4c046, 0, i === 1 ? KD.cloth : KD.metal); for (const [a, e, r] of [[-.04, .032, .034], [.038, .028, .028]]) b.add('m', new THREE.TorusGeometry(r, .005, 6, Lite.seg(14), 4.4), xf(a, e, .054), i === 1 ? 0xe0a62c : 0xfff0c0, 0, KD.gloss); const g = this.rig(b.group({ m: mt }, 1), BONE.chest, at); g.home = [x, y, z, s, p]; return g; });
    // 数える羊
    const sh = Array.from({ length: 4 }, () => { const b = new Builder(); for (const [x, y, z, r] of [[0, 0, 0, .046], [.034, .006, 0, .036], [-.034, .006, 0, .036], [0, .028, 0, .036], [.016, .004, .022, .034], [-.016, .004, .022, .034], [0, .004, -.026, .034]]) b.add('m', Wear.flat(new THREE.SphereGeometry(r, 8, 6)), xf(x, y, z), 0xfffaf0, 0, KD.cloth); b.add('m', new THREE.SphereGeometry(.026, 10, 8).scale(1.2, .95, .85), xf(.072, .02, 0), 0x3a2622, 0, KD.gloss); for (const z of [-1, 1]) { b.add('m', new THREE.TorusGeometry(.015, .006, 6, 12, 5), xf(.062, .038, z * .026), 0xf0b83c, 0, KD.metal); b.add('l', new THREE.SphereGeometry(.005, 6, 5), xf(.092, .026, z * .012), 0xffffff); for (const x of [-.03, .032]) b.add('m', limb([x, -.03, z * .02], [x, -.074, z * .02], .008, .007, 5), null, 0x3a2622, 0, KD.gloss); } const g = this.rig(b.group({ m: mt, l: this.wm ||= Wear.glow() }, 1), BONE.chest, at); g.visible = false; return g; });
    this.move = (t, S, I) => {
      const o = I.orb || 0, z0 = I.map || 0; cl.forEach((g, i) => { const [x, y, z, s, p] = g.home, a = Math.atan2(x, z) + (o * o * (3 - 2 * o)) * 6.2832, r = Math.hypot(x, z) + Math.sin(o * Math.PI) * .08; g.position.set(Math.sin(a) * r - S.lag * .3, y + Math.sin(t * .8 + p) * .04, Math.cos(a) * r - S.sp * .2); g.rotation.set(0, Math.sin(t * .5 + p) * .2, Math.sin(t * .7 + p) * .06); g.scale.setScalar(s * (1 + .02 * Math.sin(t * 1.3 + p))); });
      sh.forEach((g, i) => { const u = (I.fly || 0) - i * .9; g.visible = z0 > .01 && u > 0 && u < 1; if (!g.visible) return; const e = Math.sin(u * Math.PI); g.position.set(lerp(-.46, .46, u), .12 + e * .34, .42 + e * .05); g.rotation.z = lerp(.7, -.7, u); g.scale.setScalar(Math.min(1, u * 7, (1 - u) * 7) * 1.25); });
    };
  },
  _daruma(k, at, c) {
    this.skirt(HEMS.happi, { len: .86, r0: .224, r1: .39, a0: .45, y0: .04 }); const mt = this.m ||= Wear.mat(), T = Tex.canvas(256, g => { g.clearRect(0, 0, 256, 256); g.fillStyle = '#ffd870'; g.font = `900 216px ${MINCHO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#7a1008'; g.strokeText('福', 128, 138); g.fillText('福', 128, 138); }), fm = new THREE.MeshBasicMaterial({ map: T, alphaTest: .5 }); fm.userData.hero = 1; const f = this.rig(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10, Math.PI / 2 - .44, .88, 1.13, .76).scale(.276, .306, .238), fm), BONE.chest, at); f.position.set(0, .185, .012); f.visible = !this.md;
    // 肩に乗った小さなだるま。揺れても起き上がる
    const mini = (s, h) => { const b = new Builder(); b.add('m', new THREE.SphereGeometry(.07, Lite.seg(16), 12).scale(1, 1.06, .96), xf(0, .066, 0), h, 0, KD.gloss); b.add('m', new THREE.SphereGeometry(.05, 14, 10).scale(1, .82, .5), xf(0, .082, .046), 0xfbe6cc, 0, KD.cloth); b.add('m', new THREE.TorusGeometry(.047, .006, 6, Lite.seg(18)), xf(0, .082, .057, 0, 0, 0, 1, .84, 1), 0xf0b83c, 0, KD.metal); for (const e of [-1, 1]) { b.add('m', new THREE.SphereGeometry(.0085, 8, 6), xf(e * .017, .086, .073), 0x17100f, 0, KD.gloss); b.add('m', limb([e * .008, .102, .068], [e * .034, .106, .06], .0055, .003, 5), null, 0x17100f); b.add('m', limb([e * .018, .02, .068], [e * .045, .036, .055], .005, .004, 5), null, 0xf0b83c, 0, KD.metal); } b.add('m', rbox(.018, .004, .006, .001), xf(0, .064, .072), 0xc8281e); const g = this.rig(b.group({ m: mt }, 1), BONE.chest, at); g.scale.setScalar(s); return g; }, L = [mini(1.5, 0xde2a1e), mini(1.1, 0xf4c44c)]; const M = this.md ? [[.232, .455, -.012], [-.230, .455, -.004]] : [[.272, .47, -.01], [-.268, .47, 0]]; L.forEach((g, i) => { g.position.set(...M[i]); if (this.md) g.scale.multiplyScalar(.82); });
    let a = 0, v = 0, l = 0; this.move = (t, S, I) => { const d = clamp(t - l, 0, .05); l = t; const F = (S.lag || 0) * -9 + (I.cr || 0) * -16 + Math.sin(t * 1.3) * .6 + S.sp * Math.sin(t * 9) * 3; v += (F - a * 60 - v * 2.6) * d; a = clamp(a + v * d, -.7, .7); L.forEach((g, i) => { g.rotation.z = a * (i ? 1.3 : 1); g.rotation.x = -S.sp * .3 + Math.sin(t * 1.7 + i) * .05; g.rotation.y = Math.sin(t * .6 + i * 2) * .25; }); };
  },
});

// ---- 待機モーション ----
Object.assign(IDLES, {
  // 獅子神楽：両手を獅子頭に添えて左右に振り、歯を鳴らして、扇を開く
  kn_shishi: { T: 10.5, f(t, I, E) {
    const a = E(t, .3, 1.1, 4.7, 5.4), o = E(t, 5, 5.6, 8.4, 9.8), w = E(t, 1.2, 1.7, 3.4, 4), bite = E(t, 3.5, 3.62, 3.7, 3.85) + E(t, 3.95, 4.07, 4.15, 4.3) + E(t, 4.4, 4.5, 4.58, 4.75); I.lw = I.rw = Math.max(a, o); if (t < 5) { I.lh.set(.3, .62 + Math.sin(t * 6) * .02 * w, .2); I.rh.set(-.3, .62 - Math.sin(t * 6) * .02 * w, .2); } else { const u = smooth(4.9, 5.7, t); I.lh.set(lerp(.3, .56, u), lerp(.62, .4, u), lerp(.2, .16, u)); I.rh.set(lerp(-.3, -.56, u), lerp(.62, .4, u), lerp(.2, .16, u)); }
    I.hy = Math.sin(t * 6) * .55 * w; I.hz = Math.sin(t * 6 + .6) * .22 * w; I.hx = .12 * a + bite * .2 - .2 * o; I.cy = Math.sin(t * 3) * .14 * w; I.cx = .1 * a + bite * .06 - .08 * o; I.py = -.03 * w + Math.abs(Math.sin(t * 6)) * .012 * w; I.open = E(t, 5, 5.7, 8.2, 9.8); I.spark = clamp((t - 5.2) / 2.2, 0, 1) % 1; I.gu = E(t, 5, 5.3, 6.4, 8.4) * .7; I.fan = o; I.px = -.3 * o;
  } },
  // 金雲の未：手から手へ羊を跳ばせて数えるうちに、こくりと眠る。はっと起きて、雲が一周する
  kn_hitsuji: { T: 11, f(t, I, E) {
    const a = E(t, .3, 1.2, 9.4, 10.5), zz = E(t, 5.2, 6.8, 7.7, 7.9), up = E(t, 7.7, 7.95, 8.6, 9.4), n = Math.floor(clamp((t - 1.2) / 1.17, 0, 4)), q = ((t - 1.2) / 1.17) % 1; I.lw = I.rw = a; I.lh.set(.42, .1 + .03 * Math.sin(t * 2.7) - zz * .1, .34); I.rh.set(-.42, .1 - .03 * Math.sin(t * 2.7) - zz * .1, .34); I.map = E(t, 1, 1.2, 6.4, 6.6); I.fly = clamp((t - 1.2) / 1.3, 0, 3.9);
    const f = E(t, 1.1, 1.3, 4.9, 5.4); I.hy = (q * 2 - 1) * .34 * f; I.hx = .1 * f + .5 * zz - .16 * up; I.hz = .16 * zz; I.cx = .1 * zz - .04 * up; I.py = -.02 * zz + .014 * up; I.gu = up * .5; I.orb = clamp((t - 7.8) / 2.4, 0, 1) % 1; I.px = .3 * a; if (n > 3) I.hy = 0;
  } },
  // 必勝だるま：腕を組み、右へ左へ倒れては起きる。最後に胸を張る
  kn_daruma: { T: 9.5, f(t, I, E) {
    const a = E(t, .3, 1, 6.6, 7.2), fin = E(t, 6.8, 7.3, 8.4, 9.2), w = kf(t, [[1, 0], [1.7, 1], [2.3, -.85], [2.9, .75], [3.5, -.6], [4.1, .45], [4.7, -.3], [5.3, .18], [5.9, -.08], [6.4, 0]]); I.lw = Math.max(a, fin); I.rw = I.lw; if (t < 6.8) { I.lh.set(-.1, .16, .29); I.rh.set(.1, .1, .31); } else { I.lh.set(.36, .62, .08); I.rh.set(-.36, .62, .08); }
    I.cr = w * .42; I.hz = w * -.14; I.hy = w * .12; I.px = w * -3; I.py = -Math.abs(w) * .03 + .012 * fin; I.cx = -.1 * fin; I.hx = -.12 * fin; I.gu = fin * .35;
  } },
});

// ---- 期間と品ぞろえ ----
{
  const S = SkLim, is = S.is, at = S.at, list = S.list, when = S.when, from = S.from, yr = () => { const y = NY.now.y; return Clock.now() < NY.close(y) ? y : y + 1; };
  S.is = T => T === 'skny' || is(T);
  S.at = function (T, k = 0) { if (T !== 'skny') return at.call(this, T, k); const y = yr() + k; return { t: '迎春', s: '獅子が噛むのは、福のある人から', c: ['#8c0c12', '#dc2c1e', '#ffc84a'], up: NYSKINS.map(q => q.id), from: NY.open(y), end: NY.close(y), key: NY.on ? 'ny' + y : 'nyoff' }; };
  S.list = function (T) { return T === 'skny' ? [...NYSKINS, ...Skin.all(), ...DOSSIER] : list.call(this, T); };
  S.when = function (id) { if (!ITEM[id]?.ny) return when.call(this, id); return { ...this.at('skny'), on: NY.on }; };
  S.from = k => k.ny ? '正月限定' : from(k); GPOOL.skny = '迎春（正月限定）'; TIX.find(t => t.id === 'skin').tabs.push('skny'); // スキンチケットは、正月限定のガチャでも使える
}

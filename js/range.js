// 地下射撃場：武器店「鉄火」の地下にある、撃っていい部屋。自由練習、3つの種目、銃の貸し出し
// 部屋は街の上空に置き、扉から暗転で移る（街の当たり判定や道の計算に影響しない）。敵の一覧を的に入れ替えて、照準や弾の処理をそのまま使う
const COURSES = {
  quick: { name: '早撃ち', en: 'QUICK DRAW', text: '次々に起き上がる的を、倒れる前に撃つ。白い服の人は撃たないこと。', n: 30, max: 3, gap: .35, life: [2.7, 1.8], far: [8, 27], pal: .2, ic: 'M13 2L4 14h6l-1 8 9-12h-6z' },
  move: { name: '動く的', en: 'MOVING TARGET', text: 'レールの上を横切る的を撃つ。少し先を狙うのがこつ。', n: 20, max: 2, gap: .7, life: [0, 0], far: [11, 32], move: [2, 4.2], ic: 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4' },
  far: { name: '遠当て', en: 'LONG SHOT', text: '30mより先に、1枚ずつ立つ的を撃つ。落ち着いて、狙いを合わせて。', n: 12, max: 1, gap: .8, life: [5, 3.4], far: [30, 50], ic: 'M12 5a7 7 0 1 0 0 14a7 7 0 0 0 0-14M12 1v6M12 17v6M1 12h6M17 12h6' },
};
// 1枚あたりの平均点で段位を決める。満点は1枚150点（頭100、中心80、体60、早さ50まで）と、命中率の20点
const RGRANK = [['S', 112], ['A', 88], ['B', 60], ['C', 0]];
const RGSAY = {
  hi: ['音は外に漏れない。好きなだけ撃って。', 'smile|弾代はいらない。的の似顔絵代は、いつかもらうよ。', '銃を替えたいときは、右の受付で。'],
  go: ['始めるよ。息を吐いてから撃って。', '力を抜いて。銃は握るもので、絞めるものじゃない。'],
  S: ['surprise|……もう一回やって。いまの、本物か確かめたい。', 'smile|文句なし。的を描き直す手間が増えた。'], A: ['smile|いい腕。銃も喜んでる。', 'smile|上等。あとは急がないこと。'], B: ['悪くない。引き金を、もう少しゆっくり。', 'まずまず。反動が収まるのを待ってから次を撃って。'], C: ['sad|弾は悪くない。ということは、わかるね。', '最初はみんなそう。もう一回。'],
  pal: ['angry|いまのは客。撃たない。', 'angry|白い服は撃たないで。'],
};
const Range = {
  on: false, X: -10, Y: 200, W: 16, H: 4.6, S: -38, L: -46, N: -101, light: 0xfff0dc, lent: {}, best: null, course: null, tab: 'course', kind: 'rifle',
  DOOR: { x: -13.7, z: -38.1 },
  // ---- 店の中の扉。街と同時に作る ----
  door(W) {
    const x = -15.4 + .42, z = this.DOOR.z, B = (m, a, y, b, w, h, d, c) => W.b.add(m, Box(w, h, d), xf(x + a, y, z + b), c); B('metal', 0, 1.1, 0, .08, 2.2, 1.3, 0x2c3444); B('metal', .05, 1.05, 0, .06, 2, 1.08, 0x4a5a70); for (const y of [.5, 1.05, 1.6]) B('metal', .09, y, 0, .03, .06, 1, 0x2c3444); B('metal', .13, 1.05, -.4, .08, .28, .05, 0xd0d4dc); B('lit', .06, 2.28, 0, .06, .05, 1.3, 0xff7a3a); for (const s of [-1, 1]) B('lit', .06, 1.12, s * .68, .05, 2.25, .04, 0xff7a3a);
    City.spot('range', this.DOOR.x, z, '地下射撃場へ下りる', 'rgin');
  },
  text(lines, w, h, bg, fg) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [t, y, s, k] of lines) { g.font = `900 ${s}px "Zen Kaku Gothic New","Hiragino Sans",sans-serif`; g.fillStyle = k || fg; g.fillText(t, w / 2, y); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; },
  board(t, w, h, x, y, z, ry, to = this.g, k = 1.1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false })); m.material.color.setScalar(k); m.position.set(x, to === this.g ? this.Y + y : y, z); m.rotation.y = ry; to.add(m); return m; },
  // 店内の看板
  init() { this.board(this.text([['地下射撃場', 58, 62], ['SHOOTING RANGE', 108, 26]], 400, 136, '#2a1410', '#ffb070'), 1.3, .44, -15.4 + .5, 2.62, this.DOOR.z, Math.PI / 2, G.scene, 1.3); $('rgbox').onclick = e => this.click(e); $('rgtabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { this.tab = b.dataset.t; Sound.ui('uiTab'); this.draw(); } }; },

  // ---- 部屋 ----
  build() {
    if (this.g) return; const g = this.g = new THREE.Group(), b = new Builder(), { X, Y, W, H, S, L, N } = this, x0 = X - W / 2, x1 = X + W / 2, k = new THREE.Color(this.light).multiplyScalar(2.1);
    const A = (m, x, y, z, w, h, d, c) => b.add(m, Box(w, h, d), xf(x, Y + y, z), m === 'lit' ? c : new THREE.Color(c).multiply(k)), sol = (a, y0, c, d, y1, e, s) => World.solid(a, Y + y0, c, d, Y + y1, e, s), D = S - N, M = (S + N) / 2;
    // 殻。壁は長さを分けて置く
    sol(x0 - .4, -.4, N - .4, x1 + .4, 0, S + .4, 'concrete'); sol(x0 - .4, H, N - .4, x1 + .4, H + .4, S + .4, 'concrete'); sol(x0 - .4, 0, N, x0, H, S, 'concrete'); sol(x1, 0, N, x1 + .4, H, S, 'concrete'); sol(x0, 0, S, x1, H, S + .4, 'plaster'); sol(x0, 0, N - .4, x1, H, N, 'sand');
    for (let i = 0; i < 7; i++) { const z = S - D * (i + .5) / 7, d = D / 7; A('concrete', X, H + .1, z, W + .8, .2, d, 0x4a4650); if (i) for (const s of [-1, 1]) { const x = s < 0 ? x0 : x1; A('concrete', x + s * .1, H / 2, z, .2, H, d, 0x9a94a4); A('corr', x - s * .03, 1.05, z, .06, 2.1, d - .5, 0x66748c); A('metal', x - s * .05, 2.2, z, .12, .1, d, 0x2a2932); } }
    A('concrete', X, -.05, (L + N) / 2, W, .1, L - N, 0x7c7686); A('wood', X, -.05, (S + L) / 2, W, .1, S - L, 0x7a5640); A('plaster', X, H / 2, S + .1, W, H, .2, 0x7a5a54); A('wood', X, .55, S - .03, W, 1.1, .06, 0x4a2a24); for (const s of [-1, 1]) { const x = s < 0 ? x0 : x1; A('plaster', x + s * .1, H / 2, (S + L) / 2, .2, H, S - L, 0x7a5a54); A('wood', x - s * .03, .55, (S + L) / 2, .06, 1.1, S - L, 0x4a2a24); }
    for (const s of [-1, 1]) A('concrete', X + s * (W / 2 + .1), H / 2, L - .6, .2, H, 1.24, 0x9a94a4);
    // 奥の弾止め。黒いゴムの板と砂
    A('concrete', X, H / 2, N - .1, W, H, .2, 0x2a2830); for (let i = 0; i < 8; i++) A('cloth', x0 + (i + .5) * 2, 1.9, N + .06, 1.94, 3.8, .12, i % 2 ? 0x33303a : 0x3a3642); for (let i = 0; i < 4; i++) A('burlap' in World.mats ? 'burlap' : 'cloth', X, .14 + i * .24, N + .7 - i * .14, W, .28, 1 - i * .2, 0x6a5a44);
    // 天井の灯りと、弾よけの垂れ板。手前から奥まで並ぶ
    for (const z of [-40.5, -43.8]) for (const s of [-1, 1]) { A('metal', X + s * 4, H - .06, z, 3.2, .1, .34, 0x2a2932); A('lit', X + s * 4, H - .13, z, 3, .04, .2, 0xffd8a8); } for (let z = L - 7; z > N + 3; z -= 9) { A('metal', X, H - .3, z, W, .6, .14, 0x34323e); A('lit', X, H - .62, z - .02, W - 1, .04, .06, 0xff7a3a); for (const s of [-1, 1]) { A('metal', X + s * 4, H - .06, z - 4, 4.4, .1, .4, 0x2a2932); A('lit', X + s * 4, H - .13, z - 4, 4.2, .04, .24, 0xf4f0ff); } }
    // 射座の台と仕切り。台より先へは出られない（弾は通る）
    A('wood', X, .47, L, W, .94, .5, 0x4a2a24); A('metal', X, .96, L, W, .05, .74, 0x38343e); A('lit', X, .9, L + .27, W, .03, .03, 0xff7a3a); sol(x0, 0, L - .3, x1, .98, L + .3, 'wood'); sol(x0, 0, L - .36, x1, H, L + .36, 'glass').ghost = 1; for (let i = 0; i <= 5; i++) { const x = x0 + 1 + i * 2.8; A('metal', x, 1.2, L - .1, .06, .44, .5, 0x4a5a70); if (i < 5) { A('cloth', x + 1.4, 1, L, .9, .02, .46, 0x2f3a44); A('metal', x + 2.3, 1.05, L - .06, .26, .14, .2, [0x5a6a4a, 0xa8762c][i % 2]); } }
    // 距離の線と、天井から下げた数字の札
    for (const m of [10, 20, 30, 40, 50]) { const z = L - m; A('concrete', X, .006, z, W, .012, .1, 0xd8a040); const t = this.text([[`${m}m`, 68, 100]], 256, 128, '#2a1410', '#ffc070'), w = 1.1 + m * .022; for (const s of [-1, 1]) { this.board(t, w, w / 2, X + s * 7, 3.3, z, 0, g, 1.3); A('metal', X + s * 7, 4.05, z - .03, .05, 1, .04, 0x2a2932); } }
    for (const [d, w] of [[12, 13], [22, 13], [32, 13]]) { A('metal', X, .03, L - d + .22, w, .05, .07, 0x9a9ca8); A('metal', X, .03, L - d - .22, w, .05, .07, 0x9a9ca8); }
    // 左：借りられる銃の棚。右：受付の台と画面
    A('wood', x0 + .16, 2, -41.8, .12, 1.9, 5, 0x3a201a); for (const y of [1.5, 2.1, 2.7]) A('metal', x0 + .3, y - .16, -41.8, .2, .04, 4.8, 0x6a5a50); A('wood', x0 + .5, .4, -41.8, .8, .8, 5, 0x5a3026); sol(x0, 0, -44.3, x0 + .9, .8, -39.3, 'wood');
    A('wood', x1 - .5, .5, -41.4, .8, 1, 2.6, 0x5a3026); A('metal', x1 - .5, 1.02, -41.4, .9, .05, 2.7, 0x38343e); A('lit', x1 - .92, .5, -41.4, .02, .04, 2.5, 0xff7a3a); sol(x1 - .95, 0, -42.7, x1, 1.05, -40.1, 'wood'); A('metal', x1 - .08, 2.2, -41.4, .1, 1.3, 2.3, 0x1c1a22); this.board(this.text([['種目と銃', 74, 66], ['うけつけ', 150, 40], ['COURSE / RENTAL', 200, 26, '#ff9a5a']], 440, 244, '#1c1420', '#ffe4c8'), 2.1, 1.16, x1 - .14, 2.2, -41.4, -Math.PI / 2);
    // 出口の扉、きまりの貼り紙、長いす
    A('metal', X, 1.1, S - .05, 1.5, 2.2, .1, 0x2c3444); A('metal', X, 1.05, S - .1, 1.24, 2, .06, 0x4a5a70); A('lit', X, 2.28, S - .08, 1.5, .05, .06, 0x38ffd0); this.board(this.text([['出口', 46, 56]], 200, 88, '#0f3a34', '#b8fff0'), .8, .35, X, 2.6, S - .06, Math.PI, g, 1.3);
    this.board(this.text([['射撃場のきまり', 46, 44, '#a03018'], ['一、銃は的にだけ向ける', 118, 30], ['一、白い服は客。撃たない', 172, 30], ['一、弾はいくらでもある', 226, 30], ['一、似顔絵に文句を言わない', 280, 30]], 480, 330, '#f3e6cf', '#2a1a24'), 1.7, 1.17, X - 3.6, 2.2, S - .06, Math.PI, g, .95); for (const s of [-1, 1]) { A('wood', X + s * 4.4, .42, S - .6, 2.4, .08, .5, 0x9a6a48); for (const q of [-1, 1]) A('metal', X + s * 4.4 + q, .2, S - .6, .08, .4, .4, 0x2a2932); sol(X + s * 4.4 - 1.2, 0, S - .85, X + s * 4.4 + 1.2, .46, S - .35, 'wood'); }
    for (const q in b.parts) { const m = new THREE.Mesh(slim(b.geometry(q, UVS[q])), World.mats[q]); m.castShadow = q !== 'lit'; m.receiveShadow = true; g.add(m); }
    ['r4', 'n1', 'm3', 's1', 'r2', 'l1', 'p3', 'm1', 's3'].forEach((id, i) => { const m = G.gun.model(ITEM[id], 1), q = new THREE.Group(), hide = new Set([m.hand, m.rh, m.flash, m.shell]); for (const c of m.g.children) if (!hide.has(c)) q.add(c.clone()); q.position.set(x0 + .34, Y + 1.5 + (i / 3 | 0) * .6, -43.4 + (i % 3) * 1.6 + .15); q.scale.setScalar(1.35); g.add(q); });
    this.faces(); this.pool = Array.from({ length: 6 }, () => new Mark(g)); G.scene.add(g);
  },
  // 的の絵。墨で描いた悪党3人と、撃ってはいけない客2人
  faces() {
    const mk = (f, pal) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 512; g.lineJoin = g.lineCap = 'round'; const P = (p, fill, lw = 7) => { g.beginPath(); p(g); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = '#1a1024'; g.stroke(); } };
      P(g => { g.moveTo(40, 508); g.lineTo(36, 190); g.quadraticCurveTo(40, 136, 92, 128); g.lineTo(164, 128); g.quadraticCurveTo(216, 136, 220, 190); g.lineTo(216, 508); g.closePath(); }, pal ? '#f6f4f0' : '#e8c890', 9); P(g => g.arc(128, 72, 58, 0, 7), pal ? '#ffe2cc' : '#f4dcb0', 9);
      if (pal) { P(g => { g.moveTo(128, 246); g.bezierCurveTo(70, 200, 92, 150, 128, 184); g.bezierCurveTo(164, 150, 186, 200, 128, 246); }, '#40b8a8'); g.fillStyle = '#1a6a60'; g.font = '900 38px "Zen Kaku Gothic New","Hiragino Sans",sans-serif'; g.textAlign = 'center'; g.fillText('撃つな', 128, 312); P(g => { g.moveTo(46, 210); g.lineTo(20, 130); g.moveTo(210, 210); g.lineTo(236, 130); }, null, 14); }
      else for (const [r, k] of [[66, '#c8402c'], [44, '#e8c890'], [22, '#c8402c']]) P(g => g.arc(128, 246, r, 0, 7), k, 4); f(P, g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide }); m.color.setScalar(1.3); return m; };
    const eye = (P, x, y, r = 6) => P(g => g.arc(x, y, r, 0, 7), '#1a1024', 0);
    this.bad = [ // 眉のつり上がった帽子の男、サングラスの女、傷のある大男
      mk(P => { P(g => { g.ellipse(128, 34, 84, 13, 0, 0, 7); }, '#3a2a44'); P(g => { g.moveTo(84, 32); g.lineTo(94, 5); g.lineTo(162, 5); g.lineTo(172, 32); }, '#3a2a44'); eye(P, 106, 76); eye(P, 150, 76); P(g => { g.moveTo(90, 56); g.lineTo(116, 66); g.moveTo(166, 56); g.lineTo(140, 66); }); P(g => { g.moveTo(96, 100); g.quadraticCurveTo(112, 88, 128, 98); g.quadraticCurveTo(144, 88, 160, 100); }, null, 9); }),
      mk(P => { P(g => { g.moveTo(70, 110); g.quadraticCurveTo(54, 14, 128, 12); g.quadraticCurveTo(202, 14, 186, 110); g.lineTo(168, 60); g.quadraticCurveTo(128, 54, 88, 60); g.closePath(); }, '#b02848'); P(g => { g.moveTo(84, 66); g.lineTo(122, 70); g.lineTo(114, 90); g.lineTo(92, 88); g.closePath(); g.moveTo(134, 70); g.lineTo(172, 66); g.lineTo(164, 88); g.lineTo(142, 90); g.closePath(); }, '#1a1024'); P(g => { g.moveTo(112, 110); g.quadraticCurveTo(128, 118, 144, 106); }, null, 6); }),
      mk(P => { P(g => { g.moveTo(74, 48); g.quadraticCurveTo(128, 6, 182, 48); g.lineTo(178, 34); g.quadraticCurveTo(128, -14, 78, 34); g.closePath(); }, '#2f3a5a'); eye(P, 106, 72, 5); eye(P, 150, 72, 5); P(g => { g.moveTo(92, 62); g.lineTo(166, 62); }, null, 9); P(g => { g.moveTo(152, 84); g.lineTo(170, 108); g.moveTo(154, 102); g.lineTo(168, 90); }, null, 4); P(g => { g.rect(104, 98, 44, 14); g.moveTo(118, 98); g.lineTo(118, 112); g.moveTo(134, 98); g.lineTo(134, 112); }, '#fff6e8', 5); })];
    this.good = [mk(P => { P(g => g.arc(128, 6, 22, 0, 7), '#d8d0e0'); P(g => { g.moveTo(72, 62); g.quadraticCurveTo(80, 14, 128, 14); g.quadraticCurveTo(176, 14, 184, 62); g.quadraticCurveTo(128, 34, 72, 62); }, '#d8d0e0'); P(g => { g.arc(106, 78, 10, Math.PI, 0); }, null, 6); P(g => { g.arc(150, 78, 10, Math.PI, 0); }, null, 6); P(g => g.arc(128, 94, 16, .2, 2.9), null, 6); }, 1), mk(P => { P(g => { g.moveTo(70, 70); g.quadraticCurveTo(74, 10, 128, 12); g.quadraticCurveTo(182, 10, 186, 70); g.lineTo(160, 44); g.lineTo(134, 56); g.lineTo(110, 42); g.closePath(); }, '#5a3a2a'); eye(P, 106, 76, 7); eye(P, 150, 76, 7); P(g => g.ellipse(128, 104, 9, 12, 0, 0, 7), '#a03048', 5); }, 1)];
  },

  // ---- 出入り ----
  // f: 着いてからすること（友達の部屋に入るなど）
  enter(f, quiet) {
    if (this.on || G.fading) return; if (Roam.locked() || (Roam.job && Roam.job.limit)) { G.feed(Roam.job?.limit ? '急ぎの仕事を終えてから' : 'いまは戦いの最中だ'); return Sound.play('dry', { vol: .5 }); } Sound.play('creak', { vol: .5 });
    G.fade(() => {
      if (G.state !== 'play' || Roam.locked()) return; this.build(); Offer.hide(); const w = G.gun.w; this.kept = { nade: G.nadeN, a: Object.fromEntries(G.gun.order.map(k => [k, [Hunter.s.equip[k], w[k].ammo, w[k].left]])) }; Roam.place({ x: this.X, y: this.Y, z: this.S - 1.6, yaw: 0 }); G.player.v.set(0, 0, 0); G.enemies.forEach(e => { e.tip.visible = false; }); this.foes = G.enemies; G.enemies = this.pool; Aim.t = null; Aim.i = 0;
      this.on = true; Parts.trial = {}; this.g.visible = true; this.veil(false); G.safe = false; document.body.classList.remove('safe'); document.body.classList.add('ranging'); const z = $('zone'); z.textContent = '射撃場'; z.classList.remove('hot'); this.free(); if (!quiet) { Life.stat('range'); this.say(pick(RGSAY.hi), 1); } f?.();
    });
  },
  come() { Home.street = false; Roam.back(); this.enter(); }, // 会話や店の画面から
  leave() { if (!this.on || G.fading) return; Sound.play('creak', { vol: .5 }); G.fade(() => this.trying ? this.home() : this.out()); },
  // ---- ガチャ画面からの試し撃ち。持っていない銃も撃てる。終わると元いた場所へ戻り、ガチャ画面を開き直す ----
  demo(id, back) {
    if (G.fading || Link.busy) return; const no = t => { Sound.play('dry', { vol: .5 }); Link.say(t); }, P = G.player; if (Link.mid) return no('依頼の途中です。終わってから試せます。'); if (G.rider) return no('乗り物を降りてから試せます。'); if (!this.on && (Roam.locked() || Roam.job?.limit)) return no(Roam.job?.limit ? '急ぎの仕事を終えてから試せます。' : 'いまは戦いの最中です。落ち着いてから試せます。'); if (this.course) return no('種目の途中です。終わってから試せます。');
    const was = this.on, at = { x: P.p.x, y: P.p.y, z: P.p.z, yaw: P.yaw, in: Enter.id }, go = () => { const it = ITEM[id], E = Hunter.s.equip, k = GUNS.find(q => E[q] === id) || GUNS.find(q => ITEM[E[q]].slot === it.slot) || 'w1'; this.unwall(); this.trying = { id, at, back, stay: was ? { ...this.lent } : null }; this.lent = E[k] === id ? {} : { [k]: { id, was: E[k] } }; this.arm(k); this.set6(it); G.banner(it.name, it.trait ? it.trait[1].split('。')[0] : KINDS[it.slot]); document.body.classList.add('trying'); Enter.last = 'range'; Enter.away = 0; };
    Home.street = false; Link.closing = true; Roam.back(); Link.closing = false; if (was) go(); else this.enter(go, 1);
  },
  // 特性がわかりやすいように、的を近くに集めて置く。壁を抜く銃のときは、板の後ろにも立てる
  set6(it) {
    this.zero(); this.pool.forEach((m, i) => { const [d, x, mv] = [[7.5, -1.7], [9, 1.5], [11, -.3], [17, 3.4], [30, -2.4], [14, 0, 1.8]][i]; m.set({ x: this.X + x, z: this.L - d, face: this.bad[i % 3], mv, hp: 111 }); });
    if (!it.d?.wall) return; const x = this.X - .2, z = this.L - 6.2, b = new Builder(); b.add('wood', Box(5.4, 1.25, .14), xf(x, this.Y + .625, z), new THREE.Color(0xa8764a).multiplyScalar(2)); for (const s of [-1, 0, 1]) b.add('metal', Box(.1, 1.36, .2), xf(x + s * 2.6, this.Y + .68, z), 0x4a4858); this.wall = { m: b.group(World.mats, 1), b: World.solid(x - 2.7, this.Y, z - .07, x + 2.7, this.Y + 1.25, z + .07, 'wood') }; this.g.add(this.wall.m);
  },
  unwall() { document.body.classList.remove('trying'); if (!this.wall) return; this.g.remove(this.wall.m); this.wall.m.traverse(o => o.geometry?.dispose()); World.unsolid(this.wall.b); this.wall = null; },
  home() { const D = this.trying, open = () => { if (D.back) return D.back(); Home.street = true; Market.show(D.id); Home.gacha(); }; if (D.stay) { this.unwall(); this.trying = null; this.lent = D.stay; this.arm(); this.free(); return open(); } this.quit(); Roam.place(D.at); Enter.id = D.at.in; Roam.zone(0); open(); },
  out() { if (!this.on) return; const D = this.trying; this.quit(); Roam.place(D && !D.stay ? D.at : { x: this.DOOR.x + .3, z: this.DOOR.z, yaw: -Math.PI / 2 }); Roam.zone(0); },
  // 射撃場を片づけて、弾と銃を入る前に戻す。別の場所へ移るときや、依頼に出るときにも呼ばれる
  quit() {
    if (!this.on) return; this.unwall(); this.trying = null; this.on = false; this.course = null; G.enemies = this.foes; Aim.t = null; Aim.i = 0; this.g.visible = false; this.veil(true); for (const n of G.nades) G.scene.remove(n.m); G.nades = []; G.fuse = []; Aim.ready(false); this.lent = {}; this.lent0 = null; this.plain = 0; Parts.trial = null; G.input.ads = G.input.fire = false; $('ba').classList.remove('on'); this.arm(); const K = this.kept; for (const k in K.a) if (K.a[k][0] === Hunter.s.equip[k]) { G.gun.w[k].ammo = Math.min(G.gun.w[k].mag, K.a[k][1]); G.gun.w[k].left = Math.min(G.gun.w[k].res, K.a[k][2]); } G.nadeN = K.nade; document.body.classList.remove('ranging'); $('rgh').hidden = true; Roam.armed = null; Roam.show(null); FX.clear(); Dmg.clear();
  },
  // 射撃場にいる間は、下の街を描かない
  veil(on) { for (const c of World.chunks) c.g.visible = false; for (const k in World.prefabs) for (const m of World.prefabs[k].meshes) m.visible = false; World.last = null; if (on) World.cull(G.camera, true); },
  here(p) { return this.on ? this.room ||= { id: 'range', name: '地下射撃場', x: this.X, z: (this.S + this.L) / 2, y0: this.Y, light: this.light } : null; },

  // ---- 銃の貸し出し ----
  // その枠に持つ銃。借りたあとで装備を替えたら、替えたほうを持つ
  gun(k) { const l = this.lent[k], e = Hunter.s.equip[k]; return ITEM[l && l.was === e ? l.id : e]; },
  arm(k = 'w1') { G.gun.load(G.mods); G.gun.reset(); if (k !== 'w1') G.gun.set(k); },
  lend(id) { const k = this.slot, was = Hunter.s.equip[k], own = id === was || GUNS.some(q => q !== k && this.gun(q).id === id && Hunter.s.equip[q] === id); if (own && id !== was) { Sound.play('dry', { vol: .5 }); this.note = `「${ITEM[id].name}」は別の枠に持っている`; return this.draw(); } for (const q of GUNS) if (q !== k && this.lent[q]?.id === id) delete this.lent[q]; if (id === was) delete this.lent[k]; else this.lent[k] = { id, was }; this.arm(k); this.zero(); this.note = id === was ? `自分の「${ITEM[id].name}」に戻した` : `「${ITEM[id].name}」を持った。出るときに返す`; Sound.play('magin', { vol: .7 }); this.draw(); },

  // ---- 進行 ----
  zero() { this.n0 = G.shotsN; this.h0 = G.hits; this.hd = 0; },
  // 認定試験では、改造も強化もしていない店の銃を持つ。終わったら元の銃に戻す
  standard(c) { this.lent0 ||= this.lent; const E = Hunter.s.equip, k = GUNS.find(q => E[q] === c.gun) || GUNS.find(q => ITEM[E[q]].slot === c.kind) || 'w1'; this.lent = E[k] === c.gun ? {} : { [k]: { id: c.gun, was: E[k] } }; this.plain = 1; this.arm(k); },
  free() { if (this.plain) { this.plain = 0; this.lent = this.lent0 || {}; this.lent0 = null; this.arm(); } this.course = null; this.zero(); this.pool.forEach((m, i) => { const [d, x, mv] = [[8, -4.5], [16, 3.6], [28, -2.2], [48, 1.6], [12, 0, 1.6], [22, 0, 2.6]][i]; m.set({ x: this.X + x, z: this.L - d, face: this.bad[i % 3], mv, hp: 90 + 7 * 3 }); }); Aim.ready(false); },
  def(k = this.course) { return COURSES[k] || EXAMS[k]; },
  start(k) { if (Coop.on) { Sound.play('dry', { vol: .5 }); this.tab = 'pal'; return this.draw(); } const c = this.def(k); Home.street = false; Roam.back(); if (c.kind) this.standard(c); this.zero(); for (const m of this.pool) m.off(); this.unwall(); this.trying = null; Object.assign(this, { course: k, t: -3.4, tick3: 4, shown: 0, done: 0, down: 0, pt: 0, pals: 0, wait: 0, fx: null }); Aim.ready(false); G.gun.supply(1); for (const q in G.gun.w) { const w = G.gun.w[q]; w.ammo = w.mag; } G.banner(c.name, `的は${c.n}枚`); this.say(pick(RGSAY.go), 1); },
  // リツは店を開けている間だけ、上から声をかける
  say(t, pr) { if (Folk.open('gunshop')) Radio.push('ritsu', t, pr); },
  spots() { const P = G.player.p, n = (x, z, r) => Math.hypot(P.x - x, P.z - z) < r; if (n(this.X + 6.4, -41.4, 2)) return this.course ? { id: 'rgstop', act: 'rgstop', label: 'この種目をやめる' } : { id: 'rgmenu', act: 'rgmenu', label: '種目と銃を選ぶ' }; if (n(this.X, this.S - .6, 1.7)) return { id: 'rgout', act: 'rgout', label: this.trying ? this.trying.back ? '誂えの棚へ戻る' : 'ガチャへ戻る' : '店へ戻る' }; return this.trying ? { id: 'rgdemo', act: 'rgout', label: this.trying.back ? '誂えの棚へ戻る' : 'ガチャへ戻る' } : null; },
  tick(dt) {
    Enter.tick(dt); Radio.tick(dt); Roam.show(this.spots()); Music.play(this.course ? 'battle' : 'shop'); G.wave = 0; for (const k in G.gun.w) { const w = G.gun.w[k]; w.left = w.res; } G.nadeN = this.course ? 0 : 3; if (this.course) this.run(dt); this.hud();
  },
  run(dt) {
    const c = this.def(); this.t += dt; if (this.t < 0) { const n = Math.ceil(-this.t); if (n < this.tick3 && n < 4) { this.tick3 = n; G.banner(String(n), c.name); Sound.play('blip', { vol: .6 }); } return; } if (this.tick3) { this.tick3 = 0; G.banner('始め!!', c.name); Sound.play('chime', { vol: .5 }); this.zero(); }
    const up = this.pool.filter(m => m.live); if (c.need && (this.pals || this.shown - this.down - up.filter(m => !m.pal).length > c.n - c.need)) return this.finish(); if (this.shown >= c.n) { if (!up.length && (this.wait -= dt) < -1) this.finish(); return; } if ((this.wait -= dt) > 0 || up.length >= c.max) return;
    const m = this.pool.find(m => !m.live && m.k < .05); if (!m) return; const q = this.shown / c.n, pal = c.pal && this.shown > 3 && !this.lastPal && Math.random() < c.pal; this.lastPal = pal; this.wait = c.gap; let x, z; for (let i = 0; i < 12; i++) { x = this.X + rand(-6.4, 6.4); z = this.L - rand(...c.far); if (up.every(o => Math.abs(o.p.x - x) > 1.5)) break; }
    if (c.move) { const s = Math.random() < .5 ? 1 : -1, v = lerp(...c.move, q) * rand(.85, 1.15); m.set({ x: this.X - s * 6.8, z, face: pick(this.bad), hp: c.hp || 1, vx: s * v, life: 13.6 / v }); } else m.set({ x, z, face: pick(pal ? this.good : this.bad), pal, hp: pal ? 1 : c.hp || 1, life: lerp(...c.life, q) }); if (!pal) this.shown++; Sound.play('swap', { vol: .6, pos: m.p, ref: 12, rate: 1.4 });
  },
  // 的が倒れた。part: head 頭、core 中心、body 体
  score(m, part) {
    const p = Math.round({ head: 100, core: 80, body: 60 }[part] + 50 * clamp(1 - m.t / m.life, 0, 1)); this.down++; this.pt += p; if (part === 'head') this.hd++; G.feed(`${{ head: '頭', core: '中心', body: '体' }[part]}　+${p}点`); return p;
  },
  foul() { this.pals++; this.pt = Math.max(0, this.pt - 100); G.feed('客を撃った　-100点'); this.say(pick(RGSAY.pal), 2); Sound.play('dry', { vol: .8 }); },
  acc() { const n = G.shotsN - this.n0; return n ? Math.min(1, (G.hits - this.h0) / n) : 0; },
  rank(k, pt) { return RGRANK.find(r => pt >= r[1] * COURSES[k].n)[0]; },
  hi(k) { return Life.n('rg_' + k); },
  finish() {
    if (this.def().need) return Atelier.graded(this);
    const k = this.course, c = COURSES[k], a = this.acc(), bonus = this.down ? Math.round(a * 20 * c.n) : 0, pt = this.pt + bonus, r = this.rank(k, pt), old = this.hi(k); this.res = { k, pt, r, a, bonus, down: this.down, hd: this.hd, pals: this.pals, old, best: pt > old }; if (pt > old) { Life.s.stat['rg_' + k] = pt; Life.check(); } Hunter.save(); this.free(); this.tab = 'result'; this.open('result'); Sound.play(r === 'S' || pt > old ? 'rare' : 'coin', { vol: .5 }); this.say(pick(RGSAY[r]), 2);
  },
  hud() {
    const n = G.shotsN - this.n0, c = this.def(), t = c?.need ? `<b>認定試験　${c.name}</b><span>的 <i class="num">${Math.min(this.shown, c.n)}/${c.n}</i></span><span>合格まで <i class="num">${Math.max(0, c.need - this.down)}</i> 枚</span>` : c ? `<b>${c.name}</b><span>的 <i class="num">${Math.min(this.shown, c.n)}/${c.n}</i></span><span><i class="num">${this.pt.toLocaleString()}</i> 点</span><span>命中 <i class="num">${Math.round(this.acc() * 100)}%</i></span>` : `<b>${this.trying ? `試し撃ち　${ITEM[this.trying.id].name}` : '自由練習'}</b><span>撃った <i class="num">${n}</i> 発</span><span>命中 <i class="num">${Math.round(this.acc() * 100)}%</i></span><span>頭 <i class="num">${this.hd}</i></span>`; if (t !== this.ht) { this.ht = t; $('rgh').innerHTML = t; } $('rgh').hidden = false;
  },

  // ---- 受付の画面 ----
  open(tab = 'course') { this.tab = tab; this.note = ''; this.slot = G.gun.cur.id; this.kind = G.gun.cur.kind; Home.street = true; this.draw(); G.go('range'); Sound.ui('uiGo'); },
  draw() {
    const T = this.tab, b = $('rgbox'), y = b.querySelector('.rgguns')?.scrollTop || 0; $('rgtabs').innerHTML = [['course', '種目'], ['gun', '銃を借りる'], ['mod', '改造を試す'], ['pal', '友達と']].map(([k, n]) => `<button data-t="${k}" aria-pressed="${k === T}">${n}</button>`).join(''); b.className = 'rg-' + T; if (T === 'pal') return Coop.page(b); if (T === 'mod') return Parts.draw();
    if (T === 'result' && this.res.exam) return Atelier.result(b, this.res); if (T === 'result') { const q = this.res, c = COURSES[q.k]; b.innerHTML = `<div class="rgr r${q.r}"><small>${c.en}</small><b class="num">${q.r}</b><span>${c.name}</span></div><div class="rgs"><p class="big"><i class="num">${q.pt.toLocaleString()}</i>点${q.best ? '<em>自己最高</em>' : q.old ? `<small>最高 ${q.old.toLocaleString()}点</small>` : ''}</p><dl><div><dt>倒した的</dt><dd class="num">${q.down}/${c.n}</dd></div><div><dt>頭</dt><dd class="num">${q.hd}</dd></div><div><dt>命中率</dt><dd class="num">${Math.round(q.a * 100)}%<small>+${q.bonus}点</small></dd></div>${c.pal ? `<div><dt>撃った客</dt><dd class="num">${q.pals}</dd></div>` : ''}</dl><p class="nx">${this.next(q)}</p><div class="row"><button class="go" data-c="${q.k}">もう一度</button><button data-c="menu">ほかの種目</button></div></div>`; return; }
    if (T === 'course') { b.innerHTML = Object.entries(COURSES).map(([k, c]) => { const h = this.hi(k); return `<article><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${c.ic}"/></svg><h3><small>${c.en}</small>${c.name}</h3><p>${c.text}</p><div class="hi">${h ? `<b class="num r${this.rank(k, h)}">${this.rank(k, h)}</b><span>最高 <i class="num">${h.toLocaleString()}</i> 点</span>` : `<span>まだ記録なし　的${c.n}枚</span>`}</div><button class="go" data-c="${k}">始める</button></article>`; }).join('') + '<p class="ft0">弾もグレネードも使い放題で、代金はかからない。賞金は出ない。早く、頭や中心に当てるほど高得点。</p>'; return; }
    const L = ITEMS.filter(i => i.slot === this.kind); b.innerHTML = `<div class="rgslots">${GUNS.map((k, i) => { const it = this.gun(k), on = k === this.slot; return `<button data-s="${k}" aria-pressed="${on}"><small>武器${i + 1}${it.id !== Hunter.s.equip[k] ? '　借り物' : ''}</small>${it.name}</button>`; }).join('')}<p role="status">${this.note || '替えたい枠を選んでから、銃を選ぶ。まだ持っていない銃も撃てる。'}</p></div><div class="rgkinds">${Object.keys(KINDS).map(k => `<button data-k="${k}" aria-pressed="${k === this.kind}" style="--k:${KLOOK[k][0]}">${kindIcon(k)}${KINDS[k]}</button>`).join('')}</div><div class="rgguns">${L.map(i => { const on = this.gun(this.slot).id === i.id; return `<button data-g="${i.id}" class="s${i.star}" ${on ? 'disabled' : ''}>${Thumb.lazy(i)}<b>${i.name}</b><small>${i.star ? '★' + i.star : 'はじめの銃'}　${on ? '持っている枠' : Hunter.s.owned[i.id] ? '自分の銃' : '貸し出し'}</small></button>`; }).join('')}</div>`; b.querySelector('.rgguns').scrollTop = y;
  },
  next(q) { const i = RGRANK.findIndex(r => r[0] === q.r); if (!i) return '最高の段位。あとは自分の記録との勝負。'; return `${RGRANK[i - 1][0]} まであと ${(RGRANK[i - 1][1] * COURSES[q.k].n - q.pt).toLocaleString()}点`; },
  click(e) { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (Coop.click(d) || Parts.click(b)) return; if (d.fg) return Atelier.back(d.fg); if (d.c === 'menu') { this.tab = 'course'; Sound.ui('uiTab'); this.draw(); } else if (d.c) this.start(d.c); else if (d.s) { this.slot = d.s; this.kind = this.gun(d.s).slot; this.note = ''; Sound.ui('uiTap'); this.draw(); } else if (d.k) { this.kind = d.k; $('rgbox').querySelector('.rgguns').scrollTop = 0; Sound.ui('uiTap'); this.draw(); } else if (d.g) this.lend(d.g); },
};
// 的。敵と同じ名前の値を持ち、照準、弾、爆発の処理から敵と同じように扱われる
class Mark {
  constructor(g) {
    this.mark = true; this.calm = true; this.see = false; this.shown = 0; this.shp = 0; this.T = { id: 'mark', name: '的' }; this.live = false; this.k = 0; this.p = new V3(); this.headP = new V3(); this.chestP = new V3(); this.hipP = new V3(); this.eye = this.headP;
    this.line = { visible: false, geometry: null }; this.mesh = { geometry: null }; this.tip = { visible: false, material: { map: null, opacity: 0 }, position: new V3(), scale: new V3() }; // 敵の輪郭と目印は出さない
    this.root = new THREE.Group(); this.arm = new THREE.Group(); const b = new Builder(), k = 0x8a8a98; b.add('metal', Box(.5, .1, .34), xf(0, .05, 0), 0x3a3844); this.root.add(b.group(World.mats, 1)); const s = new Builder(); s.add('metal', Box(.05, 1.3, .03), xf(0, .7, -.03), k); s.add('metal', Box(.36, .05, .03), xf(0, 1.1, -.03), k); this.arm.add(s.group(World.mats, 1)); this.card = new THREE.Mesh(new THREE.PlaneGeometry(.85, 1.7).translate(0, .93, 0), Range.bad[0]); this.card.castShadow = true; this.arm.add(this.card); this.arm.position.y = .05; this.root.add(this.arm); this.root.visible = false; g.add(this.root);
  }
  get alive() { return this.live && this.k > .7; }
  get vis() { return this.sight && !this.pal; } set vis(v) { this.sight = v; } // 客には照準アシストを効かせない
  set(o) { Object.assign(this, { pal: false, vx: 0, mv: 0, life: 0, t: 0, n: 0, rest: 0, sight: false, ox: 0, oz: 0, tug: 0 }, o); this.x0 = o.x; this.maxHp = o.hp; this.p.set(o.x, Range.Y, o.z); this.card.material = o.face; this.live = true; this.root.visible = true; this.pose(); }
  off() { this.live = false; this.rest = 0; }
  pose() { const p = this.p, a = (1 - this.k) * -1.5; this.root.position.copy(p); this.arm.rotation.x = a; const at = (v, y) => v.set(p.x, p.y + .05 + y * Math.cos(a), p.z + y * Math.sin(a)); at(this.headP, 1.55); at(this.chestP, .97); at(this.hipP, .6); }
  update(dt) {
    if (!this.root.visible) return; this.k = this.live ? Math.min(1, this.k + dt * 6) : Math.max(0, this.k - dt * 5); this.t += dt; this.p.x -= this.ox; this.p.z -= this.oz; if ((this.tug -= dt) < 0) { this.ox = damp(this.ox, 0, 3, dt); this.oz = damp(this.oz, 0, 3, dt); } if (this.vx) { this.p.x += this.vx * dt; } else if (this.mv) this.p.x = this.x0 + Math.sin((this.mt = (this.mt || 0) + dt * this.mv / 5.5)) * 5.5; this.p.x += this.ox; this.p.z += this.oz;
    if (this.live && this.life && this.t > this.life) this.off(); if (!this.live && this.k <= 0) { if (this.rest > 0 && (this.rest -= dt) <= 0) { this.live = true; this.hp = this.maxHp; this.n = 0; } else if (!this.rest) this.root.visible = false; } this.pose();
  }
  // 弾の判定。的の面と交わる点が、頭、中心、体のどこかを見る
  hit(o, d, max) { if (!this.alive || Math.abs(d.z) < 1e-4) return null; const t = (this.p.z - o.z) / d.z; if (t <= 0 || t >= max) return null; const x = o.x + d.x * t - this.p.x, y = o.y + d.y * t - this.p.y - .13; if (Math.hypot(x, y - 1.46) < .2) this.zone = 'head'; else if (y > .02 && y < 1.28 && Math.abs(x) < (y > 1.1 ? .24 : .31)) this.zone = Math.hypot(x, y - .88) < .15 ? 'core' : 'body'; else return null; return { t, part: this.zone === 'head' ? 'head' : 'body' }; }
  take(n, part, kind) {
    if (!this.alive) return; const z = part === 'head' ? 'head' : kind && this.zone === 'core' ? 'core' : 'body', hd = z === 'head', X = Range.def(); if (X?.need && !this.pal && (kind !== X.kind || X.head && !hd)) return Dmg.hit(this, n, { guard: true, kind }); /* 試験では、試験の銃と決められた所だけが効く */ this.hp -= n; this.n++; const dead = this.hp <= 0, m = $('hitm'); m.className = ''; void m.offsetWidth; m.className = dead ? 'kill' : 'on'; if (G.time !== G.hitS || dead) { G.hitS = G.time; Sound.play(dead ? 'mark2' : 'mark', { vol: .55 }); Sound.play('stone', { vol: .6, pos: this.p, ref: 14, rate: hd ? 1.9 : 1.5 }); }
    if (X?.need && !this.pal && !dead) return Dmg.hit(this, n, { kind });
    if (Range.course) { if (this.pal) { Dmg.hit(this, 100, { guard: true, kind }); this.off(); return Range.foul(); } const s = Range.score(this, z); Dmg.hit(this, s, { head: hd, kind }); return this.off(); }
    Coop.mark(this, n, dead); Dmg.hit(this, n, { head: hd, kill: dead, kind }); if (hd) Range.hd++; if (dead) { G.feed(`${Math.round(Range.L - this.p.z)}m　${this.n}回当てて倒した`); this.live = false; this.rest = 1.6; Star.kill(this); }
  }
  // 渦に引かれて、台ごとずれる。しばらくすると元の位置へ戻る
  tow(x, z) { this.ox += x; this.oz += z; this.p.x += x; this.p.z += z; this.tug = 1.2; this.pose(); }
}
Object.assign(Roam.DO, { rgin: () => Range.enter(), rgout: () => Range.leave(), rgmenu: () => Range.open(), rgstop: () => { Range.free(); G.feed('種目をやめた'); } });
Object.assign(Roam.ACT, { rgin: COURSES.far.ic, rgmenu: 'M5 5h14v14H5zM8 9h8M8 12h8M8 15h5', rgout: Roam.ACT.quit, rgstop: Roam.ACT.quit });
TALK.ritsu.nodes.hub.ch.splice(1, 0, ['射撃場を使いたい', null, { do: () => Talk.end(() => Range.come()), tag: '地下' }]);
SHOPS.gunshop.links.push(['地下射撃場へ', () => { Shop.via = null; Range.come(); }]);
Enter.BELL.range = 'creak'; Enter.HI.range = ['弾は使い放題。右の受付で、種目と銃を選べる。'];
FEATS.push({ id: 'rng', name: '的紙の穴', text: '射撃場の3種目すべてで A 以上を取る', f: () => Object.keys(COURSES).filter(k => Range.hi(k) && 'SA'.includes(Range.rank(k, Range.hi(k)))).length, n: 3 });
MSGS.push({ id: 'a18', from: 'ritsu', t: ['店の地下、射撃場にした。弾代はいらない。', 'smile|まだ持ってない銃も貸すよ。的の似顔絵が誰かは、聞かないこと。'], g: ['map', 'central', '中央繁華街を見る'] });

// 極光市中央駅の各階の内装。近づくと、近い区画から順に組み立てる（Term.stream）
// 店の区画は tshops.js、階の骨組みは terminal.js
Object.assign(Term, {
  plan: [], seats: [], posts: [], clerks: {}, shopsAt: {},
  shopName(k) { return { store: 'LUMI MART', bakery: '麦ノ音', burger: 'COMET BURGER', kissa: '珈琲 地下水脈', goods: 'いろは雑貨', super: 'フレッシュ極光', mode: 'VEIL & LINE', gadget: 'PULSE ELECTRONICS', cafe4: 'CAFÉ HALO', resto4: '洋食 銀の匙', living: '暮らしの器 ツムギ', book: '頁堂書店', game: 'GAME GALAXY', grand: '天蓋 TENGAI', lounge: 'ラウンジ 薄明', sky: '空中喫茶 ソラノマ', event: '極光ホール' }[k]; },
  zone(id, fl, x, z, r, fn, o) { this.plan.push({ id, fl, x, z, r, fn, o }); },
  make(q) { q.done = 1; this.part(q.id, q.fl, { x: q.x, z: q.z, r: q.r, ...q.o }); q.fn.call(this); this.finish(this.cur); },
  // 1フレームに1区画。駅へ直接着いたときは、暗転のあいだに全部作る
  stream(all) { const P = G.player.p; if (P.x < 215 && !all) return; for (;;) { let b = null, d = 1e9; for (const q of this.plan) if (!q.done) { const e = Math.hypot(q.x - P.x, q.z - P.z) + (q.fl === this.at() ? -40 : 0); if (e < d) { d = e; b = q; } } if (!b) { this.ready = true; return; } if (!all && d > 170) return; this.make(b); if (!all) return; } },
  // 手前の階と、吹き抜けごしに見える階だけを描く
  SEE: { b: ['b'], g: ['g', 'c', 'p', 's', 'o'], p: ['p', 'c', 'g'], c: ['c', 's', 'p', 'o', 'g'], s: ['s', 'c', 'o', 'g'], o: ['o', 's', 'c'] },
  cull(cam) { const c = cam.position, fl = this.fl, S = this.SEE[fl], dx = Math.max(0, 278 - c.x, c.x - 442), dz = Math.max(0, c.z + 118); for (const p of this.parts) { if (!p.g) continue; if (p.shell) { p.g.visible = p.id === 'plaza' ? dx < 60 && fl !== 'b' : p.id === 'track' ? dx < 90 : dx < 190 && fl !== 'b'; continue; } const d = Math.hypot(p.x - c.x, p.z - c.z), same = p.fl === fl; p.g.visible = same ? d < (p.r || 60) + 14 : fl ? S.includes(p.fl) && d < (p.o2 || 0) : dz < 24 && dx < 30 && !!p.o2 && d < p.o2; } },

  // 入口の辺から見た座標（a: 横、b: 奥）。City.frame と同じ考え方で、階の高さを持つ
  frame(y, x0, z0, x1, z1, side, id) {
    const T = this, q = { s: 0, e: 1, n: 2, w: 3 }[side], ry = [0, Math.PI / 2, Math.PI, -Math.PI / 2][q], s = [0, 1, 0, -1][q], c = [1, 0, -1, 0][q], X = q % 2, w = X ? z1 - z0 : x1 - x0, d = X ? x1 - x0 : z1 - z0, ox = (x0 + x1) / 2 + s * d / 2, oz = (z0 + z1) / 2 + c * d / 2, at = (a, b) => [ox + a * c - b * s, oz - a * s - b * c], D4 = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    const L = {
      x0, z0, x1, z1, w, d, y, q, ry, at, id, r: seeded((x0 * 31 + z0 * 7 + y * 3) | 0), yaw: k => ry + k * Math.PI / 2,
      B(m, a, h0, b, W, h, D, k, sol) { const [x, z] = at(a, b); T.B(m, x, y + h0, z, X ? D : W, h, X ? W : D, k, sol); },
      add(m, g, a, h, b, k, rx = 0, r = 0, rz = 0) { const [x, z] = at(a, b); T.add(m, g, xf(x, y + h, z, 0, ry).multiply(xf(0, 0, 0, rx, r, rz)), 0, 0, k); },
      sign(a, h, b, k, W, H, i) { const [x, z] = at(a, b); T.sign(x, y + h, z, ry + k * Math.PI / 2, W, H, i); }, ad(a, h, b, k, W, H, i) { const [x, z] = at(a, b); T.ad(x, y + h, z, ry + k * Math.PI / 2, W, H, i); },
      glow(a, b, W, D, k) { const [x, z] = at(a, b); T.glow(x, y, z, X ? D : W, X ? W : D, k); }, glass(a, h0, b, W, h, D, sol) { const [x, z] = at(a, b); T.glass(x, y + h0, z, X ? D : W, h, X ? W : D, sol); },
      sol(a, h0, b, W, h, D) { const [x, z] = at(a, b), i = X ? D : W, j = X ? W : D; T.sol(x - i / 2, y + h0, z - j / 2, x + i / 2, y + h0 + h, z + j / 2, 0, 'wood'); },
      // 客席。NPC も主人公もここへ座る
      seat(a, b, k, h = .46) { const [x, z] = at(a, b); T.seats.push({ x, y, z, yaw: ry + k * Math.PI / 2, h, id }); }, post(a, b, k, post = 'idle') { const [x, z] = at(a, b); T.posts.push({ x, y, z, yaw: ry + k * Math.PI / 2, post, id }); },
      clerk(a, b, k) { const [x, z] = at(a, b); T.clerks[id] = { x, y, z, yaw: ry + k * Math.PI / 2 }; }, spot(act, a, b, label, r = 1.7, sid) { const [x, z] = at(a, b), i = sid || 'ts_' + id; City.spot(i, x, z, label, act, y, r); SPOTS[SPOTS.length - 1].shop = id; },
      // ---- 家具 ----
      table(a, b, W = 1.1, D = .75, k = 0x7a543c, h = .74) { L.B('wood', a, h - .05, b, W, .05, D, k); L.B('metal', a, .03, b, .08, h - .08, .08, 0x2a3040); L.B('metal', a, 0, b, W * .5, .03, D * .5, 0x2a3040); L.sol(a, 0, b, W, h, D); },
      round(a, b, R = .42, k = 0xf0ece4, h = .74) { L.add('wood', Cyl(R, R, .05, 20), a, h - .025, b, k); L.add('metal', Cyl(.04, .04, h - .06, 8), a, h / 2, b, 0xc2cad8); L.add('metal', Cyl(R * .55, R * .6, .03, 16), a, .02, b, 0xc2cad8); L.sol(a, 0, b, R * 1.5, h, R * 1.5); },
      chair(a, b, k, c = 0x3a4a68, leg = 0x2a3040) { const [u, v] = [[0, -1], [1, 0], [0, 1], [-1, 0]][k]; L.B('cloth', a, .4, b, .44, .07, .44, c); L.B('cloth', a - u * .2, .5, b - v * .2, u ? .05 : .42, .42, u ? .42 : .05, c); for (const e of [-.18, .18]) for (const f of [-.18, .18]) L.B('metal', a + e, 0, b + f, .03, .4, .03, leg); L.seat(a, b, k); },
      stool(a, b, c = 0xb03040, h = .7, k = 2) { L.add('cloth', Cyl(.18, .18, .07, 14), a, h, b, c); L.add('metal', Cyl(.025, .025, h, 6), a, h / 2, b, 0xc2cad8); L.add('metal', Cyl(.16, .18, .03, 14), a, .02, b, 0xc2cad8); L.seat(a, b, k, h); },
      sofa(a, b, k, W = 2, c = 0x7a2c40, h = .42) { const [u, v] = [[0, -1], [1, 0], [0, 1], [-1, 0]][k], P = (o, t, y0, l, hh, dd, kk, sol) => L.B('cloth', a + (u ? u * t : o), y0, b + (u ? o : v * t), u ? dd : l, hh, u ? l : dd, kk, sol), hi = new THREE.Color(c).multiplyScalar(1.22).getHex(); P(0, 0, .06, W, h - .08, .82, c, 1); P(0, -.33, h, W, .42, .18, c, 1); for (const e of [-1, 1]) P(e * (W / 2 - .07), .02, h, .15, .18, .78, c); const n = Math.max(1, Math.round((W - .3) / .75)), l = (W - .32) / n; for (let i = 0; i < n; i++) { const o = -W / 2 + .16 + (i + .5) * l; P(o, .06, h - .02, l - .03, .09, .6, hi); L.seat(a + (u ? u * .1 : o), b + (u ? o : v * .1), k, h + .05); } },
      bench(a, b, k, W = 1.8, c = 0x9a7355) { const u = k % 2; L.B('wood', a, .4, b, u ? .46 : W, .07, u ? W : .46, c); for (const e of [-1, 1]) L.B('metal', a + (u ? 0 : e * (W / 2 - .2)), 0, b + (u ? e * (W / 2 - .2) : 0), u ? .4 : .07, .4, u ? .07 : .4, 0xc2cad8); L.sol(a, 0, b, u ? .46 : W, .47, u ? W : .46); const n = Math.floor(W / .62); for (let i = 0; i < n; i++) { const o = -W / 2 + (i + .5) * W / n; L.seat(a + (u ? 0 : o), b + (u ? o : 0), k, .47); } },
      counter(a, b, W, D, c, top = 0xf4f6fa, h = 1, line = 0x48dcf0) { L.B('wood', a, 0, b, W, h - .06, D, c, 1); L.B('metal', a, h - .06, b, W + .08, .06, D + .1, top); if (line) { const hw = W > D; L.B('lit', a + (hw ? 0 : -(D * 0)), .1, b - (hw ? D / 2 + .012 : 0), hw ? W * .96 : W + .024, .03, hw ? .02 : D * .96, line); } },
      reg(a, h, b, k = 0) { const [u, v] = [[0, -1], [1, 0], [0, 1], [-1, 0]][k]; L.B('metal', a, h, b, .34, .12, .34, 0x2a3040); L.B('metal', a, h + .12, b, u ? .05 : .36, .26, u ? .36 : .05, 0x2a3040); L.B('lit', a - u * .035, h + .15, b - v * .035, u ? .01 : .3, .2, u ? .3 : .01, 0x60c8e0); },
      // 棚。pal: 品物の色、k: 奥行きの向き（0 なら横に長い）
      shelf(a, b, k, W, h, c, pal, o = {}) { const u = k % 2, r = L.r, P = (q, y0, l, t, dd, kk, m = 'wood') => L.B(m, a + (u ? 0 : q), y0, b + (u ? q : 0), u ? dd : l, t, u ? l : dd, kk), D = o.d || .42, st = o.st || .42; for (const e of [-1, 1]) P(e * (W / 2 - .02), 0, .05, h, D, c, o.m); if (o.back) L.B(o.m || 'wood', a + (u ? D / 2 * (o.back) : 0), 0, b + (u ? 0 : D / 2 * o.back), u ? .03 : W, h, u ? W : .03, c); for (let y1 = .1; y1 < h; y1 += st) { P(0, y1, W, .03, D, c, o.m); if (o.lit) P(0, y1 + st - .03, W * .94, .015, .03, o.lit, 'lit'); if (y1 < h - .2) for (let q = -W / 2 + .14; q < W / 2 - .1; q += (o.gw || .17) + r() * .05) if (r() < .9) { const g = Math.min(st - .1, (o.gh || .14) + r() * .14); P(q, y1 + .03, (o.bw || .12) + r() * .03, g, D * .5 + r() * D * .3, pick2(r, pal), o.gm || 'cloth'); } } L.sol(a, 0, b, u ? D : W, h, u ? W : D); },
      lamp(a, h, b, c = 0xffd8a0, R = .2, sh = 0x2a3040, top = 0) { L.add('metal', Cyl(.01, .01, (top || L.h) - h, 5), a, (h + (top || L.h)) / 2, b, 0x2a3040); if (sh !== null) L.add('metal', new THREE.ConeGeometry(R * 1.2, R, 16, 1, true), a, h + .08, b, sh); L.add('lit', new THREE.SphereGeometry(R * .42, 9, 7), a, h, b, c); L.glow(a, b, 2.8, 2.8, new THREE.Color(c).multiplyScalar(.22)); },
      globe(a, h, b, R = .2, c = 0xffe8c8) { L.add('metal', Cyl(.01, .01, L.h - h, 5), a, (h + L.h) / 2, b, 0xc8a050); L.add('lit', new THREE.SphereGeometry(R, 12, 9), a, h, b, new THREE.Color(c).multiplyScalar(.62)); },
      plant(a, b, h = 1, c = 0xf0f2f6) { L.add('concrete', Cyl(.24, .17, .42, 12), a, .21, b, c); const r = L.r; for (let i = 0; i < 13; i++) { const t = i * 2.4, l = .25 + r() * .3; L.add('cloth', new THREE.ConeGeometry(.07, .55 + r() * .4 * h, 4), a + Math.sin(t) * l * .5, .42 + .35 * h + r() * .15, b + Math.cos(t) * l * .5, pick2(r, [0x3f8a56, 0x2f7048, 0x5aa85e]), Math.cos(t) * .6, 0, -Math.sin(t) * .6); } L.sol(a, 0, b, .4, .9, .4); },
      book(a, h, b, k, n, W, pal) { const u = k % 2; for (let i = 0; i < n; i++) L.B('cloth', a + (u ? 0 : -W / 2 + (i + .5) * W / n), h, b + (u ? -W / 2 + (i + .5) * W / n : 0), u ? .2 : W / n * .9, .02, u ? W / n * .9 : .26, pick2(L.r, pal)); },
      cup(a, h, b, c = 0xffffff) { L.add('metal', Cyl(.04, .03, .08, 10), a, h + .04, b, c); }, plate(a, h, b, c, R = .13) { L.add('metal', Cyl(R, R * .7, .025, 16), a, h + .012, b, 0xffffff); L.add('cloth', new THREE.SphereGeometry(R * .6, 9, 6), a, h + .03, b, c, 0, 0, 0); },
      frameP(a, h, b, k, W, H, bg, fg) { const u = k % 2, o = [[0, -1], [1, 0], [0, 1], [-1, 0]][k]; L.B('metal', a, h, b, u ? .04 : W, H, u ? W : .04, 0x2a3040); L.B('cloth', a + o[0] * .025, h + .04, b + o[1] * .025, u ? .01 : W - .08, H - .08, u ? W - .08 : .01, bg); L.B('cloth', a + o[0] * .035, h + H * .3, b + o[1] * .035, u ? .01 : W * .5, H * .4, u ? W * .5 : .01, fg); },
    }; return L;
  },
  // 店を1軒予約する。o: wall, floor, floorM, ceil, h（天井）, door（幅）, da（入口の位置）, sign, sw, lit（縁の光）, k（灯りの色）, open（前面を全部開ける）
  shop(id, fl, x0, z0, x1, z1, side, o, fn) {
    const y = this.Y[fl], T = this, P = { id: 't_' + id, shop: id, name: o.name, fl, x: (x0 + x1) / 2, z: (z0 + z1) / 2, x0, z0, x1, z1, y0: y - .3, y1: y + 4.4, light: o.light || 0xfff0dc, hide: true, term: true }; PLACES.push(P); const L0 = this.frame(y, x0, z0, x1, z1, side, id); P.door = L0.at(o.da || 0, -1.3); P.inn = L0.at(o.da || 0, 1.4); P.face = L0.ry; this.shopsAt[id] = P; P.sg = o.sign || id; P.ic = o.ic;
    this.zone('sh_' + id, fl, P.x, P.z, 34, () => {
      const L = T.frame(y, x0, z0, x1, z1, side, id), h = L.h = o.h || 3.9, w = L.w, d = L.d, H = fl === 'b' ? 4.6 : fl === 's' ? 5.8 : h, dw = o.door || 3, da = o.da || 0, W = o.wall ?? 0xf0f2f6, out = o.out ?? W;
      L.B(o.floorM || 'marble', 0, .005, d / 2, w - .1, .03, d - .1, o.floor ?? 0xf0f0f4); if (o.ceil !== 0) { L.B('metal', 0, h, d / 2, w - .1, .08, d, o.ceil ?? 0xe8eaf0); if (H > h + .1) L.B('metal', 0, h, .1, w, H - h, .2, out); }
      for (const s of [-1, 1]) L.B(o.wm || 'metal', s * (w / 2 - .06), 0, d / 2, .12, H, d, W, 1); L.B(o.wm || 'metal', 0, 0, d - .06, w, H, .12, o.back ?? W, 1);
      // 前面：入口の両わきに飾り窓
      const full = o.open; for (const [a, b] of full ? [] : [[-w / 2, da - dw / 2], [da + dw / 2, w / 2]]) { const m = (a + b) / 2, l = b - a; if (l < .2) continue; if (o.front === 'wall') L.B(o.wm || 'metal', m, 0, .08, l, h, .16, out, 1); else { L.B(o.wm || 'metal', m, 0, .1, l, .42, .2, out, 1); L.glass(m, .42, .1, l, 2.5, .03, 1); L.B('metal', m, 2.92, .1, l, .08, .18, o.trim ?? 0x2a3040); for (const e of [a + .05, b - .05]) L.B('metal', e, 0, .1, .1, 3, .2, o.trim ?? 0x2a3040); } }
      if (!full) { L.B('metal', 0, 3, .1, w, h - 3, .22, out); L.sol(0, 3, .1, w, H - 3, .2); if (o.lit) { L.B('lit', 0, 2.98, -.03, w, .04, .03, o.lit); } }
      const sw = o.sw || Math.min(6, w * .5); if (o.sign !== 0) { L.sign(o.sa || 0, full ? h - .1 : (3 + Math.min(H, h + .6)) / 2, full ? .05 : -.06, 0, sw, sw / 5.2, P.sg); L.glow(da, -1, dw + 1.6, 3, o.gl ?? 0x2a3a40); }
      fn.call(T, L, L.r);
    }, { k: o.k || (fl === 'b' ? [.95, .97, 1.03] : null), o2: o.o2 ?? (fl === 'b' ? 0 : 30) });
  },
});
// 発車案内。1枚の絵を何か所にも映す
Term.Board = {
  init() { this.c = document.createElement('canvas'); this.c.width = 1024; this.c.height = 512; this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4; this.m = new THREE.MeshBasicMaterial({ map: this.t }); this.draw(); },
  // line: 0 全部、1〜3 その路線だけ。place: 下半分を時計に使う
  put(x, y, z, ry, w, h, back) { const g = new THREE.PlaneGeometry(w, h); for (const s of back ? [0, 1] : [0]) { const m = new THREE.Mesh(g, this.m); m.position.set(x + Math.sin(ry + s * Math.PI) * .09, y, z + Math.cos(ry + s * Math.PI) * .09); m.rotation.y = ry + s * Math.PI; m.updateMatrix(); m.matrixAutoUpdate = false; (Term.cur.extra ||= []).push(m); } Term.add('metal', Box(w + .16, h + .16, .14), x, y, z, 0x141a28, 0, ry); },
  draw() {
    const g = this.c.getContext('2d'), F = '"Hiragino Sans","Noto Sans CJK JP","Yu Gothic",sans-serif', R = this.rows?.() || []; g.fillStyle = '#080e1e'; g.fillRect(0, 0, 1024, 512); g.fillStyle = '#142448'; g.fillRect(0, 0, 1024, 78); g.fillStyle = '#eaf6ff'; g.font = `900 40px ${F}`; g.textBaseline = 'middle'; g.fillText('発車案内', 26, 40); g.font = `700 24px ${F}`; g.fillStyle = '#7ff0ff'; g.fillText('DEPARTURES', 210, 42); g.fillStyle = '#fff'; g.font = `900 48px ${F}`; g.textAlign = 'right'; g.fillText(Hunter.s ? Life.clock() : '16:40', 1000, 42); g.textAlign = 'left';
    R.slice(0, 6).forEach((r, i) => { const y = 114 + i * 70; if (i % 2) { g.fillStyle = 'rgba(80,140,220,.1)'; g.fillRect(0, y - 34, 1024, 70); } g.fillStyle = r.col; g.fillRect(24, y - 24, 128, 48); g.fillStyle = '#0a1020'; g.font = `900 26px ${F}`; g.textAlign = 'center'; g.fillText(r.line, 88, y + 1); g.textAlign = 'left'; g.fillStyle = '#ffd070'; g.font = `900 38px ${F}`; g.fillText(r.time, 180, y); g.fillStyle = '#fff'; g.font = `900 34px ${F}`; g.fillText(r.to, 310, y, 380); g.fillStyle = '#9fc4e8'; g.font = `700 26px ${F}`; g.fillText(r.no, 710, y); g.fillStyle = r.hot ? '#ff8a5a' : '#80f0b8'; g.fillText(r.st, 830, y, 180); }); this.t.needsUpdate = true;
  },
};
{ const f = Term.finish; Term.finish = function (p) { f.call(this, p); for (const m of p.extra || []) p.g.add(m); p.extra = null; return p; }; }

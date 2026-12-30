// 極光市中央駅の各階の内装。近づくと、近い区画から順に組み立てる（Term.stream）
// 店の区画は tshops.js、階の骨組みは terminal.js
Object.assign(Term, {
  plan: [], seats: [], posts: [], clerks: {}, shopsAt: {},
  shopName(k) { return { store: 'LUMI MART', bakery: '麦ノ音', burger: 'COMET BURGER', kissa: '珈琲 地下水脈', goods: 'いろは雑貨', super: 'フレッシュ極光', mode: 'VEIL & LINE', gadget: 'PULSE ELECTRONICS', cafe4: 'CAFÉ HALO', resto4: '洋食 銀の匙', living: '暮らしの器 ツムギ', book: '頁堂書店', game: 'GAME GALAXY', grand: '天蓋 TENGAI', lounge: 'ラウンジ 薄明', sky: '空中喫茶 ソラノマ', event: '極光ホール' }[k]; },
  // o.join: 同じ名前の区画へ足して、1つの形にまとめる（材質ごとに1回で描ける）
  zone(id, fl, x, z, r, fn, o = {}) { const j = o.join; let q = j && this.plan.find(e => e.id === j); if (!q) this.plan.push(q = { id: j || id, fl, x: j ? 360 : x, z: j ? -186 : z, r, o, L: [], i: 0 }); q.L.push([fl, fn, o]); },
  // 1回に1つずつ足し、全部そろったら街へ置く
  make(q, all) { if (!q.p) q.p = this.part(q.id, q.fl, { x: q.x, z: q.z, r: q.r, ...q.o, join: null }); this.cur = q.p; do { const [fl, fn, o] = q.L[q.i++]; q.p.k = this.tint(fl, o); fn.call(this); } while (all && q.i < q.L.length); if (q.i >= q.L.length) { q.done = 1; this.finish(q.p); q.p = q.L = null; } },
  // 1フレームに1区画。駅へ直接着いたときは、暗転のあいだに全部作る
  stream(all) { const P = G.player.p; if (P.x < 215 && !all) return; for (;;) { let b = null, d = 1e9; for (const q of this.plan) if (!q.done) { const e = Math.hypot(q.x - P.x, q.z - P.z) + (q.fl === this.at() ? -40 : 0); if (e < d) { d = e; b = q; } } if (!b) { this.ready = true; return; } if (!all && d > 170) return; this.make(b, all); if (!all) return; } },
  // 描くのは、いま見えるものだけ。視野の外、別の階の中身、遠い店の中は描かない
  // shell: 骨組みと外観、front: 店の正面、inn: 店の中身、ほか: 階ごとの共用部（o2: ほかの階から見える距離）
  cull(cam) {
    const c = cam.position, fl = this.fl, R = this._fr ||= new THREE.Frustum(), M = this._fm ||= new THREE.Matrix4(); cam.updateMatrixWorld(); R.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, M.copy(cam.matrixWorld).invert())); const dx = Math.max(0, 278 - c.x, c.x - 442), dz = Math.max(0, c.z + 118), un = fl === 'b' || c.y < -1.5, out = !fl || fl === 'g';
    for (const p of this.parts) {
      if (!p.g) continue; let v; const d = Math.hypot(Math.max(0, p.bb.min.x - c.x, c.x - p.bb.max.x), Math.max(0, p.bb.min.z - c.z, c.z - p.bb.max.z)); if (p.fl === 'b') v = un && d < (p.inn ? 26 : 60); else if (un) v = p.id === 'hall'; else if (p.id === 'plaza') v = dx < 60; else if (p.id === 'track') v = !out; else if (p.shell) v = dx < 190;
      else if (p.inn) v = p.fl === fl ? d < 20 : 0; else if (p.front) v = out ? p.fl === 'c' && dz < 6 && dx < 20 : 1; else if (out) v = !!p.o2 && dz < 24 && dx < 30 && d < p.o2 - 20; else v = p.fl === fl ? d < 60 : !!p.o2 && d < p.o2 - 24;
      p.g.visible = !!v && R.intersectsBox(p.bb); if (p.id === 'com' && p.ex) for (const m of p.ex) m.visible = !out || dz < 14;
    }
    if (out) for (const k in this.trains || {}) this.trains[k].g.visible = false;
    // 扉は遠いと細い枠しか見えないので描かない
    for (const d of World.doors) if (d.term && d.g.visible) d.g.visible = !un && Math.hypot(d.x - c.x, d.z - c.z) < (out ? 46 : 30);
    // 駅の中から見える街は、正面のガラスの向こうと、屋根より高い建物だけ
    const { X0, X1, Z1 } = this, on = !out && c.x > X0 && c.x < X1 && c.z < Z1; if (!on && !this._ci) return; if (on !== this._ci) for (const k in World.prefabs) for (const m of World.prefabs[k].meshes) { m.sh ??= m.castShadow; m.castShadow = m.sh && !on; if (!on) m.visible = m.count > 0; } this._ci = on; if (on) { const F = this._ff ||= new THREE.Box3(new THREE.Vector3(X0, 0, Z1), new THREE.Vector3(X1, 27, Z1 + 1)), v = !un && R.intersectsBox(F); for (const k in World.prefabs) for (const m of World.prefabs[k].meshes) m.visible = v && m.count > 0; } const B = this._cb ||= new THREE.Box3(), a0 = on && !un ? Math.atan2(X0 - c.x, Z1 - c.z) : 0, a1 = on && !un ? Math.atan2(X1 - c.x, Z1 - c.z) : 0;
    for (const q of World.chunks) {
      if (!q.on) continue; if (!on) { q.g.visible = true; continue; } if (un) { q.g.visible = false; continue; } const b = q.tb ||= (B.makeEmpty(), q.g.children.forEach(m => { if (m.geometry) { if (m.geometry.boundingBox) B.union(m.geometry.boundingBox); } }), B.clone());
      let v = 0; if (b.max.z > Z1 && q.far && Math.hypot(Math.max(b.min.x - c.x, 0, c.x - b.max.x), Math.max(b.min.z - c.z, 0)) < 150) { const z = Math.max(b.min.z, Z1) - c.z, Z = b.max.z - c.z, l = b.min.x - c.x, r = b.max.x - c.x; v = Math.min(Math.atan2(l, z), Math.atan2(l, Z)) < a1 && Math.max(Math.atan2(r, z), Math.atan2(r, Z)) > a0; }
      if (!v) { const x = Math.max(b.min.x - c.x, 0, c.x - b.max.x), z = Math.max(b.min.z - c.z, 0, c.z - b.max.z), d = Math.hypot(x, z) || 1, X = (b.min.x + b.max.x) / 2 - c.x, Z = (b.min.z + b.max.z) / 2 - c.z, w = Math.min(X > 0 ? (X1 - c.x) / X : (X0 - c.x) / (X || 1), Z > 0 ? (Z1 - c.z) / Z : (this.Z0 - c.z) / (Z || 1)) * Math.hypot(X, Z); v = (b.max.y - c.y) / d > (27 - c.y) / Math.max(w, .5); } q.g.visible = !!v;
    }
  },

  // 入口の辺から見た座標（a: 横、b: 奥）。City.frame と同じ考え方で、階の高さを持つ
  // wp: { a: [[切れ目, 足す幅]...], b: [...] }。元の並びを切れ目で広げて、通路を太くする。棚や壁は伸び、いすや小物は形を保ったまま動く
  frame(y, x0, z0, x1, z1, side, id, wp) {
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
    }; if (wp) { // 切れ目で広げた座標に包む
      const A = wp.a || [], D = wp.b || [], half = A.reduce((s, c) => s + c[1], 0) / 2, m = (v, C, hi) => C.reduce((s, [c, d]) => s + (hi ? v > c + 1e-6 : v >= c - 1e-6) * d, v), ma = v => m(v, A) - half, mb = v => m(v, D), ext = (c, W, C, o) => { const lo = m(c - W / 2, C) - o, hi = m(c + W / 2, C, 1) - o; return [(lo + hi) / 2, hi - lo]; }, R = { ...L };
      L.w -= half * 2; L.d -= D.reduce((s, c) => s + c[1], 0); L.ma = ma; L.mb = mb; L.raw = R; L.at = (a, b) => at(ma(a), mb(b)); L.B = (q, a, h0, b, W, h, E, k, sol) => { const [u, U] = ext(a, W, A, half), [v, V] = ext(b, E, D, 0); R.B(q, u, h0, v, U, h, V, k, sol); }; L.add = (q, g, a, h, b, ...z) => R.add(q, g, ma(a), h, mb(b), ...z);
      L.glass = (a, h0, b, W, h, E, sol) => { const [u, U] = ext(a, W, A, half), [v, V] = ext(b, E, D, 0); R.glass(u, h0, v, U, h, V, sol); }; L.sol = (a, h0, b, W, h, E) => { const [u, U] = ext(a, W, A, half), [v, V] = ext(b, E, D, 0); R.sol(u, h0, v, U, h, V); }; L.shelf = (a, b, k, W, ...z) => { const [u, U] = ext(a, k % 2 ? .1 : W, A, half), [v, V] = ext(b, k % 2 ? W : .1, D, 0); rig(() => R.shelf(u, v, k, k % 2 ? V : U, ...z)); };
      for (const f of ['glow', 'seat', 'post', 'clerk', 'table', 'round', 'chair', 'stool', 'sofa', 'bench', 'plant']) L[f] = (a, b, ...z) => rig(() => R[f](ma(a), mb(b), ...z)); for (const f of ['sign', 'ad', 'reg', 'lamp', 'globe', 'book', 'cup', 'plate', 'frameP']) L[f] = (a, h, b, ...z) => rig(() => R[f](ma(a), h, mb(b), ...z)); L.spot = (q, a, b, ...z) => R.spot(q, ma(a), mb(b), ...z);
      // 家具の中では、元の座標のまま組む
      const own = { ...L }, rig = f => { const hh = L.h; Object.assign(L, R); L.h = hh; try { f(); } finally { Object.assign(L, own); L.h = hh; } };
    } return L;
  },
  // 店を1軒予約する。o: wall, floor, floorM, ceil, h（天井）, door（幅）, da（入口の位置）, sign, sw, lit（縁の光）, k（灯りの色）, open（前面を全部開ける）
  // 正面（壁と看板）は階と側ごとに1つにまとめ、中身は近づいたときだけ描く
  shop(id, fl, x0, z0, x1, z1, side, o, fn) {
    const y = this.Y[fl], T = this, P = { id: 't_' + id, shop: id, name: o.name, fl, x: (x0 + x1) / 2, z: (z0 + z1) / 2, x0, z0, x1, z1, y0: y - .3, y1: y + (fl === 'c' ? 7 : 5), light: o.light || 0xfff0dc, hide: true, term: true }; PLACES.push(P); const L0 = this.frame(y, x0, z0, x1, z1, side, id), LW = this.frame(y, x0, z0, x1, z1, side, id, o.wp), da = LW.ma ? LW.ma(o.da || 0) : o.da || 0; P.door = L0.at(da, -1.6); P.inn = L0.at(da, 1.4); P.face = L0.ry; P.dw = o.open ? 0 : o.door || 3; P.front = L0.at(da, .1); this.shopsAt[id] = P; P.sg = o.sign || id; P.ic = o.ic; const K = o.k || (fl === 'b' ? [.95, .97, 1.03] : null), key = fl + side;
    this.zone('fr_' + key, fl, P.x, P.z, 200, () => {

      T.cur.k = new THREE.Color(...(K || T.TINT[fl])).multiplyScalar(K ? .9 : 1); const L = T.frame(y, x0, z0, x1, z1, side, id), h = L.h = o.h || 3.9, w = L.w, d = L.d, H = { b: 4.55, c: 7.35, p: 5.95, s: 5.95, o: Math.max(h, 4.2) }[fl], dw = o.door || 3, W = o.wall ?? 0xf0f2f6, out = o.out ?? W;
      L.B(o.floorM || 'marble', 0, .005, d / 2, w - .1, .03, d - .1, o.floor ?? 0xf0f0f4); if (o.ceil !== 0) { L.B('metal', 0, h, d / 2, w - .1, .08, d, o.ceil ?? 0xe8eaf0); if (H > h + .1) L.B('metal', 0, h, .1, w, H - h, .2, out); }
      for (const s of [-1, 1]) L.B(o.wm || 'metal', s * (w / 2 - .06), 0, d / 2, .12, H, d, W, 1); L.B(o.wm || 'metal', 0, 0, d - .06, w, H, .12, o.back ?? W, 1);
      // 前面：入口の両わきに飾り窓
      const full = o.open; for (const [a, b] of full ? [] : [[-w / 2, da - dw / 2], [da + dw / 2, w / 2]]) { const m = (a + b) / 2, l = b - a; if (l < .2) continue; if (o.front === 'wall') L.B(o.wm || 'metal', m, 0, .08, l, h, .16, out, 1); else { L.B(o.wm || 'metal', m, 0, .1, l, .42, .2, out, 1); L.glass(m, .42, .1, l, 2.5, .03, 1); L.B('metal', m, 2.92, .1, l, .08, .18, o.trim ?? 0x2a3040); for (const e of [a + .05, b - .05]) L.B('metal', e, 0, .1, .1, 3, .2, o.trim ?? 0x2a3040); } }
      if (!full) { L.B('metal', 0, 3, .1, w, h - 3, .22, out); L.sol(0, 3, .1, w, H - 3, .2); if (o.lit) { L.B('lit', 0, 2.98, -.03, w, .04, .03, o.lit); } }
      // 看板。大ホールの店は、広場からも読める大きさにする
      const big = fl === 'c', sw = (o.sw || Math.min(6, w * .5)) * (big ? 1.5 : 1); if (o.sign !== 0) { L.sign(o.sa || 0, big ? 5.5 : full ? h - .1 : (3 + Math.min(H, h + .6)) / 2, full && !big ? .05 : -.06, 0, sw, sw / 5.2, P.sg); L.glow(da, -1, dw + 1.6, 3, o.gl ?? 0x2a3a40); }
      if (big) { L.B('lit', 0, 7.1, -.04, w - .6, .06, .04, 0x48dcf0); L.B('lit', 0, 4.3, -.04, w - .6, .04, .04, o.lit || 0x48dcf0); } for (const e of [-1, 1]) { L.B('metal', e * (w / 2 - .05), 0, -.08, .34, H, .3, 0xf0f3f9); L.B('lit', e * (w / 2 - .05), .1, -.24, .06, H - .3, .02, 0x3ab4cc); }
    }, { front: 1, side: key, join: fl === 'b' ? 'fr_b' : 'fr' });
    this.zone('sh_' + id, fl, P.x, P.z, 34, () => { const L = T.frame(y, x0, z0, x1, z1, side, id, o.wp); L.h = o.h || 3.9; T.cur.box = P; fn.call(T, L, L.r); }, { k: K, inn: 1 });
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
{ const f = Term.finish; Term.finish = function (p) { f.call(this, p); for (const m of p.extra || []) p.g.add(m); p.ex = p.extra; p.extra = null; return p; }; }

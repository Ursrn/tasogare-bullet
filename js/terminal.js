// 極光市中央駅 GRAND TERMINAL：外観、駅前広場、天井まで吹き抜けの大ホール、階をつなぐ階段とエスカレーター
// 床と壁の当たり判定、外から見える部分は街と同時に作る。店の中や小物（terminal2.js, tshops.js）は、近づいたときに1区画ずつ作る
// 階の高さ：B1F -5、1F 0（大ホール、店）、2F 7.8（高架の線路に合わせる）、3F 14.2、4F 20.6、屋根 28〜36
// 正面は z=-162。ホールは奥の階段（ZD）まで何もさえぎらない。店は両わき、のぼりおりは全部いちばん奥
const Term = {
  X0: 308, X1: 412, Z0: -232, Z1: -162, ZD: -203, CX: 360, CZ: -180,
  Y: { b: -5, g: 0, c: 0, p: 7.8, s: 14.2, o: 20.6, r: 28 },
  C: { white: 0xf0f3f9, silver: 0xc2cad8, navy: 0x18264a, blue: 0x9cc8e8, cyan: 0x48dcf0, dark: 0x1a2234 },
  parts: [], queue: [], ramps: [], lanes: [], solidsN: 0,
  FLOORS: [
    { id: 'o', no: '4F', name: '展望・高級施設', en: 'SKY LOUNGE', y: 20.6, col: '#e8c080' }, { id: 's', no: '3F', name: '商業フロア', en: 'GRAND MALL', y: 14.2, col: '#c890ff' }, { id: 'p', no: '2F', name: '鉄道ホーム・店', en: 'PLATFORMS', y: 7.8, col: '#60a8ff' },
    { id: 'c', no: '1F', name: '中央大ホール', en: 'GRAND HALL', y: 0, col: '#48dcf0' }, { id: 'g', no: '広場', name: '駅前広場', en: 'PLAZA', y: 0, col: '#f0f4ff' }, { id: 'b', no: 'B1F', name: '地下商業街', en: 'UNDERGROUND', y: -5, col: '#ffb060' }],
  floor(id) { return this.FLOORS.find(f => f.id === id); },
  // 場所と高さから、いる階を求める
  at(p = G.player.p) { const { x, y, z } = p; if (x < 278 || x > 442 || z > -103 || z < -234) return null; if (y < -1.2) return x > 289 && x < 431 && z < -120 ? 'b' : null; if (x > 307 && x < 413 && z < -161.8) return y < 6.9 ? 'c' : y < 13 ? 'p' : y < 19.4 ? 's' : 'o'; if (y > 6.9 && y < 12 && z < -153.4 && x > 307 && x < 413) return 'p'; return z < -106 || y > 1 ? 'g' : null; },

  // ---- 部品の組み立て ----
  // 区画をひとつ始める。fl: 階、o.shell: 外から見える骨組み（遠くでも描く）、o.r: 描く距離
  // o.join: 同じ名前の区画へ足して、描く回数を減らす
  part(id, fl, o = {}) { const j = o.join && this.parts.find(p => p.id === o.join && p.b); if (j) { this.cur = j; j.k = this.tint(fl, o); return j; } const p = this.cur = { id, fl, b: new Builder(), sg: { p: [], u: [] }, ad: { p: [], u: [] }, gl: { p: [], u: [], c: [] }, gs: new Builder(), ...o, k: this.tint(fl, o) }; this.parts.push(p); return p; },
  tint(fl, o) { return new THREE.Color(...(o.k || this.TINT[fl])).multiplyScalar(o.k && !o.shell ? .9 : 1); },
  TINT: { b: [1.04, 1.08, 1.16], g: [.96, .97, 1], p: [1.02, 1.07, 1.16], c: [.98, 1.02, 1.1], s: [1.06, 1.05, 1.1], o: [1.12, 1.03, .94] },
  add(m, g, x, y, z, c = 0xffffff, rx = 0, ry = 0, rz = 0) { if (m === 'plaster') m = 'metal'; /* 汚れのある壁紙は使わず、磨いた白い板にする */ const q = m === 'lit' || m === 'shop' ? c : new THREE.Color(c).multiply(this.cur.k); this.cur.b.add(m, g, x?.isMatrix4 ? x : xf(x, y, z, rx, ry, rz), q); },
  // 箱。y は底の高さ。sol: true で当たり判定つき
  B(m, x, y, z, w, h, d, c, sol) { this.add(m, Box(w, h, d), x, y + h / 2, z, c); if (sol) World.solid(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, m === 'lit' ? 'plaster' : m); },
  sol(x0, y0, z0, x1, y1, z1, ghost, s = 'glass') { const b = World.solid(x0, y0, z0, x1, y1, z1, s); if (ghost) b.ghost = 1; return b; },
  // 透ける本物のガラス
  glass(x, y, z, w, h, d, sol, c = 0xffffff) { this.cur.gs.add('g', Box(w, h, d), xf(x, y + h / 2, z), c); if (sol) this.sol(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, 1); },
  quad(o, x, y, z, ry, w, h, u) { const g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv; for (let k = 0; k < 4; k++) a.setXY(k, u[0] + a.getX(k) * u[2], u[1] + a.getY(k) * u[3]); const q = g.applyMatrix4(xf(x, y, z, 0, ry)).toNonIndexed(); o.p.push(...q.attributes.position.array); o.u.push(...q.attributes.uv.array); },
  sign(x, y, z, ry, w, h, k, back) { const i = this.SI[k]; if (i === undefined) return console.error('sign', k); const u = [(i & 1) * .5 + .002, 1 - ((i >> 1) + 1) / 32 + .0005, .496, 1 / 32 - .001]; this.quad(this.cur.sg, x + Math.sin(ry) * .05, y, z + Math.cos(ry) * .05, ry, w, h, u); if (back) this.quad(this.cur.sg, x - Math.sin(ry) * .05, y, z - Math.cos(ry) * .05, ry + Math.PI, w, h, u); this.add('metal', Box(w + .06, h + .06, .08), x, y, z, 0x141a28, 0, ry); },
  ad(x, y, z, ry, w, h, i, back) { i %= 8; const u = [(i % 4) * .25, i < 4 ? .5 : 0, .25, .5]; this.quad(this.cur.ad, x + Math.sin(ry) * .05, y, z + Math.cos(ry) * .05, ry, w, h, u); if (back) this.quad(this.cur.ad, x - Math.sin(ry) * .05, y, z - Math.cos(ry) * .05, ry + Math.PI, w, h, u); this.add('metal', Box(w + .1, h + .1, .08), x, y, z, 0x141a28, 0, ry); },
  glow(x, y, z, w, d, c, ry = 0) { const o = this.cur.gl, g = new THREE.PlaneGeometry(w, d).applyMatrix4(xf(x, y + .06, z, -Math.PI / 2, 0, ry)).toNonIndexed(), q = new THREE.Color(c); o.p.push(...g.attributes.position.array); o.u.push(...g.attributes.uv.array); for (let i = 0; i < 6; i++) o.c.push(q.r, q.g, q.b); },
  // 天井の板。下を向いた面は夕日の照り返しで茶色くなるので、青みを足して白く見せる
  under(w, d, x, y, z, c = 0xe4eaf4, A = 0) { const k = this.cur.k; this.cur.k = new THREE.Color(1.04, 1.56, 2.2); this.add('metal', Box(w, .04, d), x, y, z, c, 0, 0, A); this.cur.k = k; },
  // 穴のあいた床。y は上面
  slab(x0, z0, x1, z1, y, t, holes, m, c, sol = true, under) { City.cut.call({ holes, cut: City.cut }, x0, z0, x1, z1, (a, b, q, d) => { for (let x = a; x < q - .01; x += 24) { const e = Math.min(q, x + 24); this.add(m, Box(e - x, t, d - b), (x + e) / 2, y - t / 2, (b + d) / 2, c); if (under) this.under(e - x, d - b, (x + e) / 2, y - t - .02, (b + d) / 2, under); } if (sol) World.solid(a, y - t, b, q, y, d, 'concrete'); }); },
  // 手すり：低いガラスと金属の笠木。跳び越えられないよう、見えない壁を高めに置く
  rail(x0, z0, x1, z1, y, o = {}) { const X = Math.abs(x1 - x0) > Math.abs(z1 - z0), L = X ? x1 - x0 : z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2; if (L < .1) return; this.glass(x, y + .1, z, X ? L : .03, .92, X ? .03 : L); this.add('metal', X ? Box(L, .06, .1) : Box(.1, .06, L), x, y + 1.06, z, this.C.white); this.add('lit', X ? Box(L, .03, .04) : Box(.04, .03, L), x, y + .05, z, o.lit ?? 0x2a90a8); const n = Math.max(1, Math.round(L / 3)); for (let i = 0; i <= n; i++) this.add('metal', Box(.06, 1.06, .06), x0 + (X ? L * i / n : 0), y + .53, z0 + (X ? 0 : L * i / n), this.C.silver); this.sol(X ? x0 : x - .08, y, X ? z - .08 : z0, X ? x1 : x + .08, y + 2.6, X ? z + .08 : z1, 1); },

  // ---- 階段とエスカレーター ----
  // (x,z) は下の端の中央。ax の向きに dir へ上がる。lanes: u 上り、d 下り、s 階段
  SL: .575,
  bank(ax, x, z, dir, y0, y1, lanes, o = {}) { const opt = o;
    const H = y1 - y0, run = H / this.SL, X = ax === 'x', W = lanes.map(k => k === 's' ? o.sw || 1.7 : 1.05), g = .22, tot = W.reduce((a, b) => a + b + g, g), A = Math.atan2(H, run), D = Math.hypot(H, run), C = this.C; let q = -tot / 2 + g;
    const at = (a, o, y) => X ? [x + a * dir, y, z + o] : [x + o, y, z + a * dir], R = X ? [0, 0, dir * A] : [-dir * A, 0, 0], bx = (l, h, w) => X ? Box(l, h, w) : Box(w, h, l), P = (m, l, h, w, a, o, y, c, flat) => this.add(m, bx(l, h, w), ...at(a, o, y), c, ...(flat ? [0, 0, 0] : R));
    const box = (a0, a1, o0, o1, ya, yb, gh) => { const [p, , r] = at(a0, o0, 0), [s, , t] = at(a1, o1, 0); this.sol(Math.min(p, s), ya, Math.min(r, t), Math.max(p, s), yb, Math.max(r, t), gh, 'metal'); };
    for (let i = 0; i <= lanes.length; i++) { // 側板と手すり。間仕切りはとなりのレーンと共用
      const o = i ? q - g + g / 2 : -tot / 2 + g / 2, st = lanes[i] === 's' && (i === 0 || lanes[i - 1] === 's') || i === lanes.length && lanes[i - 1] === 's'; P('metal', D + .1, .34, .16, run / 2, o, y0 + H / 2 + .02, st ? 0xb8c0ce : 0xd8dee8); if (!st) { P('metal', D + .5, .07, .13, run / 2, o, y0 + H / 2 + 1.02, 0x141a28); P('lit', D, .03, .17, run / 2, o, y0 + H / 2 + .23, 0x2a9ab4); this.cur.gs.add('g', bx(D, .74, .03), xf(...at(run / 2, o, y0 + H / 2 + .6), ...R), 0xffffff); for (const [a, y] of [[-.35, y0], [run + .35, y1]]) { P('metal', .8, .07, .13, a, o, y + 1.0, 0x141a28, 1); P('metal', .7, .9, .1, a, o, y + .48, 0xc8d0dc, 1); } } else { P('metal', D, .06, .06, run / 2, o, y0 + H / 2 + 1, C.white); for (let k = 0; k <= 5; k++) P('metal', .05, 1, .05, run * k / 5, o, y0 + H * k / 5 + .5, C.silver, 1); }
      const n = 7; for (let k = 0; k < n; k++) box(run * k / n, run * (k + 1) / n, o - .07, o + .07, y0 + H * k / n - .2, y0 + H * (k + 1) / n + 1.7, 1); if (i < lanes.length) q += W[i] + g;
    }
    q = -tot / 2 + g; for (let i = 0; i < lanes.length; i++) { const o = q + W[i] / 2, k = lanes[i], w = W[i]; q += w + g; const [p, , r] = at(-.02, o - w / 2 - .1, 0), [s, , t] = at(run + .02, o + w / 2 + .1, 0), rp = { x0: Math.min(p, s), z0: Math.min(r, t), x1: Math.max(p, s), z1: Math.max(r, t), X, a: X ? x : z, dir, run, y0, y1, v: k === 'u' ? .95 : k === 'd' ? -.95 : 0, c: X ? z + o : x + o, k, fl: opt.fl };
      this.ramps.push(rp); if (k === 's') { const n = Math.round(H / .172); for (let j = 0; j < n; j++) { P('marble', run / n + .01, H / n + .16, w, (j + .5) * run / n, o, y0 + (j + .5) * H / n - .08, 0xe4e8ee, 1); if (o.tact !== 0) P('metal', .04, .012, w, j * run / n + .04, o, y0 + (j + 1) * H / n + .004, 0x5a6478, 1); } } else { this.lanes.push(rp); P('metal', D, .1, w + .2, run / 2, o, y0 + H / 2 - .3, 0x3a4252); for (const [a, y] of [[-.3, y0], [run + .3, y1]]) { P('metal', .6, .03, w, a, o, y + .015, 0x8a94a6, 1); P('lit', .04, .02, w * .8, a + (a < 0 ? .22 : -.22), o, y + .035, 0x48dcf0, 1); } } }
    // 裏側。低いところは床まで詰めて、もぐりこめないようにする
    P('metal', D, .3, tot, run / 2, 0, y0 + H / 2 - .5, o.belly ?? 0xdfe4ec); const n = Math.ceil(H / .5); for (let k = 0; k < n; k++) { const t = y0 + H * k / n; box(run * k / n, run * (k + 1) / n, -tot / 2, tot / 2, t - y0 < 2.1 && !o.thin ? y0 : t - .75, t - .3); } if (!o.thin) { const a = 2.1 / this.SL; for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const h = 2.1 * (k + .5) / 6; P('metal', a / 6 + .02, h, .06, a * (k + .5) / 6, s * (tot / 2 - .04), y0 + h / 2 - .1, 0xe4e8f0, 1); } P('metal', .08, 2, tot, a, 0, y0 + 1, 0xd4dae4, 1); }
    return { run, tot };
  },
  // 傾いた床の高さ。段差で視点が揺れないよう、なめらかな坂として扱う
  ramp(x, z, y, f) { for (const r of this.ramps) if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) { const h = r.y0 + (r.y1 - r.y0) * clamp(((r.X ? x : z) - r.a) * r.dir / r.run, 0, 1); if (h <= y + .16 && h > f) f = h; } return f; },
  on(p) { return this.lanes.find(r => p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1 && Math.abs(p.y - this.ramp(p.x, p.z, p.y + .3, -99)) < .35); },

  // ---- 地下の範囲。地面に穴をあける ----
  // B1F は大ホールの真下。両わきの通路で、バスとタクシーの乗り場へつながる
  pits(W, H) {
    const B = [[340.3, -198.5, 345.7, -189.5], [374.3, -198.5, 379.7, -189.5]], w = [291, -140.4, 299.8, -135.6], e = [420.2, -140.4, 429, -135.6]; this.HB = B; H.push(...B, w, e);
    W.pits.push({ x0: 318, z0: -210, x1: 402, z1: -160, y: -5, open: B }, { x0: 291, z0: -140.4, x1: 326, z1: -135.6, y: -5, open: [w] }, { x0: 394, z0: -140.4, x1: 429, z1: -135.6, y: -5, open: [e] }, { x0: 318, z0: -160, x1: 326, z1: -140.4, y: -5 }, { x0: 394, z0: -160, x1: 402, z1: -140.4, y: -5 });
  },
  UNDER: [[318, -210, 402, -160], [291, -140.4, 326, -135.6], [394, -140.4, 429, -135.6], [318, -160, 326, -140.4], [394, -160, 402, -140.4]],

  // ---- 街と同時に作る部分 ----
  build(W) {
    this.atlas(); W.mats.marble = W.mk2 ? W.mk2(this.marbleT(), { flat: .22, spec: .4 }) : W.mats.pave; UVS.marble = .25; NOCAST.add('marble'); this.ground(W); this.front(W); this.roof(W); this.hall(W); this.gallery(W); this.back(W); this.north(W); this.around(W); PLACES.push({ id: 'stK', name: '極光市中央駅', x: 360, z: -158, x0: 307, x1: 413, z0: -232.5, z1: -153.4, y0: -1, y1: 34, icon: '駅', light: 0xf0f6ff });
  },
  marbleT() { return makeTex(512, 1.2, (u, v, o) => { const x = u * 4, y = v * 4, e = Math.min(smooth(0, .012, x % 1), smooth(0, .012, 1 - x % 1), smooth(0, .012, y % 1), smooth(0, .012, 1 - y % 1)), t = vnoise(x | 0, y | 0, 4, 8), a = fbm(u, v, 4, 5, 31), vein = 1 - smooth(0, .03, Math.abs(fbm(u, v, 3, 5, 77) - .5)), g = smooth(.52, .56, fbm(u, v, 3, 3, 14)); o[0] = e * .4; const c = (.84 + t * .07 + (a - .5) * .08 - vein * .1 + g * .06) * (.7 + e * .3); o[1] = c; o[2] = c * 1.01; o[3] = c * 1.03; o[4] = .2; }); },

  // 駅前広場：道路から入口まで、まっすぐ見通せる。高架の線路は広場の上を横切る
  ground(W) {
    const { CX, C, Z1 } = this; this.part('plaza', 'g', { shell: 1 });
    this.slab(278, -157, 442, -143.2, .03, .05, City.holes, 'marble', 0xa0acc0, false); this.slab(320, Z1, 400, -118.6, .035, .05, City.holes, 'marble', 0xa8b2c6, false); this.slab(300, Z1, 320, -157, .035, .05, City.holes, 'marble', 0xa8b2c6, false); this.slab(400, Z1, 420, -157, .035, .05, City.holes, 'marble', 0xa8b2c6, false);
    for (const s of [-1, 1]) { this.add('marble', Box(1.4, .012, 43), CX + s * 12.6, .032 + .012, -140.2, C.navy); this.add('lit', Box(.12, .014, 43), CX + s * 11.6, .046, -140.2, 0x2a90a8); for (let i = 0; i < 2; i++) this.add('marble', Box(1, .012, 24), CX + s * (22 + i * 12), .043, -130.6, 0xb4c0d4); for (let i = 0; i < 6; i++) this.add('lit', Box(2.4, .014, .1), CX + s * 10.2, .046, -121 - i * 7, 0x48dcf0); }
    this.add('marble', Cyl(5.4, 5.4, .012, 48), CX, .045, -126, C.navy); this.add('marble', Cyl(4.6, 4.6, .014, 48), CX, .046, -126, 0xb4bed0); this.add('lit', new THREE.TorusGeometry(5, .05, 4, 60).rotateX(Math.PI / 2), CX, .052, -126, 0x48dcf0);
    // 地下の天井（地面のすぐ下の板）
    for (const [a, b, c, d] of this.UNDER) City.cut.call({ holes: City.holes, cut: City.cut }, a, b, c, d, (x0, z0, x1, z1) => World.solid(x0, -.4, z0, x1, 0, z1, 'concrete'));
    // 植栽とベンチ、旗、案内柱
    for (const s of [-1, 1]) { for (const x of [16, 28, 40]) { World.stamp('hedge', CX + s * x, 0, -121, 0); W.solid(CX + s * x - 2, 0, -121.45, CX + s * x + 2, .95, -120.55, 'concrete'); if (x > 16) City.put.tree(CX + s * (x + 6), -121, .95); } for (const x of [17, 29, 41]) { City.put.tree(CX + s * x, -134.5, 1.05); City.put.bench(CX + s * x + 3.4, -134, Math.PI); } for (const x of [14, 26]) if (s < 0 || x < 20) City.put.bench(CX + s * x, -122.6, Math.PI); W.stamp('kiosk', CX + s * 11.5, 0, -120.4, 0); this.sol(CX + s * 11.5 - .45, 0, -120.55, CX + s * 11.5 + .45, 2.4, -120.25, 0, 'metal'); for (let i = 0; i < 4; i++) W.stamp('flag', CX + s * 15, 0, -124 - i * 5, 0, [0x18264a, 0x2a90a8][i % 2]); }
    // 正面の彫刻：北極光をかたどった輪
    for (const s of [-1, 1]) { const SX = CX + s * 20; this.B('concrete', SX, 0, -127, 2.2, .55, 2.2, 0xe8ecf4, 1); this.add('metal', Cyl(.12, .2, 4.4, 10), SX, 2.7, -127, C.silver); for (let i = 0; i < 3; i++) this.add('lit', new THREE.TorusGeometry(1.15 - i * .26, .035, 5, 40), SX, 5, -127, [0x48dcf0, 0x80f0c8, 0x9a80ff][i], .5 + i * .7, i * 1.2, 0); this.sol(SX - .3, .5, -127.3, SX + .3, 5, -126.7, 0, 'metal'); }
    // 高架の下と側面は白い板で包む。入口の真上に駅名
    this.under(164, 9.2, CX, 6.1, -150, 0xe4eaf4); for (let x = 280; x < 442; x += 16) if (x !== CX) for (const z of [-152.9, -147.1]) { this.add('metal', Box(1.5, 6.1, 1.5), x, 3.05, z, C.white); this.add('lit', Box(1.54, .06, 1.54), x, 2.8, z, 0x48dcf0); } for (const z of [-153.4, -146.6]) this.add('lit', Box(164, .04, .14), CX, 6.06, z, 0x48dcf0); for (let i = 0; i < 10; i++) this.add('lit', Box(.3, .04, 5), CX - 81 + i * 18, 6.06, -150, 0xeaf4ff); this.B('metal', CX, 6, -145.3, 164, 2.3, .16, C.white); this.add('lit', Box(164, .07, .04), CX, 6.3, -145.2, 0x48dcf0); this.add('lit', Box(164, .04, .04), CX, 8.1, -145.2, 0x48dcf0); this.sign(CX, 7.2, -145.17, 0, 11, 1.4, 'name'); for (const s of [-1, 1]) this.sign(CX + s * 34, 7.2, -145.17, 0, 6, .9, s < 0 ? 'bus' : 'taxi');
    // 西：バス、東：タクシー
    for (const [s, k] of [[-1, 'bus'], [1, 'taxi']]) {
      const x = CX + s * 66; this.B('metal', x, 3.2, -124.4, 22, .18, 5, C.white); this.add('lit', Box(21, .04, .12), x, 3.17, -122.2, 0xeaf4ff); this.add('lit', Box(22.1, .06, 5.1), x, 3.42, -124.4, 0x2a90a8); for (let i = 0; i < 4; i++) { const px = x - 9.6 + i * 6.4; this.B('metal', px, 0, -126.4, .24, 3.2, .24, C.silver, 1); } this.sign(x, 3.9, -121.95, 0, 6, .9, k); for (let i = 0; i < 3; i++) { City.put.bench(x - 6.4 + i * 6.4, -125.6, 0); this.B('metal', x - 9 + i * 6.4, 0, -122.2, .1, 2.3, .5, C.dark, 1); this.ad(x - 3.4 + i * 6.4, 1.5, -126.4, 0, 1.1, 2.2, i + (s > 0 ? 3 : 0), true); this.sol(x - 4 + i * 6.4, 0, -126.5, x - 2.8 + i * 6.4, 2.7, -126.3); }
      if (k === 'bus') { City.bus(W, x - 4, -119.6, Math.PI / 2, 0xf0f4fa); City.bus(W, x + 9, -131, Math.PI / 2, 0x18264a); } else for (let i = 0; i < 3; i++) City.put.car(x - 7 + i * 6.4, -119.8, Math.PI / 2, [0xf0b428, 0x18264a, 0xf0b428][i], 'taxi');
      // 地下通路の出入口
      const [a, , b] = s < 0 ? [291, 0, 299.8] : [420.2, 0, 429], z0 = -140.4, z1 = -135.6, m = (a + b) / 2, z = -138, op = s < 0 ? a : b, bk = s < 0 ? b : a; for (const q of [z0, z1]) { this.B('plaster', m, 0, q, b - a, 1.05, .2, C.white, 1); this.glass(m, 1.05, q, b - a, 1.5, .03); this.sol(a, 1, q - .06, b, 2.8, q + .06, 1); } this.B('plaster', bk, 0, z, .2, 2.9, 5, C.white, 1); this.B('metal', m, 2.9, z, b - a + 1.4, .2, 5.8, C.white, 1); this.add('lit', Box(b - a + 1.44, .05, 5.84), m, 2.9, z, 0x2a90a8); for (const q of [z0, z1]) for (const e of [a, b]) this.add('metal', Box(.14, 2.9, .14), e, 1.45, q, C.silver); this.sign(op, 2.55, z, s * Math.PI / 2, 4, .62, 'under'); this.glow(op + s * 2.4, .02, z, 5, 5, 0x1c7a90);
      this.bank('x', s < 0 ? 299.6 : 420.4, z, s < 0 ? -1 : 1, -5, 0, ['u', 's', 'd'], { sw: 1.8, fl: ['b', 'c'] }); for (let i = 0; i < 3; i++) City.klamp(x - 9 + i * 9, -129.4, 0); W.stamp('hedge', x, 0, -134.4, 0); W.solid(x - 2, 0, -134.85, x + 2, .95, -133.95, 'concrete'); for (let i = 0; i < 5; i++) City.put.tree(x - 10 + i * 5, -142.6, .9); for (let i = 0; i < 4; i++) City.put.tree(x - 9 + i * 6, -160, 1);
    }
    this.sign(CX - 66, 1.7, -141.2, 0, 1.9, .48, 'bus');
    // 道路をまたぐ歩道橋
    const bx = 384, y = 6.2; this.slab(bx - 1.6, -126.4, bx + 1.6, -103.4, y, .35, [], 'marble', 0xe8edf4, true, 0xd4dce8); for (const s of [-1.6, 1.6]) { this.add('metal', Box(.12, .5, 23), bx + s, y - .4, -114.9, C.white); this.add('lit', Box(.04, .05, 23), bx + s * 1.03, y - .3, -114.9, 0x48dcf0); } this.rail(bx - 1.6, -124.1, bx - 1.6, -103.4, y); this.rail(bx + 1.6, -126.4, bx + 1.6, -105.7, y); this.rail(bx - 1.6, -103.4, bx + 1.6, -103.4, y); this.rail(bx - 1.6, -126.4, bx + 1.6, -126.4, y); this.bank('x', bx + 1.6 + y / this.SL, -104.5, -1, 0, y, ['s'], { sw: 1.7 }); this.bank('x', bx - 1.6 - y / this.SL, -125.25, 1, 0, y, ['s'], { sw: 1.7 }); for (const z of [-118.6, -105.6]) this.B('metal', bx - .9, 0, z, .4, y - .35, .4, C.silver, 1); this.add('metal', Box(3.8, .14, 23), bx, y + 2.9, -114.9, C.white); for (let i = 0; i < 5; i++) for (const s of [-1.6, 1.6]) this.add('metal', Box(.1, 2.9, .1), bx + s, y + 1.45, -125.4 + i * 5.4, C.silver); for (let i = 0; i < 4; i++) this.add('lit', Box(.14, .03, 2.6), bx, y + 2.81, -123 + i * 5.4, 0xeaf4ff);
    this.sign(bx - 1.75, y + .1, -112, -Math.PI / 2, 6, .9, 'name'); this.sign(bx + 1.75, y + .1, -112, Math.PI / 2, 6, .9, 'name'); this.sign(bx - 13.4, 2.6, -126.5, 0, 2.4, .4, 'deck');
  },

  // 正面：全面ガラス、7つの扉。真ん中の扉は時計の正面。入口の上に広域線のホームが張り出す
  top(x) { return 28 + 8 * (1 - ((x - 360) / 52) ** 2); },
  front(W) {
    const { X0, X1, Z1, CX, C, Y } = this, T = this, w0 = 347.6, w1 = 372.4, SD = [330, 390], G2 = this.GS = [[324.3, 331], [389, 395.7]]; this.part('front', 'c', { shell: 1, cast: 1, k: [.96, .98, 1.05] });
    for (let x = X0; x <= X1; x += 4) { const big = (x - X0) % 16 === 4, h = this.top(x), main = x > w0 && x < w1, sd = SD.some(q => Math.abs(q - x) < 2.4), g2 = G2.some(([a, b]) => x > a && x < b), o = main || sd ? 5 : 0; if (g2) { if (!sd) this.add('metal', Box(.14, 7.8, .2), x, 3.9, Z1, C.white); this.add('metal', Box(.14, h - 11.4, .2), x, (h + 11.4) / 2, Z1, C.white); } else this.add('metal', Box(big ? .34 : .14, h - o, big ? .5 : .2), x, (h + o) / 2, Z1, C.white); }
    for (const y of [5, 12.6, 14.2, 20.6, 28]) this.add('metal', Box(X1 - X0, y === 5 ? .24 : .16, .24), CX, y, Z1, y === 5 ? C.dark : C.white); this.glass(CX, 12.4, Z1, X1 - X0, 15.6, .04); this.glass(CX, 5, Z1, X1 - X0, 2.5, .04); let a = X0; for (const [p, q] of [...G2, [X1, X1]]) { if (p > a) this.glass((a + p) / 2, 7.5, Z1, p - a, 4.9, .04); a = q; }
    for (let x = X0; x < X1; x += 4) this.glass(x + 2, 28, Z1, 4, (this.top(x) + this.top(x + 4)) / 2 - 28, .04);
    // 地上のガラスと扉
    a = X0; for (const [p, q] of [[328, 332], [w0, w1], [388, 392], [X1, X1]]) { if (p > a) { this.glass((a + p) / 2, 0, Z1, p - a, 5, .04); this.sol(a, 0, Z1 - .12, p, 5, Z1 + .12, 1); this.add('metal', Box(p - a, .12, .2), (a + p) / 2, .06, Z1, C.silver); for (let x = Math.ceil(a / 4) * 4; x <= p; x += 4) this.add('metal', Box(.1, 5, .16), x, 2.5, Z1, C.silver); } a = q; }
    this.sol(X0, 5, Z1 - .12, X1, 7.8, Z1 + .12, 1); a = X0; for (const [p, q] of [...G2, [X1, X1]]) { this.sol(a, 7.8, Z1 - .12, p, 12, Z1 + .12, 1); a = q; } this.sol(X0, 11.2, Z1 - .12, X1, 36, Z1 + .12, 1);
    for (let i = 0; i < 5; i++) City.entry(W, 350.08 + i * 4.96, Z1, 0, 1, 0, 4.4, '極光市中央駅', i === 2); for (let i = 0; i <= 5; i++) { const x = 347.6 + i * 4.96; this.B('metal', x, 0, Z1, i % 5 ? .4 : .7, 5, .3, C.white, 1); this.add('lit', Box(.05, 4.8, .34), x, 2.5, Z1, 0x48dcf0); } this.sol(w0, 2.9, Z1 - .1, w1, 5, Z1 + .1, 1); for (const x of SD) { City.entry(W, x, Z1, 0, 1, 0, 3, '', false); for (const s of [-1, 1]) this.B('metal', x + s * 1.8, 0, Z1, .4, 5, .3, C.white, 1); this.sol(x - 2, 2.9, Z1 - .1, x + 2, 5, Z1 + .1, 1); }
    for (const d of W.doors.slice(-7)) { d.term = 1; d.g.traverse(m => { if (m.material === W.mats.glass) { m.material = this.glassM; m.renderOrder = 5; } }); } // 扉も透けて、外から奥の階段まで見える
    this.B('metal', CX, 5, -158.6, 34, .18, 6.4, C.white, 1); this.under(34, 6.4, CX, 4.98, -158.6); this.add('lit', Box(34.1, .08, .08), CX, 5.06, -155.36, 0x48dcf0); for (let i = 0; i < 6; i++) this.add('lit', Box(3, .03, .3), CX - 12.5 + i * 5, 4.98, -158.6, 0xfff4e0); this.quadLogo(CX, 6.05, -155.3, 11, 1.38, 'name'); this.add('metal', Box(11.2, 1.5, .1), CX, 6.05, -155.4, 0x0f1a34); for (const s of [-1, 1]) for (const x of [16.4]) { this.add('metal', Cyl(.3, .36, 7.4, 14), CX + s * x, 3.7, -156, C.white); this.add('lit', Cyl(.38, .38, .06, 14), CX + s * x, 2.8, -156, 0x48dcf0); this.sol(CX + s * x - .3, 0, -156.3, CX + s * x + .3, 7.4, -155.7, 0, 'metal'); } for (const s of [-1, 1]) for (const x of [30, 44]) { this.add('metal', Cyl(.3, .36, 7.4, 14), CX + s * x, 3.7, -156, C.white); this.sol(CX + s * x - .3, 0, -156.3, CX + s * x + .3, 7.4, -155.7, 0, 'metal'); }
    // 巨大な駅名と、外の時計
    this.B('metal', CX, 17.6, Z1 + .6, 46, .14, .3, C.silver); this.quadLogo(CX, 19.5, Z1 + .85, 28, 3.5, 'name'); this.add('metal', Box(28.4, 3.8, .12), CX, 19.5, Z1 + .74, 0x0f1a34); this.add('lit', Box(46, .08, .06), CX, 17.8, Z1 + .8, 0x48dcf0); this.add('lit', Box(29, .06, .06), CX, 21.55, Z1 + .8, 0x48dcf0); this.add('metal', Cyl(1.7, 1.7, .3, 40).rotateX(Math.PI / 2), CX, 25, Z1 + .5, C.dark); this.clockAt = [CX, 25, Z1 + .68];
    for (let x = X0 + 4; x <= X1; x += 16) this.add('lit', Box(.1, 22, .08), x, 14, Z1 + .3, 0x3ab4cc);
    // 2F 広域線ホーム
    const y = Y.p, E = -153.6; this.slab(X0, Z1, X1, E, y, .4, [], 'marble', 0xaab4c8, true, 0xe4eaf4); this.lip(X0 + .3, X1 - .3, E, -1, 0xff8a3c); for (const x of [X0, X1]) { this.glass(x, y - .4, -157.8, .04, 5.2, 8.4); this.sol(x - .1, y, Z1, x + .1, y + 5, E, 1); for (const z of [-160, -157, -154]) this.add('metal', Box(.16, 5, .12), x, y + 2.5, z, C.white); }
    this.B('metal', CX, 12.6, -157.6, X1 - X0, .16, 8.8, C.white, 1); this.under(X1 - X0, 8.8, CX, 12.5, -157.6); this.add('lit', Box(X1 - X0, .06, .05), CX, 12.68, -153.16, 0x48dcf0); for (const z of [-155.6, -159.4]) this.add('lit', Box(98, .05, .16), CX, 12.46, z, 0xf0f6ff); for (let x = X0 + 6; x < X1; x += 9.2) { if (G2.some(([p, q]) => x > p - 1 && x < q + 1)) continue; this.add('metal', Cyl(.14, .14, 4.8, 10), x, y + 2.4, -161.2, 0xe8ecf4); this.sol(x - .15, y, -161.35, x + .15, 12, -161.05, 0, 'metal'); }
  },
  // ホームの縁：誘導の光、点字ブロック、路線の色
  lip(x0, x1, z, s, c) { const y = this.Y.p, m = (x0 + x1) / 2, w = x1 - x0; this.add('lit', Box(w, .02, .08), m, y + .012, z + s * .32, 0x48dcf0); this.add('cloth', Box(w, .014, .34), m, y + .008, z + s * .85, 0xf0c030); this.add('metal', Box(w, .14, .06), m, y - .12, z - s * .02, c); this.sol(x0, y, z - .1, x1, y + 3, z + .1, 1); },

  // 屋根：ゆるい弓なり。ホールの上はガラスで、空が見える
  roof(W) {
    const { X0, X1, Z0, Z1, CX, C } = this, top = x => this.top(x), D = Z1 - Z0, M = (Z0 + Z1) / 2; this.part('roof', 'o', { shell: 1, cast: 1, k: [.96, .98, 1.05] });
    for (let x = X0; x < X1; x += 4) {
      const a = top(x), b = top(x + 4), A = Math.atan2(b - a, 4), L = Math.hypot(b - a, 4), m = (a + b) / 2, mid = x >= 328 && x < 392, X = x + 2; if (mid) { this.cur.gs.add('g', Box(L, .04, 44), xf(X, m, -184, 0, 0, A), 0xffffff); this.add('metal', Box(L, .22, 26), X, m, -219, 0xeef1f7, 0, 0, A); this.under(L, 26, X, m - .14, -219, 0xe4eaf4, A); } else { this.add('metal', Box(L, .22, D), X, m, M, 0xeef1f7, 0, 0, A); this.under(L, D, X, m - .14, M, 0xe4eaf4, A); }
      this.add('metal', Box(.24, x === CX ? .9 : .5, D + 5), x, a, M + 2, C.white); if (mid) for (let z = -204; z < -162; z += 7) this.add('metal', Box(L, .14, .14), X, m, z, C.silver, 0, 0, A);
      for (const z of [Z1 + 4.6, Z0 - .3]) { this.add('metal', Box(L + .02, .7, .3), X, m, z, C.white, 0, 0, A); this.add('lit', Box(L + .02, .08, .06), X, m - .38, z + (z > -200 ? .16 : -.16), 0x48dcf0, 0, 0, A); } this.add('metal', Box(L, .16, 4.8), X, m, Z1 + 2.3, 0xeef1f7, 0, 0, A); World.solid(x, Math.min(a, b) - .1, Z0, x + 4, Math.max(a, b) + .1, Z1 + 4.6, 'metal');
      // 天井を走る光の弓
      if (mid) for (const z of [-169, -183, -197]) this.add('lit', Box(L + .02, .07, .1), X, m - .34, z, z === -183 ? 0x80f0c8 : 0x48dcf0, 0, 0, A);
    } this.add('metal', Box(.3, .6, D + 5), X1, 28, M + 2, C.white);
    // 白い柱。上で枝のように開いて屋根を支える
    for (const s of [-1, 1]) for (const z of [-167, -184.6, -202.4]) { const x = CX + s * 29.9; this.add('metal', Cyl(.34, .46, 25, 16), x, 12.5, z, C.white); for (const [h, c] of [[2.8, 0x48dcf0], [9.6, 0x80f0c8], [16.4, 0x9a80ff]]) this.add('lit', Cyl(.47, .47, .07, 16), x, h, z, c); for (const e of [-1, 1]) for (const f of [-1, 1]) { const X = x + e * 4, t = top(X); this.add('metal', limb([x, 24.6, z], [X, t - .1, z + f * 4], .2, .12, 8), 0, 0, 0, C.white); } this.sol(x - .4, 0, z - .4, x + .4, 25, z + .4, 0, 'metal'); }
  },

  // 1F：大ホールの床と外の壁。床の3色の光は、路線図のとおりに改札へのびる
  hall(W) {
    const { X0, X1, Z0, Z1, CX, C, ZD, Y } = this; this.part('hall', 'c', { shell: 1 });
    this.slab(X0, Z0, X1, Z1, .006, .06, City.holes, 'marble', 0x8d9cb6, false);
    for (const x of [X0, X1]) { const s = x < CX ? -1 : 1; for (const [a, b, y0, y1] of [[Z0, Z1, 0, 6.2], [-228.4, -216.7, 6.2, 12], [-213.2, Z1, 6.2, 12], [Z0, Z1, 12, 28]]) this.B('metal', x, y0, (a + b) / 2, .4, y1 - y0, b - a, 0xe8edf6, 1); for (let i = 0; i < 8; i++) this.add('lit', Box(.06, 14, .14), x + s * .22, 20, Z0 + 6 + i * 8.6, 0x3ab4cc); }
    this.B('metal', CX, 0, Z0, X1 - X0, 28, .4, 0xe0e6f0, 1); for (let x = X0; x < X1; x += 4) this.add('metal', Box(4, (this.top(x) + this.top(x + 4)) / 2 - 27.6, .3), x + 2, 27.8 + ((this.top(x) + this.top(x + 4)) / 2 - 28) / 2, Z0, 0xe0e6f0);
    // 床：中央の大きな円と、濃紺の帯
    for (const [r, c, h] of [[11, 0x18264a, .014], [10.3, 0x9aa8c0, .018], [7.4, 0x4a7098, .022], [6.9, 0xa6b2c8, .026]]) this.add('marble', Cyl(r, r, h, 72), CX, h / 2 + .003, this.CZ, c); for (const [r, c] of [[10.65, 0x48dcf0], [7.15, 0x80f0c8]]) this.add('lit', new THREE.TorusGeometry(r, .05, 4, 90).rotateX(Math.PI / 2), CX, .02, this.CZ, c);
    for (const s of [-1, 1]) { this.add('marble', Box(1.6, .012, 40), CX + s * 25, .012, -182, 0x6c7c98); this.add('lit', Box(.08, .014, 40), CX + s * 24, .014, -182, 0x2a90a8); for (let i = 0; i < 4; i++) for (const x of [18, 30]) this.glow(CX + s * x, .004, -168 - i * 10, 12, 12, 0x1e3440); }
  },

  // 2F から 4F：ホールをぐるりと囲む回廊。床の縁が光る
  gallery(W) {
    const { X0, X1, Z0, Z1, CX, C, ZD, Y } = this, WX = 331, EX = 389, HX = this.HX = [[334.86, -212.9, 346, -208.1], [374, -212.9, 385.14, -208.1]], LZ = [-180.3, -177.3];
    for (const [fl, col, un] of [['p', 0xb4bed0, 0xe4eaf4], ['s', 0xc0b6bc, 0xe4eaf4], ['o', 0xd0b898, 0xe8eaf0]]) {
      const y = Y[fl]; for (const s of [-1, 1]) {
        this.part('gal' + fl + s, fl, { shell: 1, join: 'hall' }); const X = a => CX + s * a, S = (a, z0, b, z1, h) => this.slab(Math.min(X(a), X(b)), z0, Math.max(X(a), X(b)), z1, y, .4, h || [], 'marble', col, true, un), R = (a, z0, b, z1) => this.rail(Math.min(X(a), X(b)), z0, Math.max(X(a), X(b)), z1, y);
        S(29, ZD, 52, Z1); S(24.6, LZ[0], 29, LZ[1]); if (fl === 'o') { S(17, -170.4, 29, Z1); R(29, ZD, 29, LZ[0]); R(29, LZ[1], 29, -170.4); R(17, -170.4, 29, -170.4); R(17, -170.4, 17, Z1); } else { R(29, ZD, 29, LZ[0]); R(29, LZ[1], 29, Z1); } R(24.6, LZ[0], 29, LZ[0]); R(24.6, LZ[0], 24.6, LZ[1]); R(27.4, LZ[1], 29, LZ[1]);
        // 縁の帯。階ごとに光の色を変える
        const lc = { p: 0x48dcf0, s: 0xb890ff, o: 0xffc070 }[fl]; this.B('metal', X(28.94), y - .62, (ZD + Z1) / 2, .14, .66, Z1 - ZD, C.white); this.add('lit', Box(.05, .1, Z1 - ZD), X(28.84), y - .36, (ZD + Z1) / 2, lc); this.add('lit', Box(.05, .03, Z1 - ZD), X(28.84), y - .56, (ZD + Z1) / 2, lc); if (fl === 'o') { this.B('metal', X(23), y - .62, -170.4, 12, .66, .14, C.white); this.add('lit', Box(12, .1, .05), X(23), y - .36, -170.5, lc); this.B('metal', X(17), y - .62, -166.2, .14, .66, 8.4, C.white); this.add('lit', Box(.05, .1, 8.4), X(16.92), y - .36, -166.2, lc); }
        for (let i = 0; i < 5; i++) this.add('lit', Box(.16, .04, 5), X(32.5), y - .42, -167 - i * 7.8, 0xf0f6ff); this.add('marble', Box(.5, .012, Z1 - ZD), X(30), y + .006, (ZD + Z1) / 2, fl === 'o' ? 0x6a4630 : 0xb4c4dc);
      }
      // 奥の回廊
      this.part('galN' + fl, fl, { shell: 1, join: 'hall' }); const zn = fl === 'p' ? -213.2 : Z0; this.slab(X0, -213.6, X1, ZD, y, .4, fl === 'p' ? [] : HX, 'marble', col, true, un); if (fl !== 'p') this.slab(331, Z0, 389, -213.6, y, .4, [], 'marble', col, true, un);
      const lc = { p: 0x48dcf0, s: 0xb890ff, o: 0xffc070 }[fl], ed = (a, b) => { this.rail(a, ZD, b, ZD, y); this.B('metal', (a + b) / 2, y - .62, ZD + .06, b - a, .66, .14, C.white); this.add('lit', Box(b - a, .1, .05), (a + b) / 2, y - .36, ZD + .16, lc); this.add('lit', Box(b - a, .03, .05), (a + b) / 2, y - .56, ZD + .16, lc); }; if (fl === 'p') { ed(WX, 352.1); ed(367.9, EX); } else ed(WX, EX);
      if (fl !== 'p') { for (const h of HX) { this.rail(h[0], h[3], h[2], h[3], y); this.rail(h[0], h[1], h[2], h[1], y); if (fl === 'o') { const e = h[0] < CX ? h[2] : h[0]; this.rail(e, h[1], e, h[3], y); } } for (const s of [-1, 1]) { const e = fl === 's' ? 15.2 : 21.2; this.B('metal', CX + s * (29 + e) / 2, y, -213.5, 29 - e, 6, .3, 0xe4e9f2, 1); this.sol(CX + s * (29 + e) / 2 - (29 - e) / 2, y, -213.7, CX + s * (29 + e) / 2 + (29 - e) / 2, y + 6, -213.3); const x = CX + s * 40.5; this.B('metal', x, y, -213.5, 23, 6, .3, 0xe4e9f2, 1); this.sol(x - 11.5, y, -213.7, x + 11.5, y + 6, -213.3); for (let i = 0; i < 4; i++) this.ad(x - 8.4 + i * 5.6, y + 2.3, -213.3, 0, 1.9, 3.8, i + (s > 0 ? 4 : 0) + (fl === 'o' ? 2 : 0)); this.add('lit', Box(22, .05, .05), x, y + 4.7, -213.3, lc); } }
      else { // 2F の奥はガラス。向こうを列車が走る
        this.glass(CX, y, -213.15, 88, 5.9, .04); this.sol(316, y, -213.25, 404, y + 6, -213.05, 1); for (let x = 316; x <= 404; x += 4) this.add('metal', Box(.12, 5.9, .14), x, y + 2.95, -213.15, C.white); this.add('metal', Box(88, .12, .16), CX, y + 1.1, -213.15, C.white); this.add('lit', Box(88, .06, .06), CX, y + 5.7, -213, 0x9a80ff); for (const s of [-1, 1]) this.B('metal', CX + s * 48, y, -213.2, 8, 6, .3, 0xe4e9f2, 1); }
    }
    // 昇降機：ホールに立つガラスの筒。地下から4Fまで止まる
    this.part('lift', 'c', { shell: 1, join: 'hall' }); for (const s of [-1, 1]) {
      const lx = CX + s * 26, W2 = s < 0 ? 'W' : 'E'; for (const a of [-1.35, 1.35]) for (const z of [-177.3, -174.7]) this.add('metal', Box(.14, 30, .14), lx + a, 10, z, C.white); this.glass(lx, 0, -174.7, 2.7, 25, .03); for (const a of [-1.35, 1.35]) this.glass(lx + a, 0, -176, .03, 25, 2.6); this.add('metal', Box(2.9, .3, 2.9), lx, 25, -176, C.white); this.add('lit', Box(2.94, .08, 2.94), lx, 24.9, -176, 0x48dcf0); this.sol(lx - 1.4, -5, -177.35, lx + 1.4, 28, -174.6, 1);
      for (const [f, y] of this.LIFT) { if (y >= 0) { this.add('metal', Box(2.7, .3, .2), lx, y + 2.55, -177.3, C.white); this.sign(lx, y + 2.95, -177.36, Math.PI, 1.8, .45, 'lift'); this.B('metal', lx + 1.05, y + 1.1, -177.42, .16, .3, .04, C.dark); this.B('lit', lx + 1.05, y + 1.22, -177.45, .06, .06, .02, 0x48dcf0); if (y) this.add('lit', Box(2.8, .06, .06), lx, y - .1, -174.6, 0x48dcf0); } City.spot('tlift' + W2 + y, lx, -178.3, 'エレベーター', 'tlift', y, 1.5); }
    }
  },

  // ホールのいちばん奥：大階段、階をつなぐエスカレーター、地下への口。のぼりおりは全部ここ
  back(W) {
    const { CX, C, Y, ZD, HB } = this; this.part('stairs', 'c', { shell: 1, join: 'hall', k: [.96, .98, 1.05] });
    this.bank('z', CX, ZD + Y.p / this.SL + .02, -1, 0, Y.p, ['u', 'd', 's', 'u', 'd'], { sw: 10, fl: ['c', 'p'] }); for (let i = 0; i < 11; i++) this.add('lit', Box(9.6, .03, .03), CX, .2 + i * .7, ZD + 13.2 - i * 1.22, 0x2a90a8);
    for (const s of [-1, 1]) {
      const X = a => CX + s * a; this.bank('x', X(14), -210.5, s, Y.p, Y.s, ['u', 's', 'd'], { sw: 1.6, fl: ['p', 's'] }); this.bank('x', X(14), -210.5, s, Y.s, Y.o, ['u', 's', 'd'], { sw: 1.6, thin: 1, fl: ['s', 'o'] });
      const h = HB[s < 0 ? 0 : 1], m = (h[0] + h[2]) / 2; this.bank('z', m, -198.2, 1, -5, 0, ['u', 's', 'd'], { thin: 1, sw: 2, fl: ['b', 'c'] }); this.rail(h[0], h[1], h[0], h[3], 0); this.rail(h[2], h[1], h[2], h[3], 0); this.rail(h[0], h[1], h[2], h[1], 0); this.sign(m + s * .95, 3.3, -189.2, 0, 3.1, .5, 'b1'); this.add('metal', Box(5.4, .08, .08), m, 3.7, -189.3, C.silver); for (const x of [h[0] - .1, h[2] + .1]) this.B('metal', x, 0, -189.3, .12, 3.7, .12, C.silver, 1);
      this.sign(X(19.5), Y.p + 3.7, -207.9, 0, 4.4, .7, 'up4'); this.sign(X(19.5), Y.s + 3.7, -207.9, 0, 4.4, .7, 'up5'); for (const y of [Y.p, Y.s]) for (const e of [-2, 2]) this.add('metal', Box(.05, 2, .05), X(19.5) + e, y + 5, -207.95, C.silver);
    }
  },

  // 線路とホーム：奥の高架に、高速鉄道と市内線。1F の改札の先から上がる
  north(W) {
    const { X0, X1, Z0, CX, C, Y } = this, y = Y.p; this.part('track', 'p', { shell: 1, x: 360, z: -222 });
    for (const [z, d] of [[-214.95, 3.1], [-230.2, 3.4]]) { this.B('concrete', CX, 6.2, z, 160, .85, d, 0xa8acb8); for (const e of [-.7, .7]) this.add('metal', Box(160, .1, .1), CX, 7.1, z + e, 0x7a7e8a); this.sol(X0, 6.2, z - d / 2, X1, 7.05, z + d / 2, 0, 'concrete'); }
    const H = this.HN = [[332.42, -225.2, 338.6, -219.8], [381.4, -225.2, 387.58, -219.8]]; this.slab(316, -228.5, 404, -216.5, y, .4, H, 'marble', 0xaab4c8, true, 0xd4dce8); this.lip(316, 404, -216.5, -1, 0x9a80ff); this.lip(316, 404, -228.5, 1, 0x40e0a0);
    for (const x of [316, 404]) { this.B('metal', x, y, -222.5, .3, 5.9, 12, 0xdfe5ef, 1); this.sign(x + (x < CX ? .2 : -.2), y + 2.7, -222.5, x < CX ? Math.PI / 2 : -Math.PI / 2, 3.2, .8, 'city'); }
    for (const s of [-1, 1]) { const h = H[s < 0 ? 0 : 1]; this.bank('x', CX + s * 14, -222.5, s, 0, y, ['u', 's', 'd'], { sw: 2.2, fl: ['c', 'n'] }); this.rail(h[0], h[1], h[2], h[1], y); this.rail(h[0], h[3], h[2], h[3], y); const e = s < 0 ? h[2] : h[0]; this.rail(e, h[1], e, h[3], y); }
    // 奥の壁の光
    for (let i = 0; i < 12; i++) this.add('lit', Box(4.6, .06, .05), 319.6 + i * 7.3, y + 4.4, -231.7, 0x40e0a0);
  },

  // 駅の両わきの建物。線路は、この中へ入って見えなくなる
  around(W) {
    const r = seeded(777), F = W.b.far; W.b.far = true; for (const s of [-1, 1]) {
      const x = s < 0 ? 292.6 : 427.4; for (const [z, d, h, c] of [[-178, 28, 25, 0xc4d4ea], [-213, 40, 31, 0xa8c0de]]) { W.b.add('plaster', Box(29, 5, d), xf(x, 2.5, z), 0xe4e9f2); W.b.add('tower', Box(27.6, h - 5, d - 1), xf(x, (h + 5) / 2, z), c); W.b.add('metal', Box(29.4, .4, d + .4), xf(x, 5, z), 0x2a3040); W.b.add('metal', Box(28, .5, d), xf(x, h, z), 0x2a3040); W.b.add('lit', Box(28.1, .14, d - .6), xf(x, h - 1.2, z), 0x48dcf0); const q = World.solid(x - 14.5, 0, z - d / 2, x + 14.5, h, z + d / 2, 'concrete'); q.far = 1; } for (let i = 0; i < 5; i++) W.b.add('glass', Box(4.4, 3, .08), xf(x - 11.6 + i * 5.8, 2.6, -163.96), 0x4a6a88);
      for (let i = 0; i < 4; i++) { const X = s < 0 ? 264 - i * 24 : 456 + i * 24, h = 30 + r() * 34; W.b.add('tower', Box(23.6, h, 30), xf(X, h / 2, -221 - r() * 4), pick2(r, [0xc4d4ea, 0xa8c0de, 0xd8dce8, 0x90a8c8])); W.b.add('lit', Box(23.7, .2, 30.1), xf(X, h - 1.5, -221), pick2(r, [0x40f0c0, 0x50b0ff, 0xa070ff])); }
      World.solid(s < 0 ? 276 : 413, 0, -172, s < 0 ? 307 : 444, 4, -163.9, 'concrete');
    } for (let i = 0; i < 7; i++) { const h = 40 + r() * 34; W.b.add('tower', Box(16, h, 14), xf(306 + i * 18, h / 2, -248 - r() * 10), pick2(r, [0xc4d4ea, 0xa8c0de, 0xd8dce8])); } W.b.far = F;
  },
  quadLogo(x, y, z, w, h, k) { const i = this.SI[k]; this.quad(this.cur.sg, x, y, z, 0, w, h, [(i & 1) * .5 + .002, 1 - ((i >> 1) + 1) / 32 + .0005, .496, 1 / 32 - .001]); },
};
// 店や案内の文字。[文字, 地, 字, 英字（小さく添える）]
Term.SIGNS = {
  name: ['極光市中央駅', '#0f1a34', '#eaf6ff', 'AURORA CENTRAL TERMINAL'], en: ['AURORA CENTRAL TERMINAL', '#0f1a34', '#7ff0ff'], bus: ['バスのりば', '#18264a', '#fff', 'BUS TERMINAL'], taxi: ['タクシーのりば', '#18264a', '#ffd060', 'TAXI'], under: ['地下交通連絡通路', '#18264a', '#fff', 'UNDERGROUND PASSAGE'], staff: ['関係者以外立入禁止', '#e8ecf4', '#c02038', 'STAFF ONLY'], b1: ['B1F 地下商業街', '#e88030', '#fff', 'UNDERGROUND MALL'], stairs: ['階段', '#18264a', '#fff', 'STAIRS'], lift: ['エレベーター', '#18264a', '#fff', 'ELEVATOR'], deck: ['歩道橋', '#18264a', '#7ff0ff', 'SKY DECK'],
  city: ['1・2 市内線', '#0a3a30', '#50f0b0', 'CITY LINE'], area: ['3・4 広域線', '#40200c', '#ffa060', 'REGIONAL LINE'], express: ['5・6 都市間高速鉄道', '#1e1448', '#c0b0ff', 'INTERCITY EXPRESS'], gateW: ['広域線 改札', '#40200c', '#ffa060', 'REGIONAL LINE GATE'], gateE: ['市内線・高速鉄道 改札', '#101c40', '#80f0ff', 'CITY / INTERCITY GATE'],
  info: ['総合案内所', '#0f1a34', '#7ff0ff', 'INFORMATION'], tour: ['観光案内所', '#0a4a5a', '#fff', 'TOURIST CENTER'], office: ['駅員窓口', '#18264a', '#fff', 'STATION OFFICE'], atm: ['ATM 極光銀行', '#103a7a', '#fff', 'BANKING'], locker: ['コインロッカー', '#18264a', '#ffd060', 'LOCKERS'], meet: ['待ち合わせ広場', '#18264a', '#fff', 'MEETING POINT'], wait: ['待合室', '#18264a', '#fff', 'WAITING ROOM'], crew: ['駅員室', '#e8ecf4', '#18264a', 'STATION STAFF'], vend: ['自動販売機', '#18264a', '#80f0ff', 'VENDING'], wc: ['お手洗い', '#18264a', '#fff', 'RESTROOM'], up4: ['3F 商業フロア', '#4a2a6a', '#fff', 'GRAND MALL'], up5: ['4F 展望・レストラン', '#4a3418', '#ffdca0', 'SKY LOUNGE'], up3: ['1F 中央大ホール・改札', '#0f1a34', '#7ff0ff', 'GRAND HALL / GATES'], rest: ['休憩スペース', '#18264a', '#fff', 'REST AREA'],
  store: ['LUMI MART', '#f4f8fa', '#0a8a9a', 'ルミマート 24H'], bakery: ['麦ノ音', '#5a3420', '#ffe4b0', 'MUGINONE BAKERY'], burger: ['COMET BURGER', '#d02838', '#fff0c0', 'コメットバーガー'], kissa: ['珈琲 地下水脈', '#1c2a24', '#c8e0b0', 'CHIKASUIMYAKU COFFEE'], goods: ['いろは雑貨', '#f8d8dc', '#a03858', 'IROHA ZAKKA'], super: ['フレッシュ極光', '#1a7a40', '#fff', 'FRESH KYOKKO'],
  mode: ['VEIL & LINE', '#101014', '#f0e4d0', 'ヴェール アンド ライン'], gadget: ['PULSE ELECTRONICS', '#eef4ff', '#2050e0', 'パルス電子'], cafe4: ['CAFÉ HALO', '#e8e0d0', '#3a2a20', 'カフェ ハロ'], resto4: ['洋食 銀の匙', '#6a1820', '#ffe8c0', 'GIN NO SAJI'], living: ['暮らしの器 ツムギ', '#e4ddd0', '#4a5a40', 'TSUMUGI LIVING'], book: ['頁堂書店', '#20304a', '#f4e8c8', 'PAGE-DO BOOKS'], game: ['GAME GALAXY', '#160a38', '#ff70e0', 'ゲームギャラクシー'],
  view: ['展望スペース', '#3a2c1c', '#ffe0a8', 'OBSERVATION DECK'], grand: ['天蓋 TENGAI', '#1c140e', '#e8c078', 'GRAND DINING'], lounge: ['ラウンジ 薄明', '#2a2030', '#f0d0b0', 'LOUNGE HAKUMEI'], sky: ['空中喫茶 ソラノマ', '#f4ece0', '#8a5a30', 'SORANOMA'], event: ['極光ホール', '#2c2018', '#ffd890', 'EVENT SPACE'],
};
Object.assign(Term, {
  atlas() {
    this.SI = {}; Object.keys(this.SIGNS).forEach((k, i) => { this.SI[k] = i; }); const F = '"Hiragino Sans","Noto Sans CJK JP","Yu Gothic",sans-serif', L = Object.values(this.SIGNS);
    const t = Tex.canvas([1024, 4096], g => L.forEach(([a, bg, fg, en], i) => { const x = (i & 1) * 512, y = (i >> 1) * 128; g.fillStyle = bg; g.fillRect(x, y, 512, 128); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = en ? 62 : 58; do { g.font = `900 ${s}px ${F}`; s -= 2; } while (g.measureText(a).width > 474); g.fillText(a, x + 256, y + (en ? 54 : 66)); if (en) { let e = 24; g.globalAlpha = .85; do { g.font = `700 ${e}px ${F}`; e--; } while (g.measureText(en).width > 460); g.fillText(en, x + 256, y + 104); g.globalAlpha = 1; } }));
    t.anisotropy = 4; this.signM = new THREE.MeshBasicMaterial({ map: t }); this.signM.color.setScalar(1.3);
    // 大型広告8種。人物は使わず、形と文字だけで組む
    const A = [['極光ソーダ', '光る、ひとくち。', '#0a3a5a', '#50f0c0', 0], ['VEIL & LINE', '秋の一着、3Fへ', '#101014', '#e8c8a0', 1], ['都市間高速鉄道', '次の街まで、一瞬。', '#1e1448', '#a090ff', 2], ['天蓋 TENGAI', '雲の上の晩餐', '#2a1810', '#ffc070', 3], ['PULSE 9', '未来を、耳元に。', '#e8f0ff', '#2050e0', 4], ['COMET BURGER', '彗星級の肉厚', '#d02838', '#ffe070', 5], ['極光美術館', '北の光展', '#d8e4f0', '#e04870', 6], ['GAME GALAXY', '3Fで遊ぼう', '#160a38', '#ff70e0', 7]];
    const ad = Tex.canvas([1024, 1024], g => A.forEach(([a, b, bg, fg, k], i) => {
      const x = (i % 4) * 256, y = (i >> 2) * 512, dk = parseInt(bg.slice(1, 3), 16) < 140; g.save(); g.beginPath(); g.rect(x, y, 256, 512); g.clip(); g.fillStyle = bg; g.fillRect(x, y, 256, 512); g.translate(x + 128, y + 210); g.fillStyle = g.strokeStyle = fg; g.lineWidth = 10;
      if (k === 0) { for (let j = 0; j < 3; j++) { g.globalAlpha = .25 + j * .2; g.beginPath(); g.ellipse(0, -20 - j * 24, 150 - j * 30, 40, -.4, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#eafcff'; g.fillRect(-34, -90, 68, 170); g.fillStyle = fg; g.fillRect(-34, -20, 68, 70); g.fillRect(-16, -124, 32, 34); } if (k === 1) { g.beginPath(); g.moveTo(-30, -120); g.lineTo(30, -120); g.lineTo(80, 110); g.lineTo(-80, 110); g.fill(); g.fillStyle = bg; g.fillRect(-4, -100, 8, 210); } if (k === 2) { for (let j = 0; j < 9; j++) { g.globalAlpha = .2 + j * .08; g.fillRect(-140, -110 + j * 22, 280, 5); } g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-128, 40); g.quadraticCurveTo(-20, -60, 128, -60); g.lineTo(128, 40); g.fill(); g.fillStyle = bg; g.fillRect(10, -36, 118, 26); }
      if (k === 3) { g.beginPath(); g.arc(0, -40, 70, 0, 7); g.fill(); g.fillStyle = '#fff4e0'; g.beginPath(); g.ellipse(0, 60, 110, 26, 0, 0, 7); g.fill(); g.fillStyle = '#c04030'; g.beginPath(); g.ellipse(0, 48, 46, 16, 0, 0, 7); g.fill(); } if (k === 4) { g.beginPath(); g.arc(0, -20, 84, Math.PI, 0); g.stroke(); g.fillRect(-104, -26, 34, 90); g.fillRect(70, -26, 34, 90); } if (k === 5) { g.fillStyle = '#e8a040'; g.beginPath(); g.ellipse(0, -50, 90, 60, 0, Math.PI, 0); g.fill(); g.fillStyle = '#50b050'; g.fillRect(-96, -48, 192, 16); g.fillStyle = '#6a3018'; g.fillRect(-92, -30, 184, 34); g.fillStyle = fg; g.fillRect(-96, 4, 192, 14); g.fillStyle = '#e8a040'; g.fillRect(-90, 20, 180, 34); }
      if (k === 6) { for (let j = 0; j < 5; j++) { g.fillStyle = ['#e04870', '#40a0c0', '#f0b040', '#5060b0', '#50b090'][j]; g.save(); g.rotate(j * 1.3); g.fillRect(-20, -110, 60, 130); g.restore(); } } if (k === 7) { for (let j = 0; j < 4; j++) { g.strokeStyle = ['#ff70e0', '#50f0ff', '#ffe060', '#a080ff'][j]; g.strokeRect(-100 + j * 22, -110 + j * 22, 200 - j * 44, 200 - j * 44); } }
      g.fillStyle = dk ? '#fff' : '#182040'; g.textAlign = 'center'; let s = 38; do { g.font = `900 ${s}px ${F}`; s -= 2; } while (g.measureText(a).width > 230); g.fillText(a, 0, 180); g.font = `700 20px ${F}`; g.fillStyle = fg; g.fillText(b, 0, 216); g.fillRect(-100, 246, 200, 4); g.restore();
    })); ad.anisotropy = 4; this.adM = new THREE.MeshBasicMaterial({ map: ad }); this.adM.color.setScalar(1.2);
    this.glassM = new THREE.MeshBasicMaterial({ color: 0xa8dcf4, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide });
  },
  // 区画を網にして街へ置く
  finish(p) {
    const g = p.g = new THREE.Group(), M = World.mats, put = (geo, m, o = {}) => { const q = new THREE.Mesh(geo, m); q.matrixAutoUpdate = false; Object.assign(q, o); g.add(q); return q; };
    for (const k in p.b.parts) put(slim(p.b.geometry(k, UVS[k])), M[k], { receiveShadow: true, castShadow: !!p.cast && !['lit', 'shop'].includes(k) }); if (p.gs.parts.g) put(slim(p.gs.geometry('g', 1)), this.glassM, { renderOrder: 5 });
    const flat = (o, m, n) => { if (!o.p.length) return; const a = new THREE.BufferGeometry(); a.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); a.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2)); if (o.c) a.setAttribute('color', new THREE.Float32BufferAttribute(o.c, 3)); put(a, m, { renderOrder: n }); }; flat(p.sg, this.signM, 0); flat(p.ad, this.adM, 0); flat(p.gl, World.glowM, 2);
    p.bb = new THREE.Box3(); for (const m of g.children) { m.geometry.boundingBox || m.geometry.computeBoundingBox(); p.bb.union(m.geometry.boundingBox); } p.b = p.gs = p.sg = p.ad = p.gl = null; World.scene.add(g); return p;
  },
});
// 外から見える部分を先に置き、残りは近づいたときに少しずつ作る
Term.init = function () { for (const p of this.parts) this.finish(p); };

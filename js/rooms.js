// 街に増やした、中に入れる店と建物。もとの建物の場所を部屋に置き換える。City（city.js）に足す
// 室内の家具は「入口から見た向き」で並べるので、どの面に入口があっても同じ書き方で組める
const SWAPS = [
  { p: [-35, 41], side: 'n', id: 'furn', name: '家具 月の舟', f: 'inFurn' }, { p: [41, 10], side: 'w', id: 'cafe', name: '喫茶 夕凪', f: 'inCafe' }, { p: [-24, -79], side: 's', id: 'pharm', name: '薬局 白つめ草', f: 'inPharm' },
  { p: [-135.5, 50], side: 'w', id: 'book', name: '古書 よみさし', f: 'inBook' }, { p: [-123, 73.5], side: 's', id: 'bath', name: '黄昏湯', f: 'inBath' }, { p: [100, 43], side: 'n', id: 'ware3', name: '臨海第三倉庫', f: 'inWare' }, { p: [131, -35], side: 'n', id: 'factory', name: '黄昏製作所', f: 'inFactory' },
];
// 店主の立ち位置は、建物を組んだときに決まる
const seat = (who, x, z, yaw, name, on = DAY4) => { CAST[who].at = Object.fromEntries(DAY4.map(p => [p, on.includes(p) ? [x, z, yaw, name] : null])); };
Object.assign(City, {
  // もとの建物と同じ数だけ乱数を進めるため、描かずに1度組んでから部屋を建てる
  swap(W, r, x0, z0, x1, z1, h, run) {
    const q = SWAPS.find(s => !s.done && s.p[0] > x0 && s.p[0] < x1 && s.p[1] > z0 && s.p[1] < z1); if (!q) return false; q.done = 1; const keep = { b: W.b, stamp: W.stamp, solid: W.solid, sign: W.sign, glow: W.glow }, V = this.vents.length;
    W.b = { far: false, add() { return this; } }; W.stamp = W.sign = W.glow = () => {}; W.solid = () => ({}); try { run(); } finally { Object.assign(W, keep); this.vents.length = V; } this[q.f](W, seeded(x0 * 13 + z0 | 0), this.frame(W, x0, z0, x1, z1, q.side), q, h); return true;
  },
  // 入口の面を手前とした座標。a: 横、b: 入口からの奥行き
  frame(W, x0, z0, x1, z1, side) {
    const q = { s: 0, e: 1, n: 2, w: 3 }[side], ry = [0, Math.PI / 2, Math.PI, -Math.PI / 2][q], s = [0, 1, 0, -1][q], c = [1, 0, -1, 0][q], w = q % 2 ? z1 - z0 : x1 - x0, d = q % 2 ? x1 - x0 : z1 - z0, ox = (x0 + x1) / 2 + s * d / 2, oz = (z0 + z1) / 2 + c * d / 2, f = this.fur, X = q % 2;
    const at = (a, b) => [ox + a * c - b * s, oz - a * s - b * c]; return {
      x0, z0, x1, z1, side, q, ry, w, d, at, along: a => X ? -a * s : a * c, yaw: k => ry + k * Math.PI / 2,
      B(m, a, y, b, W, h, D, k, sol) { const [x, z] = at(a, b); return f.B(m, x, y, z, X ? D : W, h, X ? W : D, k, sol); }, add(m, g, a, y, b, k, rx = 0, r = 0, rz = 0) { const [x, z] = at(a, b); W.b.add(m, g, xf(x, y, z, rx, ry + r, rz), k); },
      table(a, b, W = 1.2, D = .8, k, h) { const [x, z] = at(a, b); f.table(x, z, X ? D : W, X ? W : D, k, h); }, stool(a, b, k) { f.stool(...at(a, b), k); }, chair(a, b, k, c) { f.chair(...at(a, b), (k + q) % 4, c); }, sofa(a, b, k, W, c) { f.sofa(...at(a, b), (k + q) % 4, W, c); },
      shelf(a, b, turn, len, h, c, r, g) { f.shelf(...at(a, b), !!turn === !!X ? 'x' : 'z', len, h, c, r, g); }, lamp(a, y, b, c) { const [x, z] = at(a, b); f.lampS(x, y, z, c); }, plant(a, b) { f.plantP(...at(a, b)); }, poster(a, y, b, k, W, h, bg, fg) { const [x, z] = at(a, b); f.poster(x, y, z, ry + k * Math.PI / 2, W, h, bg, fg); },
      sign(a, y, b, k, W1, h, i) { const [x, z] = at(a, b); W.sign(x, y, z, ry + k * Math.PI / 2, W1, h, i); }, spot(id, a, b, label, act, r) { City.spot(id, ...at(a, b), label, act, 0, r); }, glow(a, b, s, c) { const [x, z] = at(a, b); W.glow(x, .066, z, s, s, c); }, seat(who, a, b, k, name, on) { seat(who, ...at(a, b), ry + k * Math.PI / 2, name, on); },
    };
  },
  // 部屋の殻。入口と窓の位置も、入口から見た横の位置で決める
  shell(W, r, L, q, h, o) {
    const da = o.door ?? -L.w * .22, dw = o.dw || 1.9, wa = o.wa ?? L.w * .2, ww = o.ww ?? L.w * .42, sd = o.faces || { [L.side]: 'road' }; this.room(W, r, q.id, q.name, L.x0, L.z0, L.x1, L.z1, { doors: [[L.side, L.along(da), dw]], wins: ww ? [[L.side, L.along(wa), ww, o.wy ?? .8, 2.6]] : [], h, neon: .9, icon: '店', ...o, faces: sd }); W.b.far = false; if (o.sign) L.sign(o.sa ?? 0, 3.2, -.16, 0, Math.min(L.w * .6, 5.4), Math.min(L.w * .6, 5.4) / 4, o.sign);
  },
  counter(L, a, b, w, c, top) { L.B('wood', a, 0, b, w, 1, .7, c, 1); L.B('wood', a, 1, b, w + .16, .05, .86, top); },

  // 家具屋：小さな部屋の見本が並ぶ
  inFurn(W, r, L, q, h) {
    this.shell(W, r, L, q, h, { out: 0x5a7a84, trim: 0x6a4a34, floor: 0xb08458, light: 0xffe4c0, sign: 44, icon: '具', faces: { n: 'road', w: 'alley', e: 'alley' } }); const w = L.w / 2, D = L.d; this.counter(L, 1.6, D - 3, 3.6, 0x8a5a3a, 0xd8b088); L.B('metal', 2.8, 1.05, D - 3, .4, .26, .36, 0x33323a); L.shelf(1.6, D - .65, 0, 5, 2.1, 0x7a543c, r); L.seat('kiku', 1.4, D - 1.75, 0, q.name, ['dawn', 'noon', 'dusk']); L.spot('furn', 1.4, D - 4, q.name, 'shop');
    L.sofa(-w + 1.1, 5, 1, 2.2, 0xd8623c); L.table(-w + 2.7, 5, .7, 1.1, 0x5a3a2c, .42); L.B('cloth', -w + 2.4, .055, 5, 3, .012, 2.8, 0x2f6a78); L.chair(-w + 1, D - 1.4, 1, 0x2f8a7a); L.chair(-w + 2, D - 1.2, 0, 0xe0a030); L.plant(w - .9, 1); L.plant(-w + .9, 1.4);
    L.B('wood', w - 1.2, .1, 4.4, 1.5, .3, 2.2, 0x6a4a34, 1); L.B('cloth', w - 1.2, .4, 4.4, 1.45, .18, 2.15, 0xf0ece8); L.B('cloth', w - 1.2, .56, 4.1, 1.5, .08, 1.5, 0x3a5a9a); for (const [a, b, c] of [[-1.4, 3, 0xffc070], [-w + 2.7, 5, 0xffa060], [1.6, D - 3, 0xffd8a0], [w - 1.2, 3.4, 0xffb0a0]]) L.lamp(a, 2.3, b, c); L.poster(-w + .38, 2.1, D - 2, 1, .9, 1.1, 0xf3e6cf, 0x2f6a78);
  },
  // 喫茶店：窓ぎわの席と、長いカウンター
  inCafe(W, r, L, q, h) {
    this.shell(W, r, L, q, h, { out: 0x8a4a3a, trim: 0x5a2e22, floor: 0x7a4e34, light: 0xffd4a0, sign: 0, icon: '珈', faces: { w: 'road', s: 'road', e: 'road' } }); L.sign(0, 3.2, -.16, 0, 5, 1.25, 0); const w = L.w / 2, D = L.d; this.counter(L, .4, D - 2.7, 6, 0x5a2e22, 0xb0784a); for (let i = 0; i < 5; i++) L.stool(-1.9 + i * 1.15, D - 3.8, 0x9c2438); L.seat('natsume', .6, D - 1.6, 0, q.name, ['dawn', 'noon', 'dusk']); L.spot('cafe', .6, D - 4.1, q.name, 'shop');
    L.B('metal', -1.6, 1.05, D - 2.6, .7, .5, .5, 0xb8bcc4); L.B('lit', -1.6, 1.3, D - 2.86, .4, .08, .02, 0xff7a4a); for (const y of [1.3, 1.8, 2.3]) { L.B('wood', .4, y, D - .5, 5.6, .05, .3, 0x4a2418); for (let i = 0; i < 12; i++) if (r() < .85) { const g = L.at(-2.1 + i * .45, D - .5); W.b.add(i % 3 ? 'cloth' : 'glass', Cyl(.07, .055, .13, 10), xf(g[0], y + .11, g[1]), pick2(r, [0xf4f0ea, 0xd8623c, 0x2f6a78, 0x8a5a3a])); } }
    for (const [a, b] of [[w - 1.7, 2], [w - 1.7, 4.6], [.6, 2.2]]) { L.table(a, b, .9, .9, 0x6a3e28); L.chair(a - .95, b, 1, 0x9c2438); L.chair(a + .95, b, 3, 0x9c2438); L.lamp(a, 2.1, b, 0xffb060); L.add('cloth', Cyl(.05, .04, .08, 10), a + .1, .79, b, 0xf4f0ea); } L.B('wood', -w + .8, 0, D - 4.4, .7, 1.1, 1.8, 0x3a1e16, 1); L.B('lit', -w + 1.17, .5, D - 4.4, .02, .3, 1.2, 0xffb040); L.plant(-w + .9, 1.3); L.poster(-w + .38, 2, 3.4, 1, 1, .8, 0x2a1c48, 0xffa050); L.poster(-w + .38, 2, 4.9, 1, .7, .9, 0xf3e6cf, 0x9c2438);
  },
  inPharm(W, r, L, q, h) {
    this.shell(W, r, L, q, h, { out: 0xd8e8e0, floorM: 'pave', floor: 0xeef4f2, ceil: 0xd8e0e0, light: 0xeafff6, sign: 46, icon: '薬', faces: { s: 'road', n: 'alley', e: 'road' }, wy: .5 }); const w = L.w / 2, D = L.d; this.counter(L, .8, D - 3, 5, 0xe8f0ec, 0x2f9a7a); L.B('metal', 2.4, 1.05, D - 3, .4, .28, .36, 0x33323a); L.shelf(.8, D - .65, 0, 7, 2.3, 0xe8ecec, r); L.seat('ichika', .8, D - 1.8, 0, q.name); L.spot('pharm', .8, D - 4, q.name, 'shop');
    for (const a of [1.2, 3.4]) L.shelf(a, 4.4, 1, 3.4, 1.4, 0xe8ecec, r); L.B('lit', -w + .42, 1.9, D / 2, .04, .9, .3, 0x30e09a); L.B('lit', -w + .42, 2.2, D / 2, .04, .3, .9, 0x30e09a); L.sofa(-w + .95, D - 3.4, 1, 2, 0x4aa890); L.plant(-w + .9, 1.2); L.B('metal', w - .8, 0, D - 1.2, .8, 1.8, .7, 0xe8ecf0, 1); L.poster(w - .38, 2, 4.4, 3, .8, 1.1, 0xf4f8f4, 0x2f9a7a);
  },
  // 古書店：天井までの棚と、積み上がった本
  inBook(W, r, L, q, h) {
    this.shell(W, r, L, q, h, { out: 0x5a4a3a, trim: 0x3a261a, floor: 0x5a3c28, light: 0xffcc90, sign: 45, icon: '本', faces: { w: 'road', n: 'alley', s: 'alley', e: 'alley' }, ww: L.w * .3 }); const w = L.w / 2, D = L.d; this.counter(L, w - 2, D - 2.5, 2.4, 0x3a261a, 0x7a543c); L.seat('fumi', w - 2, D - 1.4, 0, q.name, ['noon', 'dusk']); L.spot('book', w - 2.1, D - 3.5, q.name, 'shop'); L.lamp(w - 2, 2, D - 2.5, 0xffb060);
    const books = (a, b, t, len) => { L.B('wood', a, 0, b, t ? .4 : len, 2.9, t ? len : .4, 0x3a261a, 1); for (let y = 0; y < 6; y++) for (let k = -len / 2 + .12; k < len / 2 - .1; k += .13 + r() * .05) for (const s of [-1, 1]) if (r() < .9) { const g = .26 + r() * .1, c = pick2(r, [0x7a2a2a, 0x2a4a6a, 0x4a6a3a, 0xb8904a, 0x5a3a6a, 0xd8ccb0, 0x33302c]); t ? L.B('cloth', a + s * .2, .14 + y * .46, b + k, .06, g, .1, c) : L.B('cloth', a + k, .14 + y * .46, b + s * .2, .1, g, .06, c); } };
    books(-w + .62, D / 2 + .8, 1, D - 3.4); books(-.6, D / 2 + .5, 1, D - 4.6); books(0, D - .62, 0, 3); for (let i = 0; i < 9; i++) { const a = w - .7 - r() * .5, b = 1.4 + i * .42; for (let k = 0; k < 3 + r() * 5; k++) L.B('cloth', a + r() * .06, k * .07, b, .26, .065, .34, pick2(r, [0x7a2a2a, 0x2a4a6a, 0xb8904a, 0xd8ccb0])); } L.chair(w - 2, 2.6, 0, 0x7a3a2a);
  },
  // 銭湯：湯につかると体力が戻る
  inBath(W, r, L, q, h) {
    this.shell(W, r, L, q, Math.max(h, 7), { out: 0xd8d0c0, floorM: 'pave', floor: 0xd8ecec, inn: 0xe8f4f4, light: 0xeafaff, sign: 47, icon: '湯', ww: 0, door: 0, faces: { s: 'road', n: 'alley', w: 'alley', e: 'alley' } }); const w = L.w / 2, D = L.d; for (const s of [-1, 1]) L.B('cloth', s * .55, 1.7, -.2, .9, .7, .03, 0x2a4a9a);
    L.B('plaster', 0, 0, D - 1.9, L.w - 1, .55, .24, 0xb8d8dc, 1); L.B('glass', 0, .44, D - 1.05, L.w - 1, .03, 1.5, 0x58b8c4); L.B('plaster', 0, 0, D - .9, L.w - 1, .4, 1.3, 0xa8ccd0); L.B('cloth', 0, 1.2, D - .4, L.w - 1, 1.9, .03, 0x3a78b8); L.add('cloth', new THREE.ConeGeometry(1.7, 1.1, 4), 0, 1.86, D - .46, 0xf4f8fc, 0, Math.PI / 4, 0); L.B('cloth', 0, 1.2, D - .43, L.w - 1, .34, .03, 0x2a5a98); L.add('lit', new THREE.SphereGeometry(.26, 12, 8), w - 1.8, 2.7, D - .5, 0xff9a50);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const b = 3 + i * 1.1; L.B('plaster', s * (w - .5), .5, b, .3, .1, .8, 0xb8d8dc); L.B('glass', s * (w - .39), 1, b, .02, .6, .5, 0xb8d0e0); L.add('metal', Cyl(.02, .02, .3, 6), s * (w - .55), .8, b, 0xc8ccd4, 0, 0, 1.2); L.add('wood', Cyl(.16, .13, .16, 12), s * (w - 1), .14, b, 0xe0b040); L.add('wood', Cyl(.17, .17, .26, 12), s * (w - 1.25), .14, b + .4, 0xd8b888); } L.B('wood', -w + 1, 0, 1.2, 1.1, 1.2, .6, 0x7a543c, 1); L.shelf(w - .9, 1.2, 0, 1.2, 1.7, 0x7a543c, r); L.glow(0, D - 1.6, 5, 0x1c4c58); L.spot('bath', 0, D - 2.7, '湯につかる', 'bath', 2);
  },
  inWare(W, r, L, q, h) { // 倉庫：木箱の列と、奥の隠し荷
    this.shell(W, r, L, q, h, { out: 0xa85444, floorM: 'concrete', floor: 0x8a8690, light: 0xffe0b0, icon: '倉', mat: 'brick', top: 0xa85444, neon: .3, door: 0, dw: 3, ww: 0, faces: { n: 'road', s: 'road', w: 'road', e: 'road' }, sign: 39 }); const w = L.w / 2, D = L.d; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) L.shelf(s * (w - 3.4), 4 + k * 4.6, 0, 4.6, 2.5, 0x5a6470, r, 2);
    for (const [a, b, s] of [[-2.4, 6, 1.1], [-1.2, 6.4, .9], [2.6, 9.4, 1.1], [2.5, 10.6, 1], [-3, 12.6, 1.1], [0, 14, 1.1], [1.2, 14.2, .9], [4, 5, 1]]) { const [x, z] = L.at(a, Math.min(b, D - 1.4)); this.put.crate(x, z, s); } for (const [a, b] of [[-1.6, 10.4], [-1, 10.9], [w - 1, D - 1.2], [w - 1.7, D - 1.1]]) { const [x, z] = L.at(a, b); this.put.drum(x, z, pick2(r, [0x2c6f98, 0xc84a30, 0xd8a030])); }
    L.B('metal', 0, 0, D - .9, 1.4, .6, .7, 0x4a6a3a, 1); L.B('lit', 0, .45, D - 1.27, 1.44, .05, .04, 0x38ffd0); L.spot(q.id, 0, D - 2, '木箱の弾薬を受け取る', 'cache'); for (const b of [4, 9, 14]) L.lamp(0, 2.6, Math.min(b, D - 2));
  },
  inFactory(W, r, L, q, h) { // 工場：組み立て中の街灯が並ぶ
    this.shell(W, r, L, q, h, { out: 0xa8846a, floorM: 'concrete', floor: 0x8e8a94, light: 0xfff0c8, icon: '工', mat: 'corr', top: 0xa8846a, neon: 0, door: 0, dw: 3, ww: 0, faces: { n: 'alley' } }); const w = L.w / 2, D = L.d;
    for (let k = 0; k < 3; k++) { const b = 6 + k * 7; for (const s of [-1, 1]) { L.B('metal', s * (w - 2.4), 0, b, 2, 1.7, 3, [0x3a7a6a, 0x4a6a8a, 0x3a7a6a][k], 1); L.B('metal', s * (w - 2.4), 1.7, b, 1.2, .7, 1.4, 0xe0a030); L.B('lit', s * (w - 3.43), 1.1, b - .6, .03, .3, .5, 0x40e0a0); L.B('lit', s * (w - 3.43), 1.1, b + .3, .03, .14, .14, 0xff5040); } } L.B('metal', 0, .7, D / 2 + 1, 1.2, .12, D - 11, 0x33323a, 1); for (let b = 6; b < D - 4; b += 2.2) { L.B('metal', 0, 0, b, .9, .7, .1, 0x5a6070); L.B('metal', 0, .82, b, .3, .16, .9, 0x2a2932); L.B('lit', 0, .98, b, .22, .04, .7, 0xffd890); }
    L.shelf(-w + 3, D - .7, 0, 4.5, 2.4, 0x5a6470, r, 2); L.shelf(w - 3, D - .7, 0, 4.5, 2.4, 0x5a6470, r, 2); L.B('metal', w - 1.2, 0, 2, 1.2, .6, .8, 0x4a6a3a, 1); L.B('lit', w - 1.2, .45, 2.41, 1.24, .05, .03, 0x38ffd0); L.spot(q.id, w - 1.4, 3.2, '工具箱の弾薬を受け取る', 'cache'); for (const b of [4, 11, 18, 25]) L.lamp(0, 2.7, Math.min(b, D - 2), 0xfff0c0);
  },
});

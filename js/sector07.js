// 禁忌指定個体の戦場：街とは切り離した、1体ごとの専用フィールド。出入り、空、囲い、カメラの演出はどの戦場でも共通で、景色と入場の流れだけを FIELDS に書く
// 戦場を足すとき：FIELDS に1つ足し、TABOO（taboo.js）の field にその名前を書く。場所は、街の建物も判定もない空き地にする
// ここにあるのは「旧払暁市 第七重工区」。直径116mの丸い床を、工場、煙突、クレーン、配管、封鎖の柵が囲む
const FIELDS = {}, _fm = new THREE.Matrix4(), _fq = new THREE.Quaternion();
// 組み立ての道具。place: 部品をまとめて置く場所、bar: 2点を結ぶ角材、truss: 斜めの入った骨組み
class Yard {
  constructor(X, Z) { this.X = X; this.Z = Z; this.b = new Builder(); this.M = new THREE.Matrix4(); }
  place(x, z, ry = 0, y = 0) { this.M = xf(this.X + x, y, this.Z + z, 0, ry); return this; }
  add(m, g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { this.b.add(m, g, this.M.clone().multiply(xf(x, y, z, rx, ry, rz)), c); return this; }
  box(m, w, h, d, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { return this.add(m, Box(w, h, d), c, x, y, z, rx, ry, rz); }
  cyl(m, r1, r2, h, c, x = 0, y = 0, z = 0, n = 12, rx = 0, ry = 0, rz = 0) { return this.add(m, Cyl(r1, r2, h, n), c, x, y, z, rx, ry, rz); }
  bar(m, a, b, w, c, d = w) { const A = new V3(...a), D = new V3(...b).sub(A), L = D.length(); _fq.setFromUnitVectors(new V3(0, 1, 0), D.clone().normalize()); this.b.add(m, Box(w, L, d), this.M.clone().multiply(_fm.compose(A.addScaledVector(D, .5), _fq, new V3(1, 1, 1))), c); return this; }
  pipe(m, a, b, r, c, n = 10) { const A = new V3(...a), D = new V3(...b).sub(A), L = D.length(); _fq.setFromUnitVectors(new V3(0, 1, 0), D.clone().normalize()); this.b.add(m, Cyl(r, r, L, n, true), this.M.clone().multiply(_fm.compose(A.addScaledVector(D, .5), _fq, new V3(1, 1, 1))), c); return this; }
  // 四角い柱の骨組み。a から b へ、太さ w、n 段
  truss(a, b, w, n, c, t = .22) {
    const A = new V3(...a), D = new V3(...b).sub(A), d = D.clone().normalize(), u = Math.abs(d.y) > .9 ? new V3(1, 0, 0) : new V3(0, 1, 0), s = new V3().crossVectors(d, u).normalize(), h = w / 2; u.crossVectors(s, d).normalize(); const P = (k, i, j) => A.clone().addScaledVector(D, k).addScaledVector(s, i * h).addScaledVector(u, j * h).toArray();
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.bar('metal', P(0, i, j), P(1, i, j), t, c); for (let k = 0; k < n; k++) { const q = k % 2 ? 1 : -1; for (const [i, j, x, y] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) this.bar('metal', P(k / n, q > 0 ? i : x, q > 0 ? j : y), P((k + 1) / n, q > 0 ? x : i, q > 0 ? y : j), t * .6, c); } return this;
  }
  group(shadow) { const g = new THREE.Group(); for (const k in this.b.parts) { const m = new THREE.Mesh(slim(this.b.geometry(k, UVS[k])), World.mats[k]); m.castShadow = shadow && !NOCAST.has(k); m.receiveShadow = !!shadow; m.matrixAutoUpdate = false; g.add(m); } this.b = new Builder(); return g; }
}

// ---- どの戦場でも共通の、出入りと演出 ----
const Field = {
  in: null, g: {}, made: {}, cine: null, k: 0,
  // いま受けている依頼の戦場
  of(j) { return j?.kind === 'taboo' ? FIELDS[Taboo.of(j.id)?.field] || null : null; },
  inside(p, F = this.in) { return !!F && Math.hypot(p.x - F.X, p.z - F.Z) < F.R + 34; },
  build(id) {
    if (this.made[id]) return this.made[id]; const F = FIELDS[id], g = this.made[id] = new THREE.Group(), N = World.N, B = [], r = F.R + 1.2;
    // 歩けるマスを、丸く開ける
    for (let z = -r - 2; z <= r + 2; z++) for (let x = -r - 2; x <= r + 2; x++) { const i = Math.floor(F.X + x - CITY.x0), j = Math.floor(F.Z + z - CITY.z0), d = Math.hypot(i + CITY.x0 + .5 - F.X, j + CITY.z0 + .5 - F.Z); World.grid[j * N + i] = d < F.R - .6 ? 0 : 1; }
    F.solid = (x, z, w, d, h, s = 'metal') => { World.solid(F.X + x - w / 2, 0, F.Z + z - d / 2, F.X + x + w / 2, h, F.Z + z + d / 2, s); B.push([x, z, w / 2 + .42, d / 2 + .42]); };
    const n = 72; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, l = F.R + 3.1; World.solid(F.X + Math.sin(a) * l - 2.6, -1, F.Z + Math.cos(a) * l - 2.6, F.X + Math.sin(a) * l + 2.6, 9, F.Z + Math.cos(a) * l + 2.6, 'metal'); }
    F.build(g, F); for (const [x, z, w, d] of B) for (let a = Math.floor(F.Z + z - d); a <= F.Z + z + d; a++) for (let b = Math.floor(F.X + x - w); b <= F.X + x + w; b++) World.grid[(a - CITY.z0) * N + b - CITY.x0] = 1; g.visible = false; G.scene.add(g); return g;
  },
  veil(F) { if (this.in === F) return; const o = this.in; this.in = F; inFugyo.off = !!F; if (o) { this.made[o.id].visible = false; Range.veil(true); } if (F) { this.build(F.id).visible = true; Range.veil(false); } document.body.classList.toggle('fielding', !!F); },
  spawnAt(F) { const i = Math.max(0, Coop.no); return { x: F.X + [0, -2.2, 2.2][i % 3], z: F.Z + F.R - 9, yaw: 0 }; },
  // ---- 入る。読み込みの画面のあいだに、景色と体を本当に組み立てる ----
  enter(j) {
    const F = this.of(j); if (G.fading || G.state !== 'play' || !F) return; Sound.play('gate', { vol: .6, rate: .7 }); this.screen(j); G.fade(() => { if (Roam.job !== j || Duo.out || G.state !== 'play') return this.hide(); const t = Taboo.of(j.id); this.ld = { j, i: 0, t: 0, L: [() => this.build(F.id), () => Titan.get(t.beast), () => Titan.face(t.beast), () => { Haz.init(); if (t.bgm) Music.file(t.bgm).catch(() => {}); for (const n of SHOW[t.beast]?.sfx || []) if (Sound.ctx && !Sound.buf[n]) Sound.gen(n, ...FSFX[n]); }, () => SHOW[t.beast]?.outro.ready?.(), () => { this.place(j, F); }, () => { try { G.R.compile(G.scene, G.camera); } catch (e) {} }] }; this.el.classList.add('on'); });
  },
  place(j, F) { Roam.arrive(this.spawnAt(F)); Arena.clear(); Offer.hide(); G.player.hp = G.maxHp; F.reset?.(F); },
  screen(j) {
    const t = Taboo.of(j.id), F = this.of(j), e = this.el ||= (() => { const d = document.createElement('div'); d.id = 'fdload'; d.setAttribute('role', 'status'); $('app').append(d); return d; })(); e.className = ''; e.innerHTML = `<div class="fdm"></div><small>FORBIDDEN QUEST</small><b>QUEST ${t.no}</b><h2>${F.name}</h2><p>${F.en}</p><div class="fdb"><i></i></div><em>封鎖線を通過しています</em>`; e.hidden = false;
  },
  hide() { this.ld = null; if (this.el) this.el.hidden = true; },
  loading(dt) {
    const l = this.ld; if (!l) return; l.t += dt; if (l.i < l.L.length && l.t > .12 + l.i * .34) { l.L[l.i++](); this.el.querySelector('.fdb i').style.transform = `scaleX(${l.i / l.L.length})`; if (l.i === l.L.length) this.el.querySelector('em').textContent = Coop.size > 1 ? '仲間を待っています' : '作戦区域に入ります'; }
    if (l.i >= l.L.length) { this.set = l.j; if (l.j.stage !== 'go' || Roam.job !== l.j) { this.hide(); G.fading || G.fade(() => {}); } }
  },
  // 毎フレーム、街の処理より先に動く。戦場に入るべき人を入れ、終わった人を外へ出す
  watch(dt) {
    this.loading(dt); const j = Roam.job, F = this.of(j), P = G.player, up = P.hp > 0 && !G.fading, here = this.in && this.inside(P.p); if (F && !Duo.out && up && !this.ld && !(here && this.in === F) && (!Coop.place || Hall.on)) return this.enter(j);
    if (here && (!F || Duo.out) && up && !this.ld) { if ((this.bye = (this.bye || 0) + dt) > 1) { this.bye = 0; this.leave(); } } else this.bye = 0; if (this.in) { Roam.area = areaAt(P.p.x, P.p.z); Roam.dist = districtAt(P.p.x, P.p.z); this.in.tick?.(this.in, dt); }
  },
  // 終わったら、受けた場所（集会所の前）へ戻る
  leave() { G.fade(() => { Titan.now?.hide?.(); if (this.in && this.inside(G.player.p)) { this.veil(null); Roam.arrive({ ...Hall.DOOR, yaw: 0 }); } }); },
  ring(F) { if (Arena.c?.key !== 'field') Arena.set(F.X, F.Z, F.R, 'field'); Arena.shut = !this.cine && !Duo.out; },
  // ---- 演出のカメラ。S: [始まり, 終わり, カメラの位置と行き先, 見る所と行き先, 画角]。座標は戦場の真ん中から。B: 真ん中の代わりにする点と向き ----
  shot(S, t, B) {
    const F = this.in, q = S.find(s => t < s[1]) || S.at(-1), k = clamp((t - q[0]) / (q[1] - q[0]), 0, 1), e = q[7] ? k : k * k * (3 - 2 * k), C = G.camera, a = this._a ||= new V3(), l = this._l ||= new V3(), v = q[2], w = q[3] || v, m = q[4], n = q[5] || m;
    a.set(F.X + lerp(v[0], w[0], e), lerp(v[1], w[1], e), F.Z + lerp(v[2], w[2], e)); l.set(F.X + lerp(m[0], n[0], e), lerp(m[1], n[1], e), F.Z + lerp(m[2], n[2], e)); if (B) for (const q of [a, l]) { const x = q.x - F.X, z = q.z - F.Z; q.x = B.x + x * B.c + z * B.s; q.z = B.z - x * B.s + z * B.c; } a.y = Math.max(.5, a.y); C.position.copy(a); C.lookAt(l); const s = G.trauma * G.trauma, T = G.time * 31; C.rotation.x += Math.sin(T * 1.1) * s * .03; C.rotation.y += Math.sin(T * .93 + 2) * s * .03; C.fov = (q[6] || 50) * (C.aspect < 1 ? 1.45 : 1); C.updateProjectionMatrix(); C.updateMatrixWorld();
  },
  // 演出のあいだは、操作を止めて画面の表示を隠す
  film(on) { if (!!this.cine === !!on) { this.cine = on; return; } this.cine = on; document.body.classList.toggle('cine', !!on); const I = G.input; I.fire = I.pressed = I.ads = false; if (!on) { G.player.v.set(0, 0, 0); G.camera.rotation.z = 0; this.black(0); } },
  black(k) { const e = this.bk ||= (() => { const d = document.createElement('div'); d.id = 'fdblack'; $('app').append(d); return d; })(); if (this.bk0 !== k) { this.bk0 = k; e.style.opacity = k; } },
};

// ---- 旧払暁市 第七重工区 ----
// 空：煤けた赤い夕闇。外の時間によらず、いつも同じ色
TIMES.sector07 = { name: '封鎖区画', dir: [-.74, .5, .2], sunC: C3(1, .56, .4), sun: 2.7, hs: C3(.44, .46, .6), hg: C3(.4, .17, .14), hemi: 2.1, fog: C3(.13, .055, .06), T: C3(.025, .018, .03), A0: C3(.07, .04, .06), A1: C3(.26, .08, .07), H0: C3(.22, .065, .055), H1: C3(.62, .16, .075), SC: C3(.6, .16, .08), C0: C3(.075, .05, .06), C1: C3(.24, .085, .07), L0: C3(.17, .09, .09), L1: C3(.5, .17, .1), stars: 0, win: .4, sign: 1.2, lit: 2.3, glow: 1.4, gun: .85, dust: .75, dens: .0038, aer: .75, shaft: .35, blm: 1, sat: 1.02, lift: C3(.007, .003, .005), gain: C3(1.03, .985, .96), neon: C3(.1, .02, .015) };
FSKY.sector07 = { made: Object.fromEntries(['dawn', 'noon', 'dusk', 'night', 'late'].map(k => [k, TIMES.sector07])) };

const S7 = { iron: 0x34343a, grey: 0x5c5c62, pale: 0x86857f, rust: 0x6e4030, red: 0x8c2620, dark: 0x1c1c21, conc: 0x716c6a, olive: 0x4c5042, warn: 0xc89a2a };
FIELDS.sector07 = {
  id: 'sector07', X: 590, Z: -95, R: 58, name: '旧払暁市 第七重工区', en: 'OLD FAYOU CITY / SECTOR 07', gloom: 'sector07', lamps: 0,
  build(g, F) {
    const { X, Z } = F, r = seeded(707), Y = new Yard(X, Z), C = S7, P = (a, l) => [Math.sin(a) * l, Math.cos(a) * l], rr = (a, b) => a + r() * (b - a), pk = L => L[r() * L.length | 0]; F.lampL = []; const lamp = (x, y, z, s = 1, a = Math.atan2(x, z)) => F.lampL.push([x, y, z, s, a]);
    this.floor(g, F);
    // ---- 囲いの柵。政府軍の封鎖用で、支柱ごとに赤い警告灯が付く ----
    const n = 48, S = []; for (let i = 0; i < n; i++) {
      const a = (i + .5) / n * 6.2832, [x, z] = P(a, 60.4), gate = z > 0 && Math.abs(x) < 9, gap = z < 0 && Math.abs(x) < 9; if (gate || gap) continue; Y.place(x, z, a); const w = 7.7;
      Y.box('concrete', w, .9, 1, C.conc, 0, .45, 0); Y.box('concrete', w, .5, .55, C.conc, 0, 1.1, 0); for (const s of [-1, 1]) Y.box('metal', .3, 5.4, .3, C.iron, s * w / 2, 2.7, 0); Y.box('metal', w, .16, .2, C.iron, 0, 5, 0); Y.box('metal', w, .16, .2, C.iron, 0, 1.5, 0);
      if (r() < .62) Y.box('corr', w - .3, 3.3, .1, pk([C.grey, C.olive, C.rust, C.grey]), 0, 3.25, 0, r() < .2 ? .06 : 0); else for (let k = 0; k < 9; k++) Y.bar('metal', [-w / 2 + k * .86, 1.5, 0], [-w / 2 + k * .86 + (r() < .1 ? .5 : 0), 5, 0], .07, C.iron); Y.add('metal', new THREE.TorusGeometry(.32, .025, 4, 9), C.pale, 0, 5.35, 0, 0, Math.PI / 2); for (let k = -3; k <= 3; k++) Y.add('metal', new THREE.TorusGeometry(.34, .022, 3, 8), C.pale, k * 1.05, 5.35, 0, 0, Math.PI / 2 + .3 * (k % 2)); Y.bar('metal', [-w / 2, 5.35, 0], [w / 2, 5.35, 0], .03, C.pale);
      if (i % 2) { Y.box('metal', .5, .3, .5, C.dark, w / 2, 5.55, 0); lamp(...P(a + 3.85 / 60.4, 60.2).flatMap((v, k) => k ? [5.95, v] : [v])); } if (i % 3 === 0) S.push([a, i % 9 === 0 ? 0 : i % 2 ? 1 : 2, 3.2]);
    }
    g.add(Y.group(false));
    // ---- 搬入門（南）。二枚の引き戸と、外の通路 ----
    for (const s of [-1, 1]) { Y.place(0, 0); Y.box('concrete', 3, 15, 4, C.conc, s * 10.4, 7.5, 61); Y.box('metal', 3.4, .6, 4.4, C.iron, s * 10.4, 15, 61); Y.box('metal', .5, 12, .6, C.warn, s * 8.8, 6, 58.9); for (let k = 0; k < 6; k++) Y.box('metal', .54, .9, .64, C.dark, s * 8.8, 1 + k * 2, 58.9); lamp(s * 10.4, 12.6, 58.6, 1.7, 0); Y.box('metal', 1, .7, .7, C.dark, s * 10.4, 12.6, 58.8); Y.box('corr', .6, 9, 26, C.grey, s * 9.4, 4.5, 76); for (let k = 0; k < 4; k++) { Y.box('metal', .5, 10, .5, C.iron, s * 9, 5, 66 + k * 6.4); Y.box('lit', .1, .16, 2.4, 0xff5a3a, s * 9, 3, 68.6 + k * 6.4); } }
    Y.place(0, 0); Y.box('metal', 24, 2.6, 3, C.iron, 0, 14.2, 61); Y.box('metal', 24.4, .3, 3.4, C.red, 0, 12.8, 61); for (let k = 0; k < 5; k++) Y.bar('metal', [-9 + k * 4.5, 10, 64 + k * 5], [9 - (k % 2) * 3, 10, 64 + k * 5], .3, C.iron); Y.box('metal', 19, .3, 1.4, C.dark, 0, .02, 61);
    g.add(Y.group(false)); const L = F.leaf = []; for (const s of [-1, 1]) { const y = new Yard(0, 0); y.box('metal', 8.8, 11.6, .5, 0x4a4a50, 0, 6, 0); for (let k = 0; k < 4; k++) y.box('metal', 8.6, .4, .8, C.iron, 0, 1 + k * 3.3, 0); for (let k = 0; k < 3; k++) y.box('metal', .4, 11.4, .8, C.iron, -4 + k * 4, 6, 0); y.bar('metal', [-4, 1, -.36], [4, 11, -.36], .35, C.iron); y.bar('metal', [-4, 1, .36], [4, 11, .36], .35, C.iron); for (let k = 0; k < 7; k++) y.box('metal', .62, 1.5, .1, k % 2 ? C.dark : C.warn, -3.9 + k * 1.3, 2.7, -.42, 0, 0, .5); const m = y.group(true); m.position.set(X + s * 4.4, 0, Z + 61); m.s = s; for (const c of m.children) c.matrixAutoUpdate = true; g.add(m); L.push(m); }
    // ---- 中の残骸。低い遮蔽物になる ----
    const truck = (x, z, ry, c) => { Y.place(x, z, ry); for (const s of [-1, 1]) for (const k of [-3, 0, 1.5]) Y.cyl('cloth', .62, .62, .5, 0x17161a, s * 1.15, .55, k, 12, 0, 0, Math.PI / 2); Y.box('metal', 2.2, .4, 8, C.dark, 0, .95, 0); Y.box('metal', 2.6, 1.7, 2.1, c, 0, 1.95, -3); Y.box('metal', 2.3, .8, 1.4, C.dark, 0, 3, -2.8, .1); Y.box('metal', 2.7, 1.1, 5, c, 0, 1.75, 1.2); for (let i = 0; i < 4; i++) Y.bar('metal', [-1.25, 2.3, -.9 + i * 1.4], [-1.2 + (i % 2) * .5, 4, -.9 + i * 1.4], .09, C.iron); for (let i = 0; i < 4; i++) Y.bar('metal', [1.25, 2.3, -.9 + i * 1.4], [1.25, 3.4 - i * .3, -.6 + i * 1.4], .09, C.iron); F.solid(x, z, Math.abs(Math.sin(ry)) * 8 + Math.abs(Math.cos(ry)) * 2.8, Math.abs(Math.cos(ry)) * 8 + Math.abs(Math.sin(ry)) * 2.8, 2.3); };
    const apc = (x, z, ry) => { Y.place(x, z, ry); Y.add('metal', prof([[-3.4, .7], [-3, 1.9], [2.2, 2.2], [3.6, 1.3], [3.2, .6]], 2.9, .06), C.olive, 0, .1, 0, 0, 0, .1); Y.cyl('metal', .95, 1.1, .7, C.olive, .1, 2.55, -.3, 12, .1); Y.pipe('metal', [.1, 2.7, .3], [.9, 2.3, 3], .1, C.dark, 7); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) Y.cyl('cloth', .58, .58, .45, 0x17161a, s * 1.4, .6, -2.3 + k * 1.55, 12, 0, 0, Math.PI / 2); F.solid(x, z, Math.abs(Math.sin(ry)) * 7 + Math.abs(Math.cos(ry)) * 3.2, Math.abs(Math.cos(ry)) * 7 + Math.abs(Math.sin(ry)) * 3.2, 2.2); };
    const scrap = (x, z, s) => { Y.place(x, z, r() * 6); for (let i = 0; i < 13; i++) { const a = r() * 6.28, l = r() * s; Y.box('metal', rr(.4, 2.4), rr(.3, 1), rr(.4, 1.8), pk([C.rust, C.iron, C.grey, C.red, C.rust]), Math.sin(a) * l, rr(.3, 1.4) * (1.2 - l / s * .6), Math.cos(a) * l, r() * 3, r() * 3, r() * 3); } for (let i = 0; i < 3; i++) Y.pipe('metal', [rr(-s, s), .3, rr(-s, s)], [rr(-1, 1), rr(1.8, 3), rr(-1, 1)], .16, C.rust, 7); Y.cyl('metal', 1, 1, .5, C.warn, .5, 1, .4, 14, .5, 0, 1.2); F.solid(x, z, s * 1.7, s * 1.7, 1.6); };
    const block = (x, z, ry) => { Y.place(x, z, ry); Y.box('concrete', 4.6, 1.3, 1.2, C.conc, 0, .65, 0); Y.box('metal', 4.7, .22, 1.24, C.warn, 0, 1, 0); const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)); F.solid(x, z, c * 4.6 + s * 1.2, s * 4.6 + c * 1.2, 1.32, 'concrete'); };
    truck(-37, 30, .5, C.olive); truck(45, -16, 1.35, 0x5a3a30); apc(33, 36, 2.2); apc(-46, -12, -.4); scrap(-24, 45, 2.4); scrap(49, 10, 2.6); scrap(-42, -31, 2.8); scrap(27, -44, 2.4); block(14, 41, .2); block(-13, 47, -.3); block(-50, 12, 1.5); block(41, 26, -.8); block(-32, -42, .7); block(44, -31, -.6);
    // ドラム缶とコンテナ
    Y.place(38, -40, .7); Y.box('corr', 2.6, 2.7, 6.4, C.red, 0, 1.35, 0); Y.box('metal', 2.7, .2, 6.5, C.iron, 0, 2.7, 0); F.solid(38, -40, 6, 6.2, 2.75); g.add(Y.group(true));
    // ---- 北の崩れる構造物。登場のとき、怪物がなぎ倒す ----
    const y = new Yard(0, 0); y.cyl('concrete', 1.9, 2.8, 46, 0x7a6a64, 0, 23, 0, 14); for (let k = 0; k < 4; k++) y.cyl('metal', 2.12 - k * .1, 2.16 - k * .1, 1.7, k % 2 ? C.pale : C.red, 0, 44 - k * 3.4, 0, 14); y.cyl('metal', 2.6, 2.6, .3, C.iron, 0, 34, 0, 14); y.truss([-6, 0, 2], [-6, 26, 1], 3, 7, C.iron, .3); y.box('metal', 8, .5, 5, C.iron, -4, 24, 1); y.pipe('metal', [-6, 20, 3], [2, 20, 3], .7, C.rust); y.cyl('metal', 2.2, 2.2, 5, C.grey, -6, 28.6, 1, 14); const f = F.fall = y.group(true); for (const c of f.children) c.matrixAutoUpdate = true; f.position.set(X + 13, 0, Z - 70); g.add(f); lamp(13, 47, -70, 2);
    const y2 = new Yard(0, 0); for (const s of [-1, 0, 1]) { y2.box('corr', 6.6, 5, .14, s ? C.grey : C.rust, s * 6.7, 2.7, 0); for (const k of [-1, 1]) y2.box('metal', .3, 6, .3, C.iron, s * 6.7 + k * 3.2, 3, 0); y2.box('metal', 6.6, .2, .24, C.iron, s * 6.7, 5.2, 0); } const w = F.wall = y2.group(true); for (const c of w.children) c.matrixAutoUpdate = true; w.position.set(X, 0, Z - 60.4); g.add(w);
    this.works(g, F, r, lamp); this.signs(g, F, S); this.fx(g, F); this.far(g, F);
  },
  // ---- 床。鋼板とコンクリートの上に、塗り線、線路、煤、ひびを重ねる ----
  floor(g, F) {
    const { X, Z } = F, Y = new Yard(X, Z), r = seeded(71), C = S7; Y.place(0, 0); Y.add('pave', new THREE.CylinderGeometry(150, 150, .5, 48), 0x4c4644, 0, -.27, 0); Y.add('concrete', new THREE.CylinderGeometry(61, 61, .5, 64), 0x6f6965, 0, -.24, 0); // 床の高さは 0.01
    g.add(Y.group(true)); const N = Lite.on ? 1024 : 2048, c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d'), k = N / 124; q.translate(N / 2, N / 2); q.scale(k, k); const arc = (R, w, col, a = 0, b = 6.2832) => { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.arc(0, 0, R, a, b); q.stroke(); };
    // 鋼板の継ぎ目
    q.save(); q.beginPath(); q.arc(0, 0, 60, 0, 7); q.clip(); for (let x = -60; x < 60; x += 6) for (let z = -60; z < 60; z += 6) { const v = r(); q.fillStyle = v < .5 ? `rgba(20,16,18,${.05 + r() * .22})` : `rgba(150,140,132,${r() * .14})`; q.fillRect(x, z, 5.94, 5.94); if (v > .8) { q.fillStyle = 'rgba(110,52,30,.28)'; q.fillRect(x + r() * 3, z + r() * 3, 1 + r() * 3, 1 + r() * 3); } q.fillStyle = 'rgba(12,10,12,.75)'; q.fillRect(x, z, 6, .09); q.fillRect(x, z, .09, 6); for (const [a, b] of [[.4, .4], [5.5, .4], [.4, 5.5], [5.5, 5.5]]) { q.beginPath(); q.arc(x + a, z + b, .1, 0, 7); q.fill(); } }
    // 煤と油
    for (let i = 0; i < 46; i++) { const a = r() * 6.28, l = Math.sqrt(r()) * 56, s = 1.5 + r() * 7, x = Math.sin(a) * l, z = Math.cos(a) * l, m = q.createRadialGradient(x, z, 0, x, z, s); m.addColorStop(0, i % 4 ? 'rgba(8,6,8,.5)' : 'rgba(86,30,18,.38)'); m.addColorStop(1, 'rgba(8,6,8,0)'); q.fillStyle = m; q.fillRect(x - s, z - s, s * 2, s * 2); }
    // 線路2本
    for (const x of [-21, 24]) { q.fillStyle = 'rgba(16,13,14,.85)'; q.fillRect(x - 1.5, -60, 3, 120); q.fillStyle = 'rgba(96,82,72,.8)'; for (let z = -60; z < 60; z += 1.3) q.fillRect(x - 1.25, z, 2.5, .4); for (const s of [-.8, .72]) { q.fillStyle = '#aaa6a0'; q.fillRect(x + s, -60, .1, 120); } }
    // 縁の警戒線と、真ん中の印
    for (let i = 0; i < 180; i++) { const a = i / 180 * 6.2832; arc(56.2, 1.8, i % 2 ? 'rgba(190,142,34,.86)' : 'rgba(18,15,17,.92)', a, a + .036); } arc(54.9, .16, 'rgba(210,60,44,.9)'); arc(57.4, .16, 'rgba(210,60,44,.9)'); arc(30, .22, 'rgba(206,200,190,.34)'); arc(14, .3, 'rgba(206,200,190,.5)'); arc(12.6, .12, 'rgba(190,54,40,.7)'); for (let i = 0; i < 4; i++) arc(13.3, 1.1, 'rgba(206,200,190,.34)', i * 1.5708 + .2, i * 1.5708 + .5);
    q.fillStyle = 'rgba(206,200,190,.52)'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '800 15px "Barlow Condensed",sans-serif'; q.fillText('07', 0, 1); q.font = '700 2px "Barlow Condensed",sans-serif'; q.fillText('OLD FAYOU CITY  HEAVY INDUSTRY  SECTOR 07', 0, 34); q.save(); q.rotate(Math.PI); q.fillText('RESTRICTED  /  立入禁止', 0, 34); q.restore();
    // ひび
    q.strokeStyle = 'rgba(8,6,7,.8)'; for (let i = 0; i < 30; i++) { let a = r() * 6.28, l = Math.sqrt(r()) * 52, x = Math.sin(a) * l, z = Math.cos(a) * l, d = r() * 6.28; q.lineWidth = .08 + r() * .12; q.beginPath(); q.moveTo(x, z); for (let s = 0; s < 7; s++) { d += (r() - .5) * 1.5; x += Math.sin(d) * (.5 + r()); z += Math.cos(d) * (.5 + r()); q.lineTo(x, z); } q.stroke(); }
    q.restore(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Lite.on ? 2 : 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(124, 124).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(X, .02, Z); m.receiveShadow = true; m.renderOrder = 1; g.add(m);
  },
  // ---- 囲いの外。工場、煙突、溶鉱炉、タンク、クレーン、配管 ----
  works(g, F, r, lamp) {
    const C = S7, Y = new Yard(F.X, F.Z), rr = (a, b) => a + r() * (b - a), pk = L => L[r() * L.length | 0]; F.smokeL = [];
    const D = (a, l) => { const x = Math.sin(a) * l, z = Math.cos(a) * l; Y.place(x, z, a + Math.PI); return [x, z]; };
    const wp = (x, y, z) => { const v = new V3(x, y, z).applyMatrix4(Y.M); return [v.x - F.X, v.y, v.z - F.Z]; };
    const stack = (x, z, h, w = 2.4, c = 0x776660) => { Y.cyl('concrete', w * .66, w, h, c, x, h / 2, z, 14); for (let k = 0; k < 4; k++) Y.cyl('metal', w * (.7 + k * .02), w * (.71 + k * .02), h * .045, k % 2 ? C.pale : C.red, x, h * (.97 - k * .055), z, 14); Y.cyl('metal', w * 1.05, w * 1.05, .25, C.iron, x, h * .7, z, 14); Y.box('metal', .5, h * .7, .12, C.iron, x, h * .35, z + w * .9, -.012); lamp(...wp(x, h + .8, z), 2.2); F.smokeL.push([...wp(x, h + 1, z), w]); };
    const hall = (w, h, d, c) => { Y.box('corr', w, h, d, c, 0, h / 2, 0); Y.box('concrete', w + .3, 1.6, d + .3, C.conc, 0, .8, 0); const n = Math.max(2, w / 7 | 0), s = w / n; for (let i = 0; i < n; i++) Y.add('corr', prof([[0, 0], [0, 4.2], [s, 0]], d, .02).rotateY(-Math.PI / 2), pk([C.iron, C.grey]), -w / 2 + i * s, h, 0, 0, 0, 0); for (let i = 0; i <= n; i++) Y.box('metal', .5, h, .5, C.iron, -w / 2 + i * s, h / 2, d / 2 + .1); for (let k = 0; k < 2; k++) { Y.box('metal', w, .4, .4, C.iron, 0, h * (.48 + k * .4), d / 2 + .16); } for (let i = 0; i < n; i++) if (r() < .75) { Y.box('metal', s * .72, h * .26, .12, C.dark, -w / 2 + (i + .5) * s, h * .68, d / 2 + .06); if (r() < .5) for (let k = 0; k < 3; k++) if (r() < .6) Y.box('lit', s * .18, h * .1, .1, pk([0xff5a30, 0x8a2a18, 0xb04a24]), -w / 2 + (i + .5) * s + (k - 1) * s * .22, h * rr(.62, .75), d / 2 + .1); } Y.box('metal', w * .22, h * .42, .3, C.dark, w * .1, h * .21, d / 2 + .1); };
    const tank = (x, z, w, h, c) => { Y.cyl('metal', w, w, h, c, x, h / 2, z, 20); Y.add('metal', new THREE.SphereGeometry(w, 18, 6, 0, 6.2832, 0, 1.5708).scale(1, .35, 1), c, x, h, z); for (const k of [.3, .62, .96]) Y.cyl('metal', w + .12, w + .12, .3, C.iron, x, h * k, z, 20); Y.bar('metal', [x - w, .2, z + w * .4], [x + w * .7, h, z + w * .85], .35, C.iron, .8); };
    const furnace = () => { Y.cyl('metal', 4.4, 5.4, 12, C.rust, 0, 6, 0, 16); Y.cyl('metal', 3, 4.6, 9, 0x54403a, 0, 16, 0, 16); Y.cyl('metal', 1.6, 3, 6, C.iron, 0, 23, 0, 16); for (const y of [7, 13, 20]) { Y.box('metal', 13, .3, 13, C.iron, 0, y, 0); for (const [a, b, c, d] of [[-6.5, -6.5, 6.5, -6.5], [6.5, -6.5, 6.5, 6.5], [-6.5, 6.5, 6.5, 6.5], [-6.5, -6.5, -6.5, 6.5]]) Y.bar('metal', [a, y + 1.1, b], [c, y + 1.1, d], .1, C.warn); } for (const x of [-6.3, 6.3]) for (const z of [-6.3, 6.3]) Y.box('metal', .6, 24, .6, C.iron, x, 12, z); for (const [x, z] of [[-1, -1], [1, 1]]) { Y.pipe('metal', [x * 1.2, 25, z], [x * 4.4, 34, z * 2], .85, C.grey, 10); Y.pipe('metal', [x * 4.4, 34, z * 2], [x * 9, 14, z * 6], .85, C.grey, 10); } Y.pipe('metal', [0, 25, 0], [0, 38, 0], 1, C.iron); Y.box('lit', 3.4, .5, .4, 0xff5a20, 0, 2.6, 5.2); Y.box('lit', .5, 1.8, .3, 0xff7a30, 2.2, 1.4, 5.3); lamp(...wp(0, 39, 0), 2.4); F.smokeL.push([...wp(0, 38, 0), 2]); };
    const gantry = (s, h) => { for (const x of [-s / 2, s / 2]) { for (const z of [-4, 4]) Y.bar('metal', [x, 0, z], [x, h, z * .35], .9, 0x8a5a24); Y.box('metal', 1, .8, 6, 0x8a5a24, x, h * .45, 0); Y.box('metal', 1.6, 1, 10, C.dark, x, .5, 0); } Y.truss([-s / 2 - 6, h + 1.4, 0], [s / 2 + 6, h + 1.4, 0], 3, 14, 0x8a5a24, .4); Y.box('metal', 4, 2.4, 3.4, C.iron, s * .14, h + 1.2, 0); Y.box('metal', 2.4, 2.6, 2.4, C.pale, s * .34, h - 1.6, 0); for (const k of [-.7, .7]) Y.bar('metal', [s * .14 + k, h, 0], [s * .14 + k * .4, h * .42, 0], .1, C.dark); Y.box('metal', 2, 1.6, 1, C.warn, s * .14, h * .4, 0); Y.add('metal', new THREE.TorusGeometry(.9, .24, 6, 12, 4.6), C.iron, s * .14, h * .33, 0); lamp(...wp(0, h + 3.6, 0), 2); };
    const crane = (h, l, ry) => { Y.M.multiply(xf(0, 0, 0, 0, ry)); Y.truss([0, 0, 0], [0, h, 0], 2.6, 12, 0x93481f, .34); Y.truss([-l * .3, h + 1.2, 0], [l, h + 1.2, 0], 1.8, 13, 0x93481f, .28); Y.box('metal', 4, 3, 2.6, C.conc, -l * .27, h - .4, 0); Y.box('metal', 2.4, 2.6, 2.4, C.pale, 1.6, h - 1, 1.6); Y.bar('metal', [0, h, 0], [0, h + 7, 0], .7, 0x93481f); Y.bar('metal', [0, h + 7, 0], [l * .8, h + 2, 0], .12, C.dark); Y.bar('metal', [0, h + 7, 0], [-l * .28, h + 2, 0], .12, C.dark); Y.bar('metal', [l * .7, h, 0], [l * .7, h * .5, 0], .1, C.dark); Y.box('metal', 6, .5, .8, C.rust, l * .7, h * .5, 0, 0, .5, .12); lamp(...wp(0, h + 7.6, 0), 2); lamp(...wp(l, h + 2.6, 0), 1.6); };
    const Q = []; // 方位ごとに分けて、画面の外の分を描かない
    D(.62, 88); hall(34, 15, 20, 0x5d5753); stack(-12, -15, 58, 2.6); stack(-3, -16, 48, 2.2); D(.3, 100); tank(0, 0, 8, 14, C.pale); D(1.0, 84); gantry(26, 22); Q.push(Y.group(false));
    D(1.5, 90); furnace(); D(1.86, 88); hall(30, 13, 20, C.rust); stack(10, -14, 64, 2.8, 0x665854); D(2.25, 86); tank(-7, 0, 6, 16, 0x6c6660); tank(7, 2, 6, 12, 0x5b5552); Q.push(Y.group(false));
    D(2.62, 92); hall(28, 17, 18, 0x4f4d50); stack(-9, -14, 70, 3.2); stack(3, -15, 60, 2.6, 0x6e5a52); D(3.42, 94); furnace(); D(3.05, 118); hall(46, 22, 20, 0x3d3a3d); stack(-16, -12, 78, 3.4, 0x5a4c48); stack(12, -12, 66, 3, 0x5a4c48); Q.push(Y.group(false));
    D(3.84, 86); crane(46, 34, .5); D(4.1, 96); hall(32, 14, 20, 0x5a4a44); stack(12, -14, 56, 2.4); D(4.5, 86); tank(-8, 0, 5.4, 18, C.grey); tank(5, 0, 5.4, 18, C.grey); tank(0, -12, 5.4, 18, 0x6b615a); Q.push(Y.group(false));
    D(4.9, 88); gantry(28, 24); D(5.3, 92); hall(34, 16, 22, 0x57524f); stack(-13, -15, 62, 2.7); D(5.75, 86); furnace(); D(6.05, 104); hall(24, 12, 16, C.rust); Q.push(Y.group(false));
    // 囲いに沿って走る太い配管。門と、北の開口はよける
    Y.place(0, 0); for (const [R, y, w, c, a, l] of [[66.5, 8.6, 1.05, 0x6b4a3c, .28, 2.5], [68.6, 10.6, .7, C.grey, .28, 2.5], [66.5, 9.4, 1.15, 0x54524f, 3.5, 2.48], [69, 7.4, .75, 0x7a3a2c, 3.5, 2.48]]) { Y.add('metal', new THREE.TorusGeometry(R, w, 8, Lite.on ? 26 : 44, l).rotateX(Math.PI / 2).rotateY(Math.PI / 2 - a - l + l), c, 0, y, 0, 0, l, 0); }
    for (let i = 0; i < 26; i++) { const a = .3 + i / 25 * 5.68; if (Math.abs(a - 3.14) < .34) continue; D(a, 67.6); Y.box('metal', .5, 11, .5, C.iron, -.1, 5.5, 2); Y.box('metal', .5, 11, .5, C.iron, -.1, 5.5, -2.2); Y.box('metal', .5, .5, 5.4, C.iron, -.1, 6.4, -.1); Y.box('metal', .5, .5, 5.4, C.iron, -.1, 11.3, -.1); } Q.push(Y.group(false)); for (const q of Q) g.add(q);
  },
  // 封鎖の掲示。4種類を1枚の絵にまとめる
  signs(g, F, S) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const q = c.getContext('2d'), T = (t, x, y, f, col) => { q.font = f; q.fillStyle = col; q.fillText(t, x, y); }, J = '"Zen Kaku Gothic New",sans-serif', E = '"Barlow Condensed",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle';
    const wear = (x, y) => { const r = seeded(x + y + 3); for (let i = 0; i < 60; i++) { q.fillStyle = `rgba(${r() < .5 ? '40,20,14' : '20,18,20'},${r() * .35})`; q.fillRect(x + r() * 500, y + r() * 250, r() * 40, r() * 5); } };
    q.fillStyle = '#8e1a16'; q.fillRect(0, 0, 512, 256); q.strokeStyle = '#e8e0d4'; q.lineWidth = 8; q.strokeRect(14, 14, 484, 228); T('立入禁止', 256, 92, '900 92px ' + J, '#f0e8dc'); T('RESTRICTED AREA', 256, 166, '700 44px ' + E, '#f0e8dc'); T('旧払暁市 第七重工区　政府軍 封鎖部隊', 256, 212, '700 22px ' + J, '#f0e8dc');
    q.fillStyle = '#c8a02c'; q.fillRect(512, 0, 512, 256); for (let i = -2; i < 16; i++) { q.fillStyle = '#17151a'; q.beginPath(); q.moveTo(512 + i * 44, 0); q.lineTo(534 + i * 44, 0); q.lineTo(510 + i * 44, 34); q.lineTo(488 + i * 44, 34); q.fill(); q.beginPath(); q.moveTo(512 + i * 44, 222); q.lineTo(534 + i * 44, 222); q.lineTo(510 + i * 44, 256); q.lineTo(488 + i * 44, 256); q.fill(); } T('重機械 稼働中', 768, 104, '900 64px ' + J, '#17151a'); T('KEEP OUT  /  SECTOR 07', 768, 172, '700 44px ' + E, '#17151a');
    q.fillStyle = '#22242a'; q.fillRect(0, 256, 512, 256); T('07', 110, 384, '800 190px ' + E, '#c8c2b6'); T('第七重工区', 336, 350, '900 52px ' + J, '#c8c2b6'); T('OLD FAYOU CITY', 336, 404, '700 38px ' + E, '#8a867e'); T('HEAVY INDUSTRY', 336, 444, '700 38px ' + E, '#8a867e');
    q.fillStyle = '#1a1416'; q.fillRect(512, 256, 512, 256); T('旧払暁市 第七重工区', 768, 350, '900 46px ' + J, '#ffb0a0'); T('SECTOR 07', 768, 430, '800 100px ' + E, '#ff5a44'); wear(0, 0); wear(512, 0); wear(0, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const P = [], U = [], I = []; const quad = (M, w, h, k) => { const o = P.length / 3, u = k % 2 / 2, v = k > 1 ? 0 : .5; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = new V3(x * w / 2, y * h / 2, 0).applyMatrix4(M); P.push(p.x, p.y, p.z); U.push(u + (x + 1) / 4, v + (y + 1) / 4); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    for (const [a, k, y] of S) quad(xf(F.X + Math.sin(a) * 60.2, y, F.Z + Math.cos(a) * 60.2, 0, a + Math.PI), 4.4, 2.2, k); quad(xf(F.X, 14.2, F.Z + 59.4, 0, Math.PI), 9, 2.5, 3); quad(xf(F.X, 14.2, F.Z + 62.6, 0, 0), 9, 2.5, 3); quad(xf(F.X + 17.6, 9, F.Z + 66.8, 0, Math.PI), 9, 4.5, 2);
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); m.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); m.setIndex(I); const q2 = new THREE.Mesh(m, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); q2.material.color.setScalar(.62); q2.frustumCulled = false; g.add(q2);
  },
  // ---- 赤い警告灯、煙、火の粉。どれも1回ずつの描画で済ませる ----
  fx(g, F) {
    const L = F.lampL.slice().sort((a, b) => Math.abs(Math.atan2(Math.sin(a[4]), Math.cos(a[4]))) - Math.abs(Math.atan2(Math.sin(b[4]), Math.cos(b[4])))), U = F.U = { t: Gfx.U.gTime, on: { value: 0 }, h: { value: 700 }, al: { value: 0 } }, pts = (P, A, vs, fs, add) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); const m = new THREE.Points(q, new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'attribute vec4 a;uniform float t,on,h,al;varying vec4 v;' + vs, fragmentShader: 'varying vec4 v;uniform float al;' + fs, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.frustumCulled = false; g.add(m); return m; };
    // 灯り。門に近い順に点く。a: 大きさ、順番、ずれ
    pts(L.flatMap(l => [F.X + l[0], l[1], F.Z + l[2]]), L.flatMap((l, i) => [l[3], i / L.length, (i * .37) % 1, 0]), 'void main(){vec4 p=modelViewMatrix*vec4(position,1.);float k=smoothstep(a.y,a.y+.03,on*1.05),b=.35+.65*pow(.5+.5*sin(t*(2.6+al*5.)+a.z*6.28),2.);v=vec4(k*b,0.,0.,0.);gl_Position=projectionMatrix*p;gl_PointSize=min(h*a.x*3.4/max(1.,-p.z),180.);}', 'void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float c=1.-smoothstep(.05,.16,d),g=pow(1.-d,2.6);gl_FragColor=vec4(vec3(3.4,.34,.2)*g*.7+vec3(4.,1.9,1.3)*c,1.)*v.x;}', 1).renderOrder = 5;
    // 灯りの下の床を赤く染める
    { const P = [], A = [], I = []; L.forEach((l, i) => { if (l[1] > 14) return; const o = P.length / 3, k = .93; for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(F.X + l[0] * k + x * 6.5, .05, F.Z + l[2] * k + z * 6.5); A.push(x, z, i / L.length, (i * .37) % 1); } I.push(o, o + 2, o + 1, o, o + 3, o + 2); }); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('a', new THREE.Float32BufferAttribute(A, 4)); q.setIndex(I); const m = new THREE.Mesh(q, new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'attribute vec4 a;uniform float t,on,al;varying vec3 v;void main(){float b=.35+.65*pow(.5+.5*sin(t*(2.6+al*5.)+a.w*6.28),2.);v=vec3(a.xy,smoothstep(a.z,a.z+.03,on*1.05)*b);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;void main(){float d=max(0.,1.-length(v.xy));gl_FragColor=vec4(vec3(1.1,.09,.05)*d*d*v.z*.55,1.);}', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.renderOrder = 3; m.frustumCulled = false; g.add(m); }
    // 煙突の煙。a: 大きさ、ずれ
    const n = Lite.on ? 4 : 7; pts(F.smokeL.flatMap(l => Array(n).fill([F.X + l[0], l[1], F.Z + l[2]]).flat()), F.smokeL.flatMap((l, k) => Array.from({ length: n }, (_, i) => [l[3], i / n, k * .31 % 1, 0]).flat()), 'void main(){float k=fract(t*.035+a.y+a.z);vec3 q=position+vec3(k*26.+sin(k*7.+a.z*9.)*2.,k*30.*(1.-k*.3),k*-9.);vec4 p=modelViewMatrix*vec4(q,1.);v=vec4(k,a.z,smoothstep(0.,.12,k)*(1.-k),0.);gl_Position=projectionMatrix*p;gl_PointSize=min(h*a.x*(1.8+k*8.)/max(1.,-p.z),460.);}', 'void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.+.16*sin(q.x*13.+v.y*30.)*sin(q.y*11.+v.x*6.);float m=smoothstep(1.,.25,d)*v.z;gl_FragColor=vec4(mix(vec3(.17,.06,.05),vec3(.055,.045,.055),clamp(.5-q.y+v.x*.5,0.,1.)),m*.62);}').renderOrder = 2;
    // 舞う火の粉
    const r = seeded(5), e = Lite.on ? 50 : 130; pts(Array.from({ length: e }, () => [F.X + (r() - .5) * 130, r() * 26, F.Z + (r() - .5) * 130]).flat(), Array.from({ length: e }, () => [.5 + r(), r(), r(), r()]).flat(), 'void main(){float k=fract(t*(.03+a.x*.03)+a.y);vec3 q=position;q.y=k*30.;q.x+=sin(t*.6+a.z*20.)*4.;q.z+=cos(t*.5+a.w*20.)*4.;vec4 p=modelViewMatrix*vec4(q,1.);v=vec4(sin(k*3.14)*(.5+.5*sin(t*7.+a.z*40.)),0.,0.,0.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(h*.09*a.x/max(1.,-p.z),1.5,9.);}', 'void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(3.6,1.1,.35)*max(0.,1.-d)*v.x,1.);}', 1).renderOrder = 6;
  },
  // 遠くの工業地帯。煙突とクレーンの影を、3重に描いた幕
  far(g, F) {
    const c = document.createElement('canvas'), q = c.getContext('2d'), W = c.width = Lite.on ? 2048 : 4096, H = c.height = 512, r = seeded(77), s = W / 2048; q.scale(s, 1);
    const m = q.createLinearGradient(0, 60, 0, H); m.addColorStop(0, 'rgba(120,34,24,0)'); m.addColorStop(.7, 'rgba(150,46,28,.5)'); m.addColorStop(1, 'rgba(120,40,30,.9)'); q.fillStyle = m; q.fillRect(0, 60, 2048, H);
    for (const [col, lo, hi, base, win] of [['#5a2622', 40, 150, 96, 0], ['#361a1c', 46, 170, 66, .1], ['#1c1014', 40, 130, 34, .22]]) { q.fillStyle = col; q.fillRect(0, H - base, 2048, base); for (let x = -10; x < 2048;) { const k = r(), w = 14 + r() * 54, y = H - base; q.fillStyle = q.strokeStyle = col; if (k < .24) { const h = hi * (.6 + r() * .7), a = 5 + r() * 5; q.beginPath(); q.moveTo(x, y + 4); q.lineTo(x + a * .25, y - h); q.lineTo(x + a * .95, y - h); q.lineTo(x + a * 1.2, y + 4); q.fill(); if (win) { q.fillStyle = '#ff4a34'; q.fillRect(x + a * .4, y - h - 3, 3, 3); } x += a + 5; continue; } if (k < .32) { const h = hi * (.6 + r() * .4), l = 40 + r() * 40, d = r() < .5 ? -1 : 1; q.lineWidth = 3; q.beginPath(); q.moveTo(x, y); q.lineTo(x, y - h); q.moveTo(x - d * l * .3, y - h + 4); q.lineTo(x + d * l, y - h + 2); q.stroke(); q.lineWidth = 1; q.beginPath(); q.moveTo(x, y - h - 12); q.lineTo(x + d * l * .8, y - h + 2); q.moveTo(x, y - h - 12); q.lineTo(x - d * l * .3, y - h + 4); q.stroke(); x += 12; continue; } const h = lo * (.5 + r()); if (k < .5) { for (let i = 0; i < 3; i++) { q.beginPath(); q.moveTo(x + i * w / 3, y - h); q.lineTo(x + i * w / 3, y - h - 12); q.lineTo(x + (i + 1) * w / 3, y - h); q.fill(); } } else if (k < .62) { q.beginPath(); q.arc(x + w / 2, y - h, w / 2, 0, 7); q.fill(); } q.fillRect(x, y - h, w, h + 4); if (win) for (let b = y - h + 6; b < H - 8; b += 9) for (let a = x + 4; a < x + w - 4; a += 8) if (r() < win * .5) { q.fillStyle = r() < .7 ? '#e0562a' : '#ff9a50'; q.fillRect(a, b, 3, 3); } x += w + r() * 6; } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; const w = new THREE.Mesh(new THREE.CylinderGeometry(168, 168, 92, 56, 1, true), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true, fog: false, depthWrite: false })); w.position.set(F.X, 38, F.Z); w.renderOrder = -1; g.add(w);
  },
  // ---- 動き ----
  reset(F) { F.lamps = 0; F.alarm = 0; F.gate = 0; F.down = 0; F.wreck = 0; this.tick(F, 0); },
  tick(F, dt) {
    F.U.on.value = F.lamps; F.U.al.value = damp(F.U.al.value, F.alarm || 0, 3, dt); F.U.h.value = G.R.domElement.height * .9; for (const m of F.leaf) m.position.x = F.X + m.s * (4.4 + smooth(0, 1, F.gate) * 8.3);
    const k = F.down, f = F.fall; f.rotation.set(-.1 * k * k, 0, -1.5 * k * k); f.position.y = -k * k * .8; F.wall.rotation.x = -1.52 * Math.min(1, F.wreck) ** 2; F.wall.position.y = .1 * F.wreck;
  },
};

// ---- ほかの仕組みへの差しこみ ----
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; };
  wrap(Fz, 'sky', (g, p) => Field.in ? Field.in.gloom : g(p));
  wrap(Pair, 'ring', (g, j) => Field.of(j) ? (Field.in && Field.ring(Field.in), true) : g(j)); wrap(Arena, 'near', g => Arena.c?.key === 'field' ? false : g()); wrap(Arena, 'tick', (g, dt) => { g(dt); if (Arena.c?.key === 'field' || Field.in) Arena.m.visible = false; }); wrap(Bike, 'no', g => Field.in ? 'ここではバイクを呼べません' : g());
  wrap(World, 'cull', (g, ...a) => Field.in ? undefined : g(...a)); wrap(Roam, 'tick', (g, dt) => { Field.watch(dt); g(dt); });
  // 戦場の中へ移すときだけ、街を隠す。同じ場所には無限の塔も近いので、依頼も見て決める
  wrap(Roam, 'place', (g, q) => { const F = Field.of(Roam.job); Field.veil(F && !Duo.out && Field.inside(q, F) ? F : null); g(q); });
  wrap(Hall, 'depart', function (g) {
    const j = this.pick, F = Field.of(j); if (!F) return g(); if (G.fading) return; this.ready.clear(); this.cd = 0; if (G.state !== 'play') { Home.street = false; Link.closing = true; Roam.back(); Link.closing = false; } Field.screen(j);
    G.fade(() => { if (Roam.job) return Field.hide(); this.quit(); Muster.take(j); if (Roam.job !== j) return Field.hide(); Muster.others(Coop.L.filter(m => [1, 3].includes(m.info.place)), Hall.DOOR, { ...Hall.DOOR, title: j.title }); });
  });
  // 演出のあいだ：操作を止め、傷つかず、自分の姿を外から映す
  wrap(G, 'move', (g, dt) => { const c = Field.cine; if (!c) return g(dt); const I = G.input, o = G.opt.tps; I.x = I.y = I.lx = I.ly = 0; I.run = false; I.fire = I.pressed = I.ads = false; const k = I.keys, h = Object.keys(k).filter(q => k[q]); for (const q of h) k[q] = 0; G.opt.tps = true; try { g(dt); } finally { G.opt.tps = o; for (const q of h) k[q] = 1; } c(dt); });
  wrap(G, 'render', g => { if (!Field.cine) return g(); const o = G.opt.tps; G.opt.tps = true; try { g(); } finally { G.opt.tps = o; } }); wrap(G, 'hurt', (g, ...a) => Field.cine ? undefined : g(...a)); wrap(G, 'shoot', g => Field.cine ? undefined : g());
}

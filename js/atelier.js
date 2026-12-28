// 鉄火の「誂え」：武器種ごとに1丁だけの最高級の銃。斬光（刃のように飛ぶ光）、銃だけの飾り、奥の棚の画面、店主の認定試験
// 銃の性能は bounty.js の t_ で始まる品。売るのは鉄火の店内だけで、LINK≡ のショップには並ばない
// fee: 認定試験1回の試験料。試験は7種類を合わせて、span（ミリ秒）ごとに tries 回まで
const TEKKA = { price: 100000, lv: 20, fee: 10000, tries: 5, span: 3 * 36e5, ids: ['t_rifle', 't_smg', 't_shotgun', 't_sniper', 't_lmg', 't_launcher', 't_pistol'] };

// ---- 認定試験。改造していない店の銃で受ける。need: 倒す枚数、kind: 使う銃の種類、hp: 的の丈夫さ、head: 頭だけが効く ----
const EXAMS = {
  x_rifle: { kind: 'rifle', gun: 'r0', name: '見切り', rule: '客に紛れた的だけを撃つ', n: 24, need: 20, max: 3, gap: .4, life: [2.7, 1.8], far: [9, 30], pal: .26 },
  x_smg: { kind: 'smg', gun: 'm1', name: '乱れ燕', rule: '速く横切る的を追って撃つ', n: 24, need: 20, max: 3, gap: .5, life: [0, 0], far: [7, 18], move: [2.8, 4.8] },
  x_shotgun: { kind: 'shotgun', gun: 's0', name: '間合い', rule: '目の前に起きる的を、次々に撃つ', n: 20, need: 16, max: 2, gap: .95, life: [2.4, 1.7], far: [5, 12] },
  x_sniper: { kind: 'sniper', gun: 'n1', name: '一点', rule: '30m先の的の、頭だけを撃ち抜く', n: 10, need: 8, max: 1, gap: .9, life: [6, 4.2], far: [30, 50], head: 1 },
  x_lmg: { kind: 'lmg', gun: 'l1', name: '弾幕', rule: '硬い的に、当て続けて倒す', n: 14, need: 11, max: 3, gap: .9, life: [6.4, 5], far: [8, 20], hp: 230 },
  x_launcher: { kind: 'launcher', gun: 'k1', name: '置き撃ち', rule: '横切る的の、少し先へ撃ちこむ', n: 12, need: 7, max: 2, gap: 1.2, life: [0, 0], far: [9, 20], move: [1.5, 2.6] },
  x_pistol: { kind: 'pistol', gun: 'p0', name: '早抜き', rule: '一瞬だけ起きる的を撃つ', n: 20, need: 16, max: 1, gap: .35, life: [1.6, 1.1], far: [6, 15] },
};

// ---- 斬光 ----
// 当てるほどたまり、満ちた次の1発で三日月の刃が飛ぶ。通り道の敵すべてに当たり、盾も削る
const Slash = {
  n: 0, at: -1, L: [], V: 58, FAR: 46, side: 1,
  add(w) { if (this.at === G.time || Range.course) return; this.at = G.time; if (this.n < w.slash.n && ++this.n >= w.slash.n) { this.play('kiriUp', .5); Sound.play('bolt', { vol: .5, rate: 1.7 }); const p = G.gun.toWorld(w.m.muzzle); FX.pops.add(p, POP.flare, 1.1, .2, w.arm.c, { rot: 0 }); } },
  // 刃鳴り。初めて鳴らすときに一度だけ作る。kiriUp: 満ちた合図、kiri: 放った音
  play(k, vol) {
    if (Sound.ctx && !Sound.buf.kiri) {
      const ring = (t, L) => L.reduce((a, [f, g, d]) => a + Math.sin(t * f * 6.283) * g * Math.exp(-t * d), 0);
      Sound.gen('kiri', .9, sr => { let a = 0, b = 0; return t => { const n = Math.random() * 2 - 1, f = 700 + 5200 * Math.exp(-t * 9), q = 1 - Math.exp(-6.283 * f / sr); a += q * (n - a); b += .05 * (a - b); return Math.tanh((a - b) * 1.5 * Math.min(1, t * 60) * Math.exp(-t * 7) + ring(t, [[2350, .2, 6], [3710, .16, 7], [5480, .1, 9], [7120, .06, 12]])); }; });
      Sound.gen('kiriUp', .6, () => t => ring(t, [[1970, .16, 9], [2960, .14, 8], [4430, .1, 8]]) + (t > .07 ? ring(t - .07, [[2630, .18, 8], [5260, .08, 10]]) : 0));
    }
    Sound.play(k, { vol });
  },
  geo() { // 三日月。外側が明るく、内側へ向かって消える
    if (this._g) return this._g; const P = [], C = [], I = [], N = 30; for (let i = 0; i <= N; i++) { const a = (i / N * 2 - 1) * 1.32, t = Math.pow(Math.max(0, Math.cos(a * 1.19)), .8) * .5, s = Math.sin(a), c = Math.cos(a); [[1, .12], [1 - t * .16, 1], [1 - t, 0]].forEach(([r, v]) => { P.push(s * r, c * r - .55, 0); C.push(v, v, v); }); if (i < N) for (const q of [0, 1]) { const k = i * 3 + q; I.push(k, k + 1, k + 3, k + 1, k + 4, k + 3); } }
    const g = this._g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
  },
  mesh() {
    const q = (this.pool ||= []).find(o => !o.visible); if (q) return q; const o = new THREE.Group(), mk = s => { const m = new THREE.Mesh(this.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor })); m.scale.setScalar(s); m.frustumCulled = false; o.add(m); }; mk(1); mk(.965); o.renderOrder = 5; G.scene.add(o); this.pool.push(o); return o;
  },
  cut(w) {
    this.n = 0; this.at = G.time; const d = new V3(0, 0, -1).applyQuaternion(G.camera.quaternion), o = (G.opt.tps ? G.fromBody(d) : G.camera.position).clone(), h = World.ray(o, d, this.FAR), R = w.slash.r, c = w.arm.c, m = this.mesh(); o.y -= .1;
    m.visible = true; m.quaternion.setFromUnitVectors(new V3(0, 0, -1), d); m.rotateX(-.55); m.rotateZ((this.side = -this.side) * .62); m.children[0].material.color.setRGB(...c).multiplyScalar(.9); m.children[1].material.color.setRGB(1.5, 1.4, 1.6); m.children[1].scale.setScalar(.97);
    this.L.push({ o, d, w, R, m, s: .6, max: h ? h.t : this.FAR, hit: new Set(), k: 0 }); const p = o.clone().addScaledVector(d, 1.6);
    FX.pops.add(p, POP.spear, 3.4, .16, c, { rot: this.side * .62 }); FX.pops.add(p, POP.ring, 3, .26, c, { ring: 1 }); Post.shock(p, 3.4, 1, .3); Post.burst(.8); FX.flashLight(p, 70, .2, c); G.shake(.26); Gfx.kick(3); Sound.play('sniper', { vol: .55, rate: 1.75 }); this.play('kiri', .9);
  },
  // 刃の通り道。前の位置から今の位置までの間にいる敵に、1度だけ当てる
  tick(dt) {
    for (const q of this.L) {
      const a = q.s, b = q.s = Math.min(q.max, a + this.V * dt), v = new V3(), P = q.o.clone().addScaledVector(q.d, b), g = Math.min(1, .45 + b * .16); q.k += dt; q.m.position.copy(P); q.m.scale.setScalar(q.R * g); const f = clamp((this.FAR - b) / 12, .15, 1); for (const m of q.m.children) m.material.opacity = f;
      for (const e of G.enemies.slice()) {
        if (!e.alive || e.pal || q.hit.has(e)) continue; const l = v.copy(e.chestP).sub(q.o).dot(q.d), big = e.titan ? 2.4 : 0; if (l < a - .5 - big || l > b + .3 + big) continue; const c = q.o.clone().addScaledVector(q.d, l); if (c.distanceTo(e.chestP) > q.R + big || (!big && !World.los(c, e.chestP))) continue; q.hit.add(e);
        const n = q.w.slash.dmg, at = e.chestP.clone(); if (e.shp > 0) Foes.chip(e, n); FX.pops.add(at, POP.spear, 4.2, .2, q.w.arm.c, { rot: this.side * .62 + rand(-.2, .2) }); FX.pops.add(at, POP.star2, 1.7, .12, [2.6, 2.5, 2.7]); for (let i = 0; i < 12; i++) FX.streak.spark(at, new V3(q.d.x * 9 + rand(-5, 5), rand(-1, 5), q.d.z * 9 + rand(-5, 5)), rand(.16, .4), i % 2 ? q.w.arm.c : q.w.arm.c2);
        G.damage(e, n, q.d, 'body', q.w.kind); if (G.opt.fxs) G.stop = Math.max(G.stop || 0, .03);
      }
      for (const r of World.barrels) if (!r.dead && Math.hypot(r.x - P.x, r.z - P.z) < q.R && Math.abs(P.y - .6) < 2.5) G.hitBarrel(r, 99);
      if ((q.rt = (q.rt || 0) - dt) < 0) { q.rt = .02; const x = new V3(1, 0, 0).applyQuaternion(q.m.quaternion); for (const s of [-1, 1]) FX.streak.spark(P.clone().addScaledVector(x, s * q.R * g * .8), q.d.clone().multiplyScalar(12).add(new V3(rand(-1, 1), rand(-1, 1), rand(-1, 1))), rand(.14, .3), q.w.arm.c); }
      if (b >= q.max) { q.end = 1; q.m.visible = false; if (q.max < this.FAR) { FX.pops.add(P, POP.spear, 3.6, .2, q.w.arm.c, { rot: this.side * .62 }); FX.pops.add(P, POP.ring, 2.6, .28, q.w.arm.c, { ring: 1 }); Sound.play('stone', { vol: .8, pos: P, ref: 12 }); } }
    }
    if (this.L.length) this.L = this.L.filter(q => !q.end);
  },
  clear() { for (const q of this.L) q.m.visible = false; this.L = []; this.n = 0; },
};

// ---- 誂えだけの飾り。黒い鋼に刃文の光る刀身と、金の金具を足す ----
const TKGOLD = 0xe0ac48, TKEDGE = 0xeef2fc, TKINK = 0x1d1a26;
const Forge = {
  // 刀身。z0 が根元、z1 が切っ先（前が負）、dir は刃の向き（-1 下、1 上）
  blade(b, z0, z1, y, h, g, { dir = -1, w = .011, x = 0, sori = 0, roll = 0 } = {}) {
    const M = roll || x ? new THREE.Matrix4().makeRotationZ(roll).setPosition(x, 0, 0) : null, L = z0 - z1, N = 7, up = [], lo = [], mi = []; for (let i = 0; i <= N; i++) { const t = i / N, z = z0 - (L - h * 1.25) * t, s = -dir * sori * t * t; up.push([z, y + s]); mi.push([z, y + s + dir * h * .52]); lo.push([z, y + s + dir * h]); }
    const tip = [z1, y - dir * sori * 1.18], add = (m, G0, c) => b.add(m, G0, M, c); add('metal', profZ([...up, tip, ...[...lo].reverse()], w, w * .22), TKINK); add('metal', profZ([...mi, [z1 + h * .3, y - dir * sori * 1.1 + dir * h * .42], ...[...lo].reverse().map(([z, v]) => [z, v + dir * h * .05])], w * 1.16, w * .3), TKEDGE);
    for (const s of [-1, 1]) { let p = null; const K = Math.max(8, Math.round(L / .022)); for (let i = 0; i <= K; i++) { const t = i / K, z = z0 - .004 - (L - h * 1.1) * t, q = [s * w * .62, y - dir * sori * t * t + dir * h * (.5 + .13 * Math.sin(i * 1.9) + .05 * Math.sin(i * 4.3)), z]; if (p) add('glow', limb(p, q, .0022, .0021, 4), g); p = q; } add('metal', profZ([[z0 - .006, y + dir * h * .2], [z1 + h * 1.7, y - dir * sori * .8 + dir * h * .2], [z1 + h * 1.7, y - dir * sori * .8 + dir * h * .28], [z0 - .006, y + dir * h * .28]], .002, .0004).translate(s * w * .5, 0, 0), TKGOLD); }
  },
  // 鍔。平たい板に金の縁
  guard(b, z, y, r, g, n = 8) { b.add('metal', CylZ(r, r, .009, n), xf(0, y, z, 0, 0, Math.PI / n), TKINK); b.add('metal', new THREE.TorusGeometry(r, .003, 6, n), xf(0, y, z, 0, 0, Math.PI / n), TKGOLD); b.add('glow', new THREE.TorusGeometry(r * .72, .0016, 5, 24), xf(0, y, z - .006), g); },
  // 先へ細くなる角。点を順につなぐ
  horn(b, P, r, c, tip = .001, m = 'metal') { for (let i = 1; i < P.length; i++) { const k = j => lerp(r, tip, j / (P.length - 1)); b.add(m, limb(P[i - 1], P[i], k(i - 1), k(i) + 1e-5, 8), null, c); if (i < P.length - 1) b.add(m, new THREE.SphereGeometry(k(i), 8, 6), xf(...P[i]), c); } },
  // 柄巻き。握りやストックに、菱形の組みひも
  wrap(b, z0, z1, y0, y1, w, h, c) { const n = Math.round(Math.abs(z1 - z0) / .02); for (let i = 0; i < n; i++) { const t = (i + .5) / n, z = lerp(z0, z1, t), y = lerp(y0, y1, t); for (const s of [-1, 1]) { b.add('cloth', limb([s * w, y - h, z - .01], [s * w, y + h, z + .01], .0027, .0026, 5), null, c); b.add('cloth', limb([s * w, y + h, z - .01], [s * w, y - h, z + .01], .0027, .0026, 5), null, c); if (i % 2) b.add('metal', new THREE.SphereGeometry(.0034, 8, 6), xf(s * (w + .001), y, z), TKGOLD); } } },
  // 機関部の横に入れる金の銘板
  plate(b, x, y, z, l, h, g) { for (const s of [-1, 1]) { b.add('metal', profZ([[z + l / 2, y - h / 2], [z + l / 2, y + h / 2], [z - l / 2 + h * .5, y + h / 2], [z - l / 2, y], [z - l / 2 + h * .5, y - h / 2]], .003, .0006).translate(s * x, 0, 0), null, TKGOLD); b.add('metal', profZ([[z + l / 2 - .003, y - h * .34], [z + l / 2 - .003, y + h * .34], [z - l / 2 + h * .5, y + h * .34], [z - l / 2 + h * .2, y], [z - l / 2 + h * .5, y - h * .34]], .0036, .0006).translate(s * x, 0, 0), null, TKINK); b.add('glow', Box(.004, h * .16, l * .62), xf(s * (x + .0004), y, z + .002), g); } },
};
Object.assign(Star.ORN, {
  // 暁切：銃身の下に長い刀身、上に朝日の輪
  akatsuki(b, g) {
    Forge.blade(b, -.44, -.95, -.016, .05, g, { sori: .02 }); Forge.guard(b, -.432, -.026, .044, g); b.add('metal', profZ([[-.12, .034], [-.42, .034], [-.5, .012], [-.42, -.036], [-.14, -.036]], .058, .006), null, TKINK); for (const s of [-1, 1]) { b.add('metal', profZ([[-.13, .024], [-.4, .024], [-.46, .008], [-.4, .012], [-.13, .012]], .003, .0006).translate(s * .0296, 0, 0), null, TKGOLD); for (let i = 0; i < 5; i++) b.add('glow', profZ([[-.18 - i * .046, .004], [-.2 - i * .046, .004], [-.214 - i * .046, -.024], [-.194 - i * .046, -.024]], .003, .0005).translate(s * .029, 0, 0), null, g); b.add('metal', profZ([[.1, .016], [.17, .034], [.31, .04], [.34, .03], [.3, .024], [.18, .018]], .005, .001).translate(s * .02, 0, 0), null, TKGOLD); }
    Forge.plate(b, .0185, -.012, .06, .08, .017, g); b.add('metal', new THREE.TorusGeometry(.01, .0022, 6, 20, Math.PI), xf(0, .033, -.41), TKGOLD); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; b.add('metal', limb([Math.sin(a) * .01, .033 + Math.cos(a) * .01, -.41], [Math.sin(a) * .021, .033 + Math.cos(a) * .017, -.402], .003, .001, 6), null, i % 2 ? TKGOLD : TKEDGE); }
  },
  // 燕切：左右に開く翼の刃と、燕の尾
  tsubame(b, g) {
    b.add('metal', profZ([[-.17, .03], [-.36, .024], [-.43, .004], [-.36, -.02], [-.19, -.024]], .046, .006), null, TKINK); b.add('metal', CylZ(.0115, .0115, .05, 14), xf(0, .002, -.44), TKGOLD); Forge.blade(b, -.33, -.62, -.024, .034, g, { sori: .03 });
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const k = 1 - i * .2; b.add('metal', prof([[0, 0], [.15 * k, .07 * k], [.23 * k, .076 * k], [.12 * k, .03 * k], [.04, -.008]], .006, .0014), xf(s * (.022 + i * .004), .014 - i * .011, -.1 - i * .012, 0, 0, s * -(.62 + i * .3)), i === 1 ? TKEDGE : TKINK); b.add('glow', limb([s * (.026 + i * .004), .014 - i * .011, -.13], [s * (.026 + .062 * k * Math.sin(.62 + i * .3)), .014 - i * .011 + .062 * k * Math.cos(.62 + i * .3), -.1 - i * .012 - .2 * k], .0018, .001, 5), null, g); } Forge.horn(b, [[s * .012, .012, .27], [s * .02, .03, .33], [s * .034, .052, .4], [s * .052, .058, .47]], .009, TKINK); Forge.horn(b, [[s * .013, .02, .29], [s * .023, .04, .345], [s * .036, .06, .41]], .004, g, .001, 'glow'); }
    Forge.plate(b, .021, .006, .1, .1, .018, g); Forge.guard(b, -.322, -.02, .032, g, 6);
  },
  // 鬼切：二本の角と牙、銃身の下の太い鉈
  oni(b, g) {
    Forge.blade(b, -.395, -.75, -.022, .072, g, { w: .017 }); b.add('metal', profZ([[-.36, .034], [-.56, .034], [-.6, .012], [-.56, -.03], [-.38, -.044]], .05, .008), null, TKINK);
    for (const s of [-1, 1]) { Forge.horn(b, [[s * .02, .024, -.5], [s * .05, .05, -.5], [s * .066, .09, -.525], [s * .062, .13, -.57], [s * .046, .158, -.62]], .0145, 0xf2e6d2); for (const q of [[.034, .036, -.5, .0155], [.0585, .07, -.5125, .0132]]) b.add('metal', new THREE.TorusGeometry(q[3], .0028, 6, 16), xf(s * q[0], q[1], q[2], 1.2, 0, s * -.7), TKGOLD); Forge.horn(b, [[s * .017, -.006, -.585], [s * .02, -.018, -.62], [s * .017, -.02, -.65]], .006, 0xf2e6d2); b.add('glow', profZ([[-.5, .018], [-.555, .008], [-.5, .002]], .004, .0008).translate(s * .0252, 0, 0), null, g); b.add('metal', profZ([[-.46, .034], [-.57, .016], [-.56, .024], [-.47, .042]], .008, .002).translate(s * .023, 0, 0), null, TKGOLD); }
    Forge.plate(b, .0198, -.012, .05, .09, .022, g); Forge.wrap(b, .17, .31, -.038, -.076, .0205, .017, 0x8a1626); b.add('metal', profZ([[.336, -.022], [.362, -.03], [.366, -.126], [.34, -.134]], .044, .004), null, TKGOLD);
  },
  // 月切：銃身に沿う長い太刀と、大きな三日月
  tsuki(b, g) {
    Forge.blade(b, -.46, -1.06, -.018, .042, g, { sori: .034, w: .01 }); Forge.guard(b, -.45, -.02, .04, g, 24); b.add('metal', profZ([[-.14, .026], [-.4, .026], [-.47, .01], [-.42, -.034], [-.16, -.04]], .05, .008), null, TKINK);
    const moon = (r, t, w, m, c, z) => { const O = [], I = []; for (let i = 0; i <= 20; i++) { const a = -2.35 + i * 4.7 / 20; O.push(new THREE.Vector2(Math.sin(a) * r, -Math.cos(a) * r)); I.unshift(new THREE.Vector2(Math.sin(a) * (r - t * Math.cos(a * .66)), -Math.cos(a) * (r - t * Math.cos(a * .66)))); } b.add(m, new THREE.ExtrudeGeometry(new THREE.Shape([...O, ...I]), { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateZ(-Math.PI / 2).rotateY(Math.PI / 2), xf(0, .003, z), c); }; moon(.092, .036, .01, 'metal', TKEDGE, -.62); moon(.08, .017, .013, 'metal', TKINK, -.62); moon(.0665, .005, .0155, 'glow', g, -.62); b.add('metal', rbox(.034, .04, .05, .006), xf(0, .003, -.555), TKGOLD);
    for (const s of [-1, 1]) { b.add('metal', profZ([[-.15, .012], [-.4, .012], [-.44, .004], [-.4, .004], [-.15, .004]], .003, .0006).translate(s * .0256, 0, 0), null, TKGOLD); for (let i = 0; i < 4; i++) b.add('glow', new THREE.SphereGeometry(.0042 - i * .0006, 8, 6), xf(s * .026, -.013, -.2 - i * .05), g); } Forge.plate(b, .0182, -.002, .055, .09, .016, g); Forge.wrap(b, .19, .29, -.02, -.022, .0185, .016, 0x2c4a8a); b.add('metal', CylZ(.0295, .0295, .008, 28), xf(0, .078, -.226), TKGOLD);
  },
  // 嵐切：銃身を巻く四枚の刃と、渦の輪
  arashi(b, g) {
    Forge.blade(b, -.34, -.86, -.03, .056, g, { w: .014, sori: .014 }); for (const r of [2.35, -2.35, 0]) Forge.blade(b, -.4, -.68, .03, .032, g, { dir: 1, w: .009, roll: r, sori: -.012 });
    for (let i = 0; i < 3; i++) { b.add('metal', new THREE.TorusGeometry(.04 - i * .003, .0052, 8, 40, 5), xf(0, .004, -.2 - i * .075, .16, 0, i * 2.1), TKINK); b.add('glow', new THREE.TorusGeometry(.0405 - i * .003, .0026, 6, 40, 4), xf(0, .004, -.212 - i * .075, .16, 0, i * 2.1 + .5), g); } b.add('metal', CylZ(.032, .036, .03, 10), xf(0, .004, -.402), TKGOLD);
    for (const s of [-1, 1]) { Forge.horn(b, [[s * .026, .03, .1], [s * .042, .052, .02], [s * .05, .07, -.08]], .009, TKINK); b.add('metal', profZ([[.09, .02], [.09, .028], [-.07, .036], [-.09, .03]], .003, .0006).translate(s * .0236, 0, 0), null, TKGOLD); } Forge.plate(b, .0238, -.012, .06, .11, .024, g); Forge.wrap(b, .15, .27, -.012, -.03, .0225, .02, 0x1e6a58);
  },
  // 雷切：金剛杵のように先で閉じる四本の爪と、走る稲妻
  rai(b, g) {
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, p = (r, z) => [Math.sin(a) * r, .02 + Math.cos(a) * r, z]; Forge.horn(b, [p(.03, -.37), p(.062, -.42), p(.072, -.48), p(.06, -.55), p(.034, -.61)], .0115, i % 2 ? TKINK : TKINK, .002); Forge.horn(b, [p(.044, -.392), p(.0745, -.45), p(.0745, -.505), p(.054, -.57)], .0042, TKEDGE, .0015); b.add('metal', new THREE.SphereGeometry(.0135, 12, 8), xf(...p(.062, -.42)), TKGOLD); }
    b.add('metal', CylZ(.04, .036, .03, 12), xf(0, .02, -.372), TKGOLD); b.add('metal', CylZ(.0415, .0415, .008, 12), xf(0, .02, -.352), TKINK); for (const s of [-1, 1]) { chain(b, 'glow', [[s * .029, .046, -.17], [s * .031, .02, -.2], [s * .029, .036, -.225], [s * .031, .008, -.265], [s * .029, .03, -.285], [s * .031, .01, -.34]], .003, g, 5); chain(b, 'glow', [[s * .0215, .026, -.005], [s * .0215, .002, .022], [s * .0215, .012, .036], [s * .0215, -.018, .07]], .0026, g, 5); b.add('metal', profZ([[-.165, .054], [-.33, .054], [-.35, .044], [-.33, .048], [-.165, .048]], .004, .0008).translate(s * .012, 0, 0), null, TKGOLD); }
    Forge.blade(b, -.3, -.64, -.04, .046, g, { w: .013 }); b.add('metal', new THREE.TorusGeometry(.05, .0045, 8, 32), xf(0, -.004, -.012), TKGOLD); b.add('glow', new THREE.TorusGeometry(.05, .0026, 6, 32), xf(0, -.004, -.148), g);
  },
  // 影切：脇差しの刀身を抱いた、細長い一丁
  kage(b, g) {
    Forge.blade(b, -.1, -.37, -.012, .03, g, { w: .009, sori: .014 }); Forge.guard(b, -.096, -.02, .026, g, 6); b.add('metal', profZ([[-.02, -.014], [-.1, -.012], [-.12, -.022], [-.1, -.036], [-.03, -.034]], .027, .004), null, TKINK); b.add('metal', CylZ(.0085, .0085, .07, 14), xf(0, .003, -.145), TKINK); b.add('metal', CylZ(.0096, .0096, .007, 14), xf(0, .003, -.178), TKGOLD); b.add('poly', CylZ(.0045, .0045, .002, 12), xf(0, .003, -.1815), 0x0b080f);
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const y = -.054 - i * .019, z = .049 + i * .0055; b.add('cloth', limb([s * .0165, y - .009, z - .012], [s * .0165, y + .009, z + .012], .0025, .0024, 5), null, 0x5a2a8a); b.add('cloth', limb([s * .0165, y + .009, z - .012], [s * .0165, y - .009, z + .012], .0025, .0024, 5), null, 0x5a2a8a); b.add('metal', new THREE.SphereGeometry(.0028, 8, 6), xf(s * .0178, y, z), TKGOLD); } Forge.horn(b, [[s * .011, -.014, .078], [s * .014, -.006, .1], [s * .012, .008, .122]], .0042, TKGOLD); } b.add('metal', profZ([[.046, -.119], [.05, -.13], [.1, -.119], [.096, -.108]], .033, .003), null, TKGOLD);
  },
});
Object.assign(CUTS, {
  t_rifle: { c: ['#2a0608', '#d02a14', '#ffc060'], en: 'DAWNCUTTER', mo: 'M6 66h88M20 66a30 30 0 0 1 60 0M50 26V8M24 38L10 24M76 38l14-14M14 78h72M26 90h48', to: [-1.2, .1], spin: -5.6, tip: .4, roll: .2, from: [0, .2, 1.5] },
  t_smg: { c: ['#04122c', '#1468c0', '#8ae8ff'], en: 'SWALLOWCUTTER', mo: 'M6 40Q34 30 50 52 66 30 94 20 74 44 62 60L78 92 54 70 40 94 44 66Q24 58 6 40z', to: [-1.15, .18], spin: 7.4, tip: -.8, roll: 1.4, from: [.7, .4, .2] },
  t_shotgun: { c: ['#1c0208', '#b00c24', '#ffd0a0'], en: 'ONICUTTER', mo: 'M24 44Q10 26 16 4q6 18 22 26 12-6 24 0Q78 22 84 4q6 22-8 40 6 34-26 52-32-18-26-52zM34 50l12 6M66 50l-12 6M38 74q12-8 24 0', to: [-1.15, .12], spin: 2.6, tip: .9, roll: -.6, from: [.5, -.7, .2] },
  t_sniper: { c: ['#050a20', '#3a50a8', '#f4ecc8'], en: 'MOONCUTTER', mo: 'M66 6a44 44 0 1 0 26 62A36 36 0 0 1 66 6zM4 96L96 30', to: [-1.18, .1], spin: 1.5, tip: .3, roll: 0, from: [0, .9, .3] },
  t_lmg: { c: ['#03201a', '#0c8a60', '#b0ffe0'], en: 'STORMCUTTER', mo: 'M50 50q8-10 14 2 2 16-14 18-24 0-24-22 4-28 30-28 34 6 32 36-8 36-42 34M8 30q14-26 42-26M92 70q-12 24-34 26', to: [-1.22, .12], spin: -2.4, tip: 1, roll: 1, from: [.4, .4, .9] },
  t_launcher: { c: ['#120828', '#5a2ac0', '#ffe850'], en: 'THUNDERCUTTER', mo: 'M58 2L24 52h20L32 98l46-60H56zM10 20l16 12M90 70L74 60', to: [-1.12, .16], spin: 8.6, tip: -.4, roll: 0, from: [0, 1, 0] },
  t_pistol: { c: ['#0c0418', '#6a1cb0', '#f0b8ff'], en: 'SHADOWCUTTER', mo: 'M8 92L92 8M8 70L70 8M30 92L92 30', to: [-1.1, .14], spin: 12.56, tip: .2, roll: .6, from: [-.6, .1, 0] },
});

// ---- 奥の棚の画面。鉄火の店内から開いたときだけ使える ----
const Atelier = {
  id: 't_rifle', sure: false, msg: '',
  // 店の中にいて、店主が店に出ているか
  here() { return Roam.on && !Range.on && Enter.id === 'gunshop' && Folk.open('gunshop') && !Coop.place; },
  can() { return Life.peak() >= TEKKA.lv; }, passed(k) { return Life.flag('tk_' + k); }, own(id) { return !!Hunter.s.owned[id]; },
  // ---- 試験の回数。最初の1回から span たつと、5回に戻る ----
  sat() { const e = Life.s.exam, now = Clock.now(); if (e.t > now) e.t = now; if (e.n && now >= e.t + TEKKA.span) e.n = 0; return e; },
  rest() { return Math.max(0, TEKKA.tries - this.sat().n); },
  wait() { const t = this.sat().t + TEKKA.span, m = Math.max(1, Math.ceil((t - Clock.now()) / 6e4)), d = new Date(t - Clock.off); return `次は ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')} から（あと${m >= 60 ? `${m / 60 | 0}時間` : ''}${m % 60 || m < 60 ? `${m % 60}分` : ''}）`; },
  bar() { return !this.rest() ? `試験は${TEKKA.span / 36e5}時間に${TEKKA.tries}回まで。${this.wait()}` : Hunter.s.money < TEKKA.fee ? `試験料があと ${yen(TEKKA.fee - Hunter.s.money)} 足りません。` : ''; },
  // 試験料を払って始める。途中でやめても、試験料と回数は戻らない
  sit(x) { const e = this.sat(); if (this.bar() || Coop.on) return false; if (!e.n) e.t = Clock.now(); e.n++; Hunter.s.money -= TEKKA.fee; Hunter.save(); Sound.play('coin', { vol: .5 }); Range.start(x); return true; },
  again(x) { const no = Coop.on ? '友達と一緒のときは受けられません。' : this.bar(); if (no) { Sound.play('dry', { vol: .5 }); Range.draw(); return Link.say(no); } this.sit(x); },
  // 試験のボタン。c: ボタンの属性、t: 文字、s: 下の小さな文字
  btn(c, t, s) { return this.rest() ? `<button class="go ${Hunter.s.money < TEKKA.fee ? 'poor' : ''}" ${c}><span>${t}<small>${s}</small></span><span class="num">${yen(TEKKA.fee)}</span></button>` : `<button disabled><span>${TEKKA.span / 36e5}時間の${TEKKA.tries}回を使いきった<small data-fgw>${this.wait()}</small></span></button>`; },
  open(id) { if (!this.here()) return Sound.play('dry', { vol: .5 }); if (id) this.id = id; this.sure = false; this.msg = ''; Shop.id = null; Shop.via = 'gunshop'; Home.street = true; G.go('forge'); this.draw(); Sound.ui('uiGo'); },
  // 店の棚のいちばん上に出す、奥の棚への入口
  banner() { const n = TEKKA.ids.filter(i => this.own(i)).length; return `<button class="fgban" data-forge="1"><svg viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 26q14-16 28 0t28-4 28 6 28-8 28 6 28-4 28 6 28-8 28 4 28 0 28-6 28 6 28-4 40 2"/></svg><i>MASTERWORK</i><b>鉄火の誂え</b><span>武器種ごとに、一丁だけ。${n ? `持っているのは ${n}/7 丁。` : 'この店でしか買えない。'}</span></button>`; },
  draw() {
    Home.purse(); const it = ITEM[this.id], k = it.slot, w = Hunter.weapon(it, 1, 1), X = EXAMS['x_' + k], lv = Life.peak(), A = this.can(), B = this.passed(k), own = this.own(it.id), poor = Hunter.s.money < TEKKA.price, C = CUTS[it.id].c, box = $('fgbox'), sx = box.querySelector('.fgrow')?.scrollLeft || 0;
    const kw = own && Kiwa.panel(it, w); const bar = (n, v, m, t) => `<div class="bar"><span>${n}</span><i><u style="width:${clamp(v / m * 100, 3, 100).toFixed(0)}%"></u></i><b class="num">${t}</b></div>`, st = (ok, t, s) => `<li class="${ok ? 'ok' : ''}"><i aria-hidden="true">${ok ? '✓' : ''}</i><b>${t}</b><span>${s}</span></li>`;
    box.style.setProperty('--a', C[0]); box.style.setProperty('--b', C[1]); box.style.setProperty('--c', own && Kiwa.n(it.id) >= 10 ? Kiwa.T(it.id)[1] : C[2]);
    box.innerHTML = `<div class="fgst"><b class="fgbig" aria-hidden="true">${it.name}</b><p class="fgn ${this.msg ? 'on' : ''}" role="status">${this.msg || it.note}</p><div class="spin" role="img" aria-label="${it.name}の立体表示"></div><h3><small>${KINDS[k]}　${stars(it.star)}</small>${it.name}${Kiwa.n(it.id) ? ` +${Kiwa.n(it.id)}` : ''}<i>${it.yomi}</i></h3><button class="try" data-fgt="try">試し撃ち</button></div>
<div class="fgin"><div class="fgsc"><p class="trait"><b>${it.trait[0]}</b>${it.trait[1]}</p><div class="fgbars">${kw ? '' : bar('威力', w.dmg * (w.pellets || 1), 380, Math.round(w.dmg) + (w.pellets ? `×${w.pellets}` : ''))}${bar('連射', w.rpm, 1200, w.rpm)}${bar('弾数', w.mag, 160, w.mag)}${kw ? '' : bar('斬光', w.slash.dmg, 900, w.slash.dmg)}</div>
${kw ? kw[0] : `<ul class="fgc">${st(A || own, `評判 Lv.${TEKKA.lv}`, Life.s.hof.n ? "殿堂入り" : `いま Lv.${lv}`)}${st(B || own, `認定試験「${X.name}」`, B || own ? '合格' : `${X.n}枚中${X.need}枚で合格　残り${this.rest()}/${TEKKA.tries}回`)}${st(own || !poor, yen(TEKKA.price), own ? '購入ずみ' : poor ? `あと ${yen(TEKKA.price - Hunter.s.money)}` : '用意できている')}</ul>`}</div>
<div class="fgbt">${kw ? kw[1] : B ? `<button class="go ${this.sure ? 'sure' : ''} ${poor ? 'poor' : ''}" data-fgt="buy">${this.sure ? 'もう一度押すと購入' : '購入する'}<span class="num">${yen(TEKKA.price)}</span></button>` : A ? this.btn('data-fgt="exam"', '認定試験を受ける', X.rule) : `<button class="go" disabled><span>評判 Lv.${TEKKA.lv} で挑戦できる<small>${X.rule}</small></span></button>`}</div></div>
<div class="fgrow">${TEKKA.ids.map(i => `<button data-fgi="${i}" aria-pressed="${i === it.id}">${Thumb.lazy(ITEM[i])}<b>${ITEM[i].name}</b><small>${this.own(i) ? Kiwa.n(i) ? `+${Kiwa.n(i)}` : '所持' : this.passed(ITEM[i].slot) ? '合格ずみ' : KINDS[ITEM[i].slot]}</small></button>`).join('')}</div>`;
    box.querySelector('.fgrow').scrollLeft = sx; Spin.mount(box.querySelector('.spin'), it);
  },
  say(t) { this.msg = t; this.draw(); },
  click(e) {
    const i = e.target.closest('[data-fgi]'), b = e.target.closest('[data-fgt]')?.dataset.fgt; if (i) { this.id = i.dataset.fgi; this.sure = false; this.msg = ''; Sound.ui('uiTap'); return this.draw(); }
    if (b === 'try') { const id = this.id; return Range.demo(id, () => this.open(id)); } if (b === 'exam') return this.exam(); if (b === 'buy') return this.buy();
  },
  buy() {
    const it = ITEM[this.id], S = Hunter.s; if (!this.here() || !this.can() || !this.passed(it.slot) || this.own(it.id)) return; if (S.money < TEKKA.price) { Sound.play('dry', { vol: .6 }); return this.say(`あと ${yen(TEKKA.price - S.money)} 足りません。`); } if (!this.sure) { this.sure = true; Sound.ui('uiTap'); return this.draw(); }
    this.sure = false; S.money -= TEKKA.price; S.owned[it.id] = 1; Life.stat('buy'); Hunter.save(); Sound.play('coin', { vol: .7 }); const done = () => { if (G.state === 'forge') this.say(`「${it.name}」を受けとった。`); }; Spin.stop(); if (G.opt.fxs) Show.cut({ it, isNew: true, lv: 1, back: 0 }, done); else { Sound.play('rare', { vol: .7 }); done(); }
  },
  // ---- 認定試験 ----
  exam() {
    const k = ITEM[this.id].slot; if (!this.here() || !this.can()) return; const no = Coop.on ? '友達と一緒のときは受けられません。' : Roam.locked() || Roam.job?.limit ? 'いまの仕事を終えてから受けられます。' : this.bar(); if (no) { Sound.play('dry', { vol: .5 }); return this.say(no); }
    Shop.via = null; Home.street = false; Roam.back(); Range.enter(() => { this.sit('x_' + k); Enter.last = 'range'; Enter.away = 0; }, 1);
  },
  graded(R) {
    const k = R.course, X = EXAMS[k], ok = R.down >= X.need && !R.pals; R.res = { exam: k, ok, down: R.down, pals: R.pals }; if (ok) { Life.set('tk_' + X.kind); Life.check(); Hunter.save(); } R.free(); R.open('result'); Sound.play(ok ? 'rare' : 'down', { vol: .6 }); if (ok) Sound.play('grand', { vol: .5, delay: .2 }); R.say(pick(TKSAY[ok ? 'ok' : 'no']), 2);
  },
  result(b, q) {
    const X = EXAMS[q.exam]; b.innerHTML = `<div class="rgr fgr ${q.ok ? 'ok' : ''}"><small>CERTIFICATION</small><b>${q.ok ? '合格' : '不合格'}</b><span>認定試験「${X.name}」</span></div><div class="rgs"><p class="big"><i class="num">${q.down}</i>/ ${X.n}枚<small>合格は${X.need}枚</small></p><p class="nx">${q.ok ? `「${ITEM['t_' + X.kind].name}」を買えるようになった。` : q.pals ? '客を撃つと、その場で不合格。' : `あと${X.need - q.down}枚で合格だった。`}${q.ok ? '' : `<br>試験は7種類を合わせて${TEKKA.span / 36e5}時間に${TEKKA.tries}回まで。残り${this.rest()}回。`}</p><div class="row">${q.ok ? '' : this.btn(`data-c="${q.exam}"`, 'もう一度受ける', '試験料')}<button class="${q.ok ? 'go' : ''}" data-fg="${X.kind}">誂えの棚へ戻る</button></div></div>`;
  },
  // 試験のあと、店の奥の棚へ戻る
  back(kind) { if (G.fading) return; Home.street = false; Roam.back(); G.fade(() => { Range.out(); Enter.id = 'gunshop'; this.here() ? this.open('t_' + kind) : G.feed('鉄火はもう閉まっている'); }); },
  init() {
    $('fgbox').onclick = e => this.click(e);
    // 待ち時間の表示を進め、回数が戻ったら画面を作り直す
    setInterval(() => { const e = !document.hidden && ['forge', 'range'].includes(G.state) && $(G.state === 'forge' ? 'fgbox' : 'rgbox').querySelector('[data-fgw]'); if (!e) return; if (!this.rest()) e.textContent = this.wait(); else G.state === 'forge' ? this.draw() : Range.draw(); }, 5000);
  },
};
const TKSAY = { ok: ['smile|認める。あの棚の銃は、あんたが持っていい。', 'surprise|……合格。採点を間違えたか、二度見した。'], no: ['まだ早い。銃が泣く。', '惜しいとは言わない。でも、また来て。'] };
SHOPS.gunshop.top = () => Atelier.banner();
FEATS.push({ id: 'tek1', name: '鉄火の目利き', text: '鉄火の認定試験に1つ合格する', f: () => Object.values(EXAMS).filter(x => Atelier.passed(x.kind)).length, n: 1 }, { id: 'tek7', name: '七つの銘', text: '鉄火の誂えを7丁すべてそろえる', f: () => TEKKA.ids.filter(i => Atelier.own(i)).length, n: 7 });
MSGS.push({ id: 'a25', from: 'ritsu', if: () => Life.peak() >= TEKKA.lv, t: ['奥の棚を開けた。武器種ごとに一丁ずつ、私の最高の仕事。', '売るのは店の中だけ。それと、先に腕を見せてもらう。'], g: ['map', 'central', '中央繁華街を見る'] });

// 武器ごとの戦闘エフェクト：発射の光、弾の軌跡、着弾、命中の手ごたえ、持ちかえや滑りこみの残像
// 種類ごとに形も色も変える。c: 軌跡の色、c2: 火花の色、shake: 発射の揺れ、kick: 画角の跳ね、stop: 命中の一瞬の止め、hit: 命中の大きさ
const ARMS = {
  rifle: { c: [1, 2.8, 5], c2: [5, 1.6, 1.8], shake: .035, kick: .35, stop: .008, hit: 1 },
  smg: { c: [.7, 4.2, 4.6], c2: [4.6, .9, 3.2], shake: .02, kick: .15, stop: 0, hit: .7 },
  shotgun: { c: [5, 2.1, .5], c2: [6, 2.6, .6], shake: .22, kick: 2.4, stop: .035, hit: 1.25 },
  sniper: { c: [1.6, 4.6, 2.2], c2: [2, 5, 2.6], shake: .26, kick: 3.4, stop: .05, hit: 1.6 },
  lmg: { c: [5, 3.4, .7], c2: [6, 2.2, .5], shake: .06, kick: .5, stop: 0, hit: .95 },
  launcher: { c: [3, 1.6, 5], c2: [3.4, 1.8, 6], shake: .2, kick: 2, stop: 0, hit: 1 },
  pistol: { c: [4.4, 3.8, 2.6], c2: [5, 4.2, 2.4], shake: .03, kick: .5, stop: .018, hit: .85 },
  throw: { c: [1.6, 2.2, 3.6], c2: [2, 2.6, 4], shake: 0, kick: 0, stop: .02, hit: .8 },
};
const Arms = {
  heat: 0, ghosts: [], gi: 0,
  of(w) { return w?.arm || ARMS[w?.kind] || ARMS.rifle; },
  // ---- 発射 ----
  muzzle(w, p, f) {
    if (w.beam) return Charge.muzzle(w, p, f);
    const A = this.of(w), k = w.as || w.kind, n = G.gun.shots, Q = FX.pops, S = FX.streak, tp = G.opt.tps, at = (d, u = 0) => p.clone().addScaledVector(f, d).add(new V3(0, u, 0)), side = new V3(-f.z, 0, f.x), glow = (s, c, life = .055) => tp && FX.glow.emit({ x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0, r: c[0], gC: c[1], b: c[2], a: 1, s0: w.flash * s, s1: w.flash * s * .45, life, fin: 999 }), spray = (m, v, w0, life, c) => { for (let i = 0; i < m; i++) S.spark(p, f.clone().multiplyScalar(rand(v * .4, v)).add(new V3(rand(-w0, w0), rand(-w0 * .4, w0), rand(-w0, w0))), rand(life * .4, life), c); };
    FX.flashLight(p, { shotgun: 46, sniper: 52, launcher: 30, lmg: 24, smg: 13 }[k] || 20, k === 'sniper' ? .14 : .08, A.c2); G.shake(A.shake); Gfx.kick(A.kick * (1 - G.gun.ads * .4)); this.heat = Math.min(1, this.heat + { lmg: .035, smg: .03, rifle: .035, shotgun: .16, sniper: .3 }[k] || 0);
    if (k === 'rifle') { glow(2.6, [7, 4.2, 1.8]); if (n % 3 === 0) Q.add(at(.3), POP.flare, 1.1, .07, [2.4, 2, 1.5], { rot: 0 }); spray(4, 13, 2.4, .2, A.c2); FX.smoke(at(.25), f, 1); }
    else if (k === 'smg') { glow(2, [3, 5, 5.4], .04); Q.add(at(.2), POP.star2, rand(.24, .42), .045, n % 2 ? [.8, 2, 2.2] : [2.2, .9, 1.8]); spray(3, 9, 3, .12, n % 2 ? A.c : A.c2); if (n % 5 === 4) FX.smoke(at(.2), f, 1); }
    else if (k === 'shotgun') { // 扇に広がる火の粉と、腹に響く輪
      glow(3.6, [8, 3.6, 1]); Q.add(at(.5), POP.star, 1.5, .09, [2.2, 1.5, .7]); Q.add(at(.9), POP.ring, 2.2, .2, [2.2, 1.3, .5], { ring: 1 }); for (let i = 0; i < 20; i++) { const a = rand(-.45, .45), v = rand(7, 20), d = f.clone().multiplyScalar(v).addScaledVector(side, Math.sin(a) * v); d.y += rand(-1.5, 3); S.spark(p, d, rand(.18, .5), i % 3 ? A.c2 : [6, 4.6, 1.6]); }
      Post.burst(.8); Post.shock(at(1.4), 2.2, .7, .22); FX.smoke(at(.3), f, 3);
    } else if (k === 'sniper') { // 横へ抜ける長い閃光と、銃口のまわりの歪み
      glow(4, [3, 7, 3.6], .1); Q.add(at(.4), POP.spear, 4.6, .13, [1.3, 2.2, 1.5], { rot: 0 }); Q.add(at(.4), POP.flare, 2, .1, [2, 2.3, 2], { rot: .78 }); for (let i = 0; i < 3; i++) Q.add(at(1 + i * 1.5), POP.ring, 1.5 - i * .35, .2 + i * .07, [1.1, 1.9, 1.3], { ring: 1 }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) this.wisp(p, side.clone().multiplyScalar(s * rand(1.5, 4)).add(new V3(0, rand(.1, .5), 0)), .5);
      spray(6, 22, 1, .16, A.c2); Post.burst(.7); Post.shock(at(1), 3, .9, .3);
    } else if (k === 'lmg') { // 撃ち続けるほど大きくなる、黄色い炎
      const h = 1 + this.heat * .7; glow(2.8 * h, [7.5, 4.8, 1.2]); Q.add(at(.28), POP.star, .5 * h, .05, [2.2, 1.6 - this.heat * .5, .6]); spray(3 + this.heat * 5 | 0, 11, 3.2, .3, A.c2); if (n % 3 === 0) FX.smoke(at(.25), f, 1.4);
    } else if (k === 'launcher') { // 前へ押し出す煙の輪と、後ろへ抜ける煙
      glow(3, [4, 2.4, 7], .09); Q.add(at(.5), POP.puffring, 1.7, .4, [1.2, 1, 1.6], { ring: 1 }); Q.add(at(1.1), POP.ring, 1.3, .26, [1.4, 1, 2.2], { ring: 1 }); for (let i = 0; i < 5; i++) this.wisp(p, f.clone().multiplyScalar(-rand(1, 3)).addScaledVector(side, rand(-1.2, 1.2)).add(new V3(0, rand(.3, 1), 0)), .7); spray(7, 8, 2, .3, A.c2); FX.smoke(at(.3), f, 2.4);
    } else { glow(2.4, [6, 5, 3]); Q.add(at(.22), POP.spear, .95, .06, [2.2, 2, 1.5], { rot: 1.57 }); Q.add(at(.22), POP.flare, .6, .06, [2.2, 2, 1.6], { rot: 0 }); spray(3, 11, 1.6, .16, A.c2); FX.smoke(at(.2), f, 1); }
    FX.blast(p, f, { shotgun: 1.5, sniper: 1.7, launcher: 1.2 }[k] || (G.player.crouch > .5 ? 1 : .45));
  },
  wisp(p, v, s) { FX.puff(p.x, p.y, p.z, [.8, .76, .88], { vx: v.x, vy: v.y, vz: v.z, s0: .06, s1: s * rand(.7, 1.2), a: .3, life: rand(.4, 1), drag: 4.5, fin: 60 }); },
  // ---- 弾の軌跡 ----
  tracer(w, a, b, i) {
    const S = FX.streak, A = this.of(w), k = w.as || w.kind, d = b.clone().sub(a), L = d.length(); d.divideScalar(L || 1); if (w.beam) return Charge.trail(w, a, b, d, L);
    if (k === 'sniper') { // まっすぐ残る光と、途中に浮かぶ輪
      S.push({ k: 2, a: a.clone(), b: b.clone(), t: 0, life: .42, col: A.c.map(v => v * .55), w: .05 }); S.push({ k: 2, a: a.clone(), b: b.clone(), t: 0, life: .16, col: [3, 5, 3.6], w: .02 }); for (let s = 5, j = 0; s < Math.min(L, 46); s += 6 + j * 1.5, j++) FX.pops.add(a.clone().addScaledVector(d, s), POP.ring, .9, .24 + j * .05, [1, 1.8, 1.25], { ring: 1 }); return;
    }
    if (k === 'shotgun') return void S.push({ k: 0, o: a.clone(), d, L: Math.min(L, 22), s: 0, v: 120, len: 4.5, col: i % 2 ? A.c : [5, 3.4, 1.2], w: .026 });
    if (k === 'smg') return void S.push({ k: 0, o: a.clone(), d, L, s: 0, v: 190, len: 4, col: G.gun.shots % 2 ? A.c : A.c2, w: .024 });
    if (k === 'pistol') return void (S.push({ k: 0, o: a.clone(), d, L, s: 0, v: 260, len: 7, col: A.c, w: .03 }), S.push({ k: 2, a: a.clone(), b: b.clone(), t: 0, life: .07, col: A.c.map(v => v * .3), w: .014 }));
    if (k === 'lmg') { S.push({ k: 0, o: a.clone(), d, L, s: 0, v: 170, len: 13, col: A.c, w: .052 }); S.push({ k: 2, a: a.clone(), b: b.clone(), t: 0, life: .1, col: A.c.map(v => v * .22), w: .03 }); return; }
    S.tracer(a, b, A.c);
  },
  // ---- 物に当たったとき。共通の砂煙や破片に、武器ごとの跡を足す ----
  impact(w, p, n, i) {
    const S = FX.streak, Q = FX.pops, A = this.of(w), k = w.as || w.kind, q = p.clone().addScaledVector(n, .1), fly = (m, v, c, life) => { for (let j = 0; j < m; j++) S.spark(q, new V3(n.x * v + rand(-v, v) * .8, Math.abs(n.y) * v + rand(0, v), n.z * v + rand(-v, v) * .8), rand(life * .4, life), c); };
    if (k === 'shotgun') { if (i % 2 === 0) fly(3, 4, A.c2, .8); }
    else if (k === 'sniper') { Q.add(q, POP.spear, 2.6, .16, [1.2, 2.1, 1.5]); Q.add(q, POP.ring, 2.8, .34, [1, 1.8, 1.2], { ring: 1 }); fly(14, 8, A.c2, .5); Post.shock(q, 2.4, .8, .28); for (let j = 0; j < 6; j++) FX.chips.add(q, new V3(n.x * 4 + rand(-3, 3), rand(1, 6), n.z * 4 + rand(-3, 3)), rand(.03, .06), rand(2, 4), 0x8a8494); }
    else if (k === 'lmg') { fly(5, 6, A.c2, .4); if (G.gun.shots % 3 === 0) FX.chips.add(q, new V3(n.x * 3 + rand(-2, 2), rand(1, 4), n.z * 3 + rand(-2, 2)), .04, 3, 0x8a8494); }
    else if (k === 'smg') fly(3, 5, G.gun.shots % 2 ? A.c : A.c2, .2);
    else if (k === 'pistol') Q.add(q, POP.flare, .7, .09, [2, 1.8, 1.3]);
  },
  // ---- 人に当たったとき ----
  strike(w, p, d, head, kill) {
    const S = FX.streak, Q = FX.pops, A = this.of(w), k = w.as || w.kind, m = A.hit, go = (n, f, r, c, life) => { for (let i = 0; i < n; i++) S.spark(p, new V3(d.x * f + rand(-r, r), rand(-1, r), d.z * f + rand(-r, r)), rand(life * .4, life), c); };
    FX.strike(p, d, head, kill, m); if (G.opt.fxs && A.stop && this.sT !== G.time) { this.sT = G.time; G.stop = Math.max(G.stop || 0, A.stop * (kill ? 1.6 : head ? 1.3 : 1)); }
    if (k === 'sniper') { Q.add(p, POP.spear, 5, .2, [1.4, 2.3, 1.7], { rot: 0 }); go(18, 16, 2.4, A.c2, .4); Post.shock(p, 3.4, 1, .32); Q.add(p.clone().addScaledVector(d, 1), POP.ring, 2.6, .3, [1.2, 2, 1.4], { ring: 1 }); }
    else if (k === 'shotgun') { go(12, 6, 6, A.c2, .7); Q.add(p, POP.star, 1.5, .11, [2.2, 1.4, .6]); if (kill) Post.shock(p, 3, .9, .3); }
    else if (k === 'smg') { for (let i = 0; i < 3; i++) Q.add(p.clone().add(new V3(rand(-.18, .18), rand(-.18, .18), rand(-.18, .18))), POP.spear, rand(.4, .75), .08, i % 2 ? [.7, 2, 2.2] : [2.2, .7, 1.6]); go(4, 5, 5, G.gun.shots % 2 ? A.c : A.c2, .22); }
    else if (k === 'lmg') { go(8, 9, 4, A.c2, .5); if (G.gun.shots % 2 === 0) Q.add(p, POP.star, .95, .08, [2.2, 1.6, .5]); }
    else if (k === 'pistol') Q.add(p, POP.spear, 1.5, .11, [2.2, 2, 1.5], { rot: rand(-.4, .4) });
    else if (k === 'rifle') go(5, 8, 3, A.c, .28);
  },
  // 飛んでいる榴弾の尾
  trail(n, dt) { const v = n.v; FX.streak.spark(n.p, new V3(-v.x * .12 + rand(-1.4, 1.4), rand(-.5, 1.4), -v.z * .12 + rand(-1.4, 1.4)), rand(.2, .45), this.of(n.hot).c2); this.wisp(n.p, new V3(rand(-.3, .3), .3, rand(-.3, .3)), .55); if ((n.rt = (n.rt || 0) - dt) < 0) { n.rt = .06; FX.pops.add(n.p, POP.ring, .7, .24, [1.3, .95, 2.1], { ring: 1 }); } },
  // ---- 残像 ----
  init() {
    this.gm = c => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { col: { value: new THREE.Color(...c) }, a: { value: 0 } },
      vertexShader: '#include <common>\n#include <skinning_pars_vertex>\nvarying float r;void main(){\n#include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\nvec4 m=modelViewMatrix*vec4(transformed,1.);r=1.-abs(dot(normalize(normalMatrix*objectNormal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',
      fragmentShader: 'uniform vec3 col;uniform float a;varying float r;void main(){gl_FragColor=vec4(col*(.12+smoothstep(.25,.8,r)*.9),a);\n#include <colorspace_fragment>\n}' });
  },
  // 体の残像。いまの骨の向きを写しとって、その場に残す
  body(c, a = .5, life = .32) {
    if (!G.opt.fxs || !G.opt.tps || Gfx.q < 1 || !G.body.root.visible) return; const src = G.body.skinm || G.body.mesh; if (this.pn !== src.skeleton.bones.length) { this.pn = src.skeleton.bones.length; for (const q of this.pool || []) { G.scene.remove(q); q.skeleton.dispose(); q.material.dispose(); } this.pool = null; this.gi = 0; } const g = this.pool ||= Array.from({ length: 5 }, () => { const B = src.skeleton.bones.map(() => new THREE.Bone()), m = new THREE.SkinnedMesh(src.geometry, this.gm([1, 1, 1])); m.boundingSphere = src.boundingSphere; m.bind(new THREE.Skeleton(B, src.skeleton.boneInverses), new THREE.Matrix4()); m.frustumCulled = false; m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.renderOrder = 4; m.visible = false; G.scene.add(m); return m; }), m = g[this.gi = (this.gi + 1) % g.length];
    m.geometry = src.geometry; src.skeleton.bones.forEach((b, i) => m.skeleton.bones[i].matrixWorld.copy(b.matrixWorld)); m.matrixWorld.copy(src.matrixWorld); m.bindMatrixInverse.copy(m.matrixWorld).invert(); m.material.uniforms.col.value.setRGB(...c); m.visible = true; this.add(m, a, life);
  },
  // 手に持つ武器の残像
  gun(c, a = .8, life = .26) {
    if (!G.opt.fxs || !G.opt.tps || Gfx.q < 1 || !G.body.root.visible || !G.body.hold.visible || !G.body.gm) return; const M = this.gm(c), g = new THREE.Group(); G.body.gm.updateWorldMatrix(true, true); G.body.gm.traverse(o => { if (!o.isMesh || !o.visible) return; const m = new THREE.Mesh(o.geometry, M); m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.matrixWorld.copy(o.matrixWorld); m.frustumCulled = false; m.renderOrder = 4; g.add(m); }); g.matrixWorldAutoUpdate = false; g.material = M; G.scene.add(g); this.add(g, a, life, true);
  },
  add(m, a, life, once) { this.ghosts = this.ghosts.filter(g => g.m !== m); this.ghosts.push({ m, a, life, t: 0, once }); m.material.uniforms.a.value = a; },
  tint() { const c = this.of(G.gun.cur).c, m = Math.max(...c); return c.map(v => v / m * 1.5); },
  tick(dt) {
    this.heat = Math.max(0, this.heat - dt * .16); const g = G.gun, P = G.player;
    for (const o of this.ghosts) { o.t += dt; const k = Math.max(0, 1 - o.t / o.life); o.m.material.uniforms.a.value = o.a * k * k; if (!k) { o.m.visible = false; if (o.once) { G.scene.remove(o.m); o.m.material.dispose(); } o.end = 1; } } this.ghosts = this.ghosts.filter(o => !o.end);
    // 撃ったあとの熱い銃口から、細い煙が上がる
    if (this.heat > .3 && g.since > .12 && !G.safe && (this.hT = (this.hT || 0) - dt) < 0) { this.hT = .07; const p = g.toWorld(g.cur.m.muzzle); this.wisp(p, new V3(rand(-.1, .1), rand(.5, .9), rand(-.1, .1)), .14 + this.heat * .2); }
    const id = g.swapTo || g.cur.id; if (id !== this.id) { this.id = id; this.sw = .32; } if (this.sw > 0 && !G.safe) { this.sw -= dt; if ((this.sT2 = (this.sT2 || 0) - dt) < 0) { this.sT2 = .055; this.gun(this.tint()); } } else this.sw = 0;
    if ((P.dodge || P.slide > .25 || (P.air && P.vy > 3.6 && Math.hypot(P.v.x, P.v.z) > 4.6)) && (this.bT = (this.bT || 0) - dt) < 0) { this.bT = P.dodge ? .05 : .075; this.body(Dodge.hot > 0 ? [.5, 1.3, 1.6] : [.18, .85, 1.1], P.dodge ? .48 - Math.max(0, -P.dx * Math.sin(P.yaw) - P.dz * Math.cos(P.yaw)) * .3 : .42); }
  },
  clear() { for (const o of this.ghosts) { o.m.visible = false; if (o.once) { G.scene.remove(o.m); o.m.material.dispose(); } } this.ghosts = []; this.heat = 0; },
};

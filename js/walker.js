// 三人称視点で動く主人公。敵と同じ骨組みに、ホーム画面の主人公の頭、コート、マフラーを着せる
class Walker extends Enemy {
  static geo() {
    const b = new Builder(), B = BONE, A = (bn, g, m, c) => b.add('m', g, m, c, bn), coat = 0x2a2850, dark = 0x15121f, shirt = 0x201c2c, pants = 0x1e1b2e, red = 0xe8274f, gold = 0xffb838, skin = 0xffd9c2;
    A(B.hips, new THREE.SphereGeometry(1, 18, 12), xf(0, .0, 0, 0, 0, 0, .148, .11, .106), pants); A(B.hips, Cyl(.142, .146, .044, 22), xf(0, .075, 0, .02, 0, -.04, 1, 1, .74), 0x6a3a2c); A(B.hips, rbox(.056, .046, .014, .006), xf(0, .075, .108), gold); A(B.hips, Cyl(.152, .156, .036, 22), xf(.012, .01, 0, .05, 0, .24, 1, 1, .76), 0x4a2a24);
    A(B.chest, new THREE.LatheGeometry([[.134, -.05], [.123, .04], [.127, .13], [.152, .24], [.166, .33], [.155, .4], [.1, .45], [.05, .475]].map(p => new THREE.Vector2(...p)), 24), xf(0, 0, 0, 0, 0, 0, 1, 1, .68), shirt); A(B.chest, limb([0, .41, -.004], [0, .55, .012], .045, .041, 14), null, skin);
    for (const s of [-1, 1]) { A(B.chest, new THREE.SphereGeometry(1, 14, 10), xf(s * .165, .4, -.004, 0, 0, s * -.38, .088, .05, .08), coat); A(B.chest, rbox(.07, .012, .05, .005), xf(s * .168, .449, 0, 0, 0, s * -.36), gold); }
    A(B.chest, new THREE.TorusGeometry(.069, .031, 10, 24).rotateX(1.45), xf(0, .478, .006, 0, 0, .06, 1.08, .95, 1), red); A(B.chest, new THREE.TorusGeometry(.076, .025, 10, 24).rotateX(1.7), xf(0, .447, .01, 0, 0, -.1, 1.05, 1, 1), 0xc81c44);
    A(B.chest, Cyl(.166, .17, .046, 26), xf(0, -.005, -.012, 0, 0, 0, 1, 1, .8), 0x15121f); A(B.chest, rbox(.07, .034, .012, .005), xf(0, -.005, -.15), gold);
    for (const [u, f] of [[B.ual, B.fal], [B.uar, B.far]]) { A(u, limb([0, 0, 0], [0, -.28, 0], .067, .051, 14), null, coat); A(f, new THREE.SphereGeometry(.051, 12, 8), null, coat); A(f, limb([0, 0, 0], [0, -.2, 0], .051, .054, 14), null, coat); A(f, limb([0, -.17, 0], [0, -.215, 0], .0575, .059, 14), null, red); A(f, limb([0, -.163, 0], [0, -.171, 0], .0585, .0585, 14), null, gold); A(f, limb([0, -.2, 0], [0, -.25, 0], .035, .031, 12), null, dark); A(f, rbox(.058, .086, .042, .015), xf(0, -.288, .006), dark); A(f, limb([0, -.3, .022], [0, -.33, .038], .0165), null, dark); }
    for (const [t, s, ft] of [[B.thl, B.shl, B.ftl], [B.thr, B.shr, B.ftr]]) {
      A(t, limb([0, .03, 0], [0, -.43, 0], .094, .064, 14), null, pants); A(s, new THREE.SphereGeometry(.064, 12, 8), null, pants); A(s, limb([0, 0, 0], [0, -.16, 0], .063, .06, 14), null, pants); A(s, limb([0, -.13, 0], [0, -.4, 0], .07, .052, 14), null, dark); A(s, limb([0, -.115, 0], [0, -.145, 0], .074, .074, 14), null, 0x2c2740); for (const y of [-.22, -.32]) { A(s, limb([0, y, 0], [0, y - .02, 0], .068 + (y + .22) * .08, .066 + (y + .22) * .08, 14), null, 0x3a3450); A(s, rbox(.026, .024, .012, .003), xf(0, y - .01, .066 + (y + .22) * .08), gold); }
      A(ft, new THREE.SphereGeometry(1, 14, 10), xf(0, -.045, .055, 0, 0, 0, .046, .044, .115), dark); A(ft, rbox(.088, .024, .25, .008), xf(0, -.083, .035), 0x3a3450);
    }
    return b.geometry('m', 1.6, true);
  }
  constructor(mat) {
    Enemy.geo[6] = Walker.geo(); super(6, mat); const k = BONE, B = this.bones, hd = new THREE.Group(); for (const c of Hero.head.children) hd.add(c.clone()); hd.position.set(0, .135, .012); hd.scale.setScalar(1.08); B[k.head].scale.setScalar(1); B[k.head].add(hd);
    this.guns = {}; this.hold = new THREE.Group(); this.hold.rotation.y = Math.PI; B[k.gun].add(this.hold); this.phase = 0; this.aimT = 0; this.sp = 0; this.dir = 0; this.lag = 0; this.byaw = 0; this.alive = true;
    // コートとマフラー：走ると後ろへ流れる
    const S = this, red = 0xe8274f; this.cloths = [
      Hero.cloth(30, 14, (u, v, t, o) => {
        const s = S.sp, open = lerp(.62, .8, smooth(.1, .75, v)) - .12 * smooth(.5, 1, v), a = lerp(open, 6.2832 - open * .92, u), back = (1 - Math.cos(a)) / 2, w = smooth(.33, 1, v), r = v < .4 ? lerp(.18, .152, smooth(0, .38, v)) : lerp(.152, .3 + s * .05, ((v - .4) / .6) ** .8), fold = 1 + Math.sin(a * 7 + 1 + v) * .055 * w, sh = 1 - .3 * (1 - smooth(0, .12, v)), fl = Math.sin(t * (3 + s * 9) - v * 5 + a * 2);
        o.set(Math.sin(a) * r * fold * sh, lerp(.43, -.7, v) - .02 * Math.abs(Math.sin(a)) * (1 - smooth(0, .1, v)), Math.cos(a) * r * fold * lerp(.7, .82, w) * sh - .012); const m = Math.min(1.3, s); o.z -= w * w * (.05 + .34 * m) * back; o.y += w * w * (.02 + .22 * m + S.up * .3 + S.low * .34) * (.35 + .65 * back) + w * fl * .02 * (.4 + m); o.x += w * w * (S.lag * .5 + fl * .018 * (.5 + m)); o.z += w * fl * .016;
      }, 0x2a2850, red),
      Hero.cloth(20, 4, (u, v, t, o) => { const a = lerp(.72, 5.56, u), f = Math.sin((u - .5) * Math.PI) ** 2, r = lerp(.096, .127, v); o.set(Math.sin(a) * r, .435 + v * lerp(.118, .062, f), Math.cos(a) * r * .86 - .014); }, 0x2a2850, red),
      ...[[.03, .47, .8, 0, .1], [-.02, .45, .58, 1.9, .085]].map(([x, y, len, q, wd]) => Hero.cloth(3, 14, (u, v, t, o) => { const m = Math.min(1.2, S.sp), s = v * len, a = t * (2.6 + m * 7) - v * 6 + q; o.set(x + (u - .5) * wd * (1 - .15 * v) + Math.sin(a) * .06 * v + S.lag * v * .6, y - s * lerp(.8, .16, Math.min(1, m)) + Math.cos(a * .8) * .035 * v * (.4 + m) + S.up * s * .5, -.085 - s * lerp(.42, .95, Math.min(1, m)) - v * .06); }, red, 0xb0143c)),
    ]; B[k.chest].add(...this.cloths); this.up = this.low = 0; this.root.visible = false;
  }
  arm(w) { // 手に持つ銃を、いま使っている武器に合わせる
    if (this.w === w.m) return; this.w = w.m; let g = this.guns[w.name]; if (!g) { g = this.guns[w.name] = new THREE.Group(); const hide = new Set([w.m.hand, w.m.rh, w.m.flash, w.m.shell]); for (const c of w.m.g.children) if (!hide.has(c)) { const q = c.clone(); q.traverse(o => { o.castShadow = true; }); g.add(q); } g.scale.setScalar(1.06); } this.hold.clear(); this.hold.add(g);
  }
  tick(dt) {
    const P = G.player, g = G.gun, s = Math.hypot(P.v.x, P.v.z), k = BONE; this.arm(g.cur); this.aimT = G.input.fire || g.ads > .2 || g.since < .4 ? 1.1 : Math.max(0, this.aimT - dt); const run = P.sprint > .5, aim = this.aimT > 0 && !run && G.state !== 'dying';
    this.aim = damp(this.aim || 0, aim || g.reloading ? 1 : 0, 12, dt); const fwd = P.yaw + Math.PI; let want = this.byaw; if (aim || g.reloading) want = fwd; else if (s > .5) want = Math.atan2(P.v.x, P.v.z); let d = want - this.byaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const turn = d * (1 - Math.exp(-(aim ? 22 : 10) * dt)); this.byaw += turn; this.lag = damp(this.lag, clamp(-turn / Math.max(dt, .004) * .05, -.5, .5), 6, dt);
    this.yaw = this.byaw; this.walk = damp(this.walk || 0, P.air ? 0 : s, 12, dt); this.sp = damp(this.sp, P.air ? .8 : s / 6, 5, dt); if (!P.air) this.phase += s * dt * (run ? 2.0 : 2.5); const md = Math.atan2(P.v.x, P.v.z) - this.byaw; if (s > .4) { let q = md - this.dir; q = Math.atan2(Math.sin(q), Math.cos(q)); this.dir += q * (1 - Math.exp(-14 * dt)); }
    this.crouch = P.crouch; this.air = damp(this.air || 0, P.air ? 1 : 0, P.air ? 16 : 11, dt); this.sl = damp(this.sl || 0, P.slide ? 1 : 0, 12, dt); this.up = damp(this.up, P.air ? clamp(-P.vy * .22, -.3, 1) : 0, 7, dt); this.low = Math.max(this.crouch * .8, this.sl); this.dead = G.state === 'dying' ? smooth(0, .8, G.deadT || 0) : 0; this.pitch = damp(this.pitch || 0, (P.pitch + g.curP) * this.aim, 25, dt);
    this.pose(); for (const c of this.cloths) c.wave(G.time);
  }
  pose() {
    if (!this.hold) return; const P = G.player, G2 = G.gun, B = this.bones, k = BONE, w = Math.min(1, this.walk / 2.6), run = smooth(4.4, 6, this.walk), c = this.crouch * (1 - this.sl), ph = this.phase, F = new V3(0, 0, 1), a = this.aim, sl = this.sl, ar = this.air, D = this.dead, X = Math.sin(this.dir), Z = Math.cos(this.dir), p = this.pitch;
    this.root.position.copy(P.p); this.root.position.y -= P.lift; this.root.rotation.set(0, this.byaw, 0); if (D) { this.root.rotateX(-1.45 * D); this.root.position.y += .12 * D; }
    const hy = .95 - c * .37 - sl * .52 - w * .03 - run * .03 + Math.abs(Math.sin(ph)) * (.03 + run * .03) * w + Math.sin(G.time * 1.8) * .004 * (1 - w); B[0].position.set(0, hy, -sl * .1); B[0].rotation.set(-sl * .4, Math.sin(ph) * .14 * w * Z, 0);
    const lean = .04 + (w * .06 + run * .2) * lerp(1, Z, a) + c * .16 - sl * .55 + ar * .06; B[1].position.set(0, hy + .09, -sl * .12); B[1].rotation.set(lean - p * a * .45, .4 * a - Math.sin(ph) * .16 * w * (1 - a), Math.sin(ph) * .03 * w - this.lag * .12); B[k.head].position.set(0, .5, .012 + run * .01); B[k.head].rotation.set(-lean * .85 - p * .45, -.34 * a + clamp(Math.atan2(Math.sin(P.yaw + Math.PI - this.byaw), Math.cos(P.yaw + Math.PI - this.byaw)), -.7, .7) * (1 - a) * .7, -B[1].rotation.z);
    const g = B[k.gun], kick = clamp(G2.sz.x, -.05, .12), pis = G2.cur.id === 'pistol', re = G2.reloading ? 1 : 0; this.re = lerp(this.re || 0, re, .2); const R = this.re, sw = G2.swapTo ? 1 : 0; // 下げた構え → 肩にあてた構え
    g.position.set(lerp(-.06, pis ? -.06 : -.115, a), lerp(.2, pis ? .43 : .385, a) + Math.sin(ph * 2) * .014 * w - R * .07 - sw * .15, lerp(.22, pis ? .43 : .25, a) - kick * .7); g.rotation.set(lerp(.55, -lean - p * .55, a) - kick * 1.2 - R * .25, lerp(.95 + Math.sin(ph) * .1 * w, -.4, a), R * .35); g.updateMatrix();
    const h = this.w ? this.w.hand.position : F, rh = new V3(0, -.085, -.055).applyMatrix4(g.matrix), lh = new V3(-h.x * 1.06, h.y * 1.06 - .025, -h.z * 1.06).applyMatrix4(g.matrix); if (D) { rh.lerp(new V3(-.5, .3, .05), D); lh.lerp(new V3(.5, .5, .06), D); }
    if (G2.throwT > 0) { const q = Math.sin(clamp(G2.throwT / .55, 0, 1) * Math.PI); lh.lerp(new V3(.22, .72, .3), q); }
    ik(B[k.uar], B[k.far], new V3(-.178, .385, 0), rh, .28, .28, new V3(-.7, -1, -.3), F); ik(B[k.ual], B[k.fal], new V3(.178, .385, 0), lh, .28, .28, new V3(.7, -1, .1), F);
    for (const [t, s, f, sd, o] of [[k.thl, k.shl, k.ftl, 1, 0], [k.thr, k.shr, k.ftr, -1, Math.PI]]) {
      const q = ph + o, st = (.33 + run * .22) * w, sn = Math.sin(q) * st, lift = Math.max(0, Math.cos(q)) * (.12 + run * .2) * w, T = new V3(sd * (.11 + c * .05) + sn * X * .8, .1 + lift, sn * Z + (1 - w) * sd * (.09 + c * .16) - run * .05); T.lerp(new V3(sd * .13, sd > 0 ? .42 : .22, sd > 0 ? .22 : -.22), ar * .85); T.lerp(new V3(sd * .13, .1 + (sd > 0 ? .06 : 0), sd > 0 ? .72 : .5), sl); T.lerp(new V3(sd * .2, .1, sd * .06), D);
      const W = ik(B[t], B[s], new V3(sd * .092, hy - .02, -sl * .1), T, .44, .42, new V3(sd * .2, 0, 1), F); B[f].position.set(0, -.42, 0); B[f].quaternion.copy(W).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.max(0, -Math.sin(q)) * .7 * w + ar * .5 - sl * .5, sd * .12, 0)));
    }
    this.root.updateMatrixWorld(true);
  }
}

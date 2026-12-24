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
        o.set(Math.sin(a) * r * fold * sh, lerp(.43, -.7, v) - .02 * Math.abs(Math.sin(a)) * (1 - smooth(0, .1, v)), Math.cos(a) * r * fold * lerp(.7, .82, w) * sh - .012); const m = Math.min(1.3, s); o.z -= w * w * (.05 + .34 * m) * back; o.y += w * w * (.02 + .22 * m - Math.max(0, S.leanX || 0) * .22 * back + S.up * .3 + S.low * .34) * (.35 + .65 * back) + w * fl * .02 * (.4 + m); o.x += w * w * (S.lag * .5 + fl * .018 * (.5 + m)); o.z += w * fl * .016;
      }, 0x2a2850, red),
      Hero.cloth(20, 4, (u, v, t, o) => { const a = lerp(.72, 5.56, u), f = Math.sin((u - .5) * Math.PI) ** 2, r = lerp(.096, .127, v); o.set(Math.sin(a) * r, .435 + v * lerp(.118, .062, f), Math.cos(a) * r * .86 - .014); }, 0x2a2850, red),
      ...[[.03, .47, .8, 0, .1], [-.02, .45, .58, 1.9, .085]].map(([x, y, len, q, wd]) => Hero.cloth(3, 14, (u, v, t, o) => { const m = Math.min(1.2, S.sp), s = v * len, a = t * (2.6 + m * 7) - v * 6 + q; o.set(x + (u - .5) * wd * (1 - .15 * v) + Math.sin(a) * .06 * v + S.lag * v * .6, y - s * (lerp(.8, .2, Math.min(1, m)) + Math.max(0, S.leanX || 0) * .9) + Math.cos(a * .8) * .035 * v * (.4 + m) + S.up * s * .5, -.085 - s * lerp(.42, .95, Math.min(1, m)) - v * .06); }, red, 0xb0143c)),
    ]; B[k.chest].add(...this.cloths); this.up = this.low = 0; this.root.visible = false; this.pose(); this.reset(0);
  }
  arm(w) { // 手に持つ銃を、いま使っている武器に合わせる
    if (this.w === w.m) return; this.w = w.m; let g = this.guns[w.name]; if (!g) { g = this.guns[w.name] = new THREE.Group(); g.parts = []; const hide = new Set([w.m.hand, w.m.rh, w.m.flash, w.m.shell]), mv = new Set([w.m.mag, w.m.bolt, w.m.pump]); for (const c of w.m.g.children) if (!hide.has(c)) { const q = c.clone(); q.traverse(o => { o.castShadow = true; }); g.add(q); if (mv.has(c)) g.parts.push([c, q]); } g.scale.setScalar(1.06); } this.hold.clear(); this.hold.add(g); this.gm = g;
  }
  reset(yaw) { this.byaw = yaw; this.ph = 0; this.spd = 0; this.hip = 0; this.dir = 0; this.vx = this.vz = 0; for (const s of [this.lx, this.lz, this.ld, this.fx, this.fz]) s.x = s.v = 0; this.air = this.sl = this.dead = this.w0 = this.tw = 0; }
  // 撃たれた向きへ、上体をはじく
  flinch(from, n) { const P = G.player.p, a = Math.atan2(from.x - P.x, from.z - P.z) - this.byaw, k = clamp(.5 + n * .08, .6, 2.4); this.fx.v -= Math.cos(a) * 6 * k; this.fz.v += Math.sin(a) * 6 * k; }
  tick(dt) {
    const P = G.player, g = G.gun, s = Math.hypot(P.v.x, P.v.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); this.arm(g.cur); for (const [a, b] of this.gm.parts) { b.position.copy(a.position); b.rotation.copy(a.rotation); b.visible = a.visible; }
    this.aimT = G.input.fire || g.ads > .2 || g.since < .4 ? 1.1 : Math.max(0, this.aimT - dt); const run = P.sprint > .5, dead = G.state === 'dying', aim = this.aimT > 0 && !run && !dead, face = aim || g.reloading || g.throwT > 0;
    this.hol = damp(this.hol || 0, G.safe && !dead ? 1 : 0, 9, dt); this.hold.visible = this.hol < .55; this.aim = damp(this.aim || 0, aim ? 1 : 0, aim ? 34 : 8, dt); this.re = damp(this.re || 0, g.reloading && !run ? 1 : 0, 11, dt);
    // 体の向き。構えたら正面、そうでなければ進む向き
    const fwd = P.yaw + Math.PI; let want = this.byaw; if (!dead) { if (P.slide) want = Math.atan2(P.sx, P.sz); else if (face && !run) want = fwd; else if (s > .5) want = Math.atan2(P.v.x, P.v.z); } const d = wrap(want - this.byaw), turn = d * (1 - Math.exp(-(aim ? 20 : 9) * dt)); this.byaw += turn; this.yaw = this.byaw; const rate = turn / Math.max(dt, .004); this.lag = damp(this.lag, clamp(-rate * .05, -.5, .5), 6, dt);
    this.spd = damp(this.spd || 0, P.slide ? 0 : s, 14, dt); this.sp = damp(this.sp, P.air ? .8 : s / 6, 5, dt); this.w0 = damp(this.w0 || 0, s > .35 && !P.slide ? 1 : 0, s > .35 ? 13 : 8, dt); this.tw = damp(this.tw || 0, s < .35 ? clamp(Math.abs(rate) * .3, 0, 1) : 0, 9, dt); // その場で向きを変えるときも足を踏みかえる
    // 横や後ろへ動くときは、腰を進む向きへひねって足を運ぶ
    const c = Math.cos(this.byaw), n = Math.sin(this.byaw); if (s > .35) this.dir = wrap(this.dir + wrap(Math.atan2(P.v.x, P.v.z) - this.byaw - this.dir) * (1 - Math.exp(-16 * dt))); const back = Math.abs(this.dir) > 1.9; this.hip = damp(this.hip || 0, s > .35 ? clamp((back ? wrap(this.dir + Math.PI) : this.dir) * .62, -.85, .85) : 0, 10, dt);
    // 加速、停止、旋回に合わせた体の傾き
    const ax = (P.v.x - this.vx) / Math.max(dt, .004), az = (P.v.z - this.vz) / Math.max(dt, .004); this.vx = P.v.x; this.vz = P.v.z; this.lx.v += clamp(ax * c - az * n + (run ? rate * 5 : rate * 1.5), -40, 40) * dt * .62; this.lz.v += clamp(ax * n + az * c, -40, 40) * dt * .62; for (const q of [this.lx, this.lz, this.ld, this.fx, this.fz]) q.step(dt);
    const was = this.ph; if (!P.air) this.ph += (s * dt * (P.slide ? 0 : 1)) / Gait.cycle(s) + this.tw * dt * 1.5; this.fwd = P.sprint; this.kick = clamp(g.sz.x, -.05, .12);
    if (!P.air && !P.slide && s > .5 && Math.floor(was * 2) !== Math.floor(this.ph * 2)) { Sound.play('step', { vol: lerp(.32, .62, P.sprint) * (1 - P.crouch * .6) }); FX.step(P.p, run); }
    if (P.air && !this.was) { this.lead = Math.sin(this.ph * 6.283) > 0 ? 1 : -1; this.jt = 0; } if (!P.air && this.was) this.ld.v = Math.max(-5, Math.min(-1.4, this.fall * .42)); this.was = P.air; this.fall = P.vy; this.jt = (this.jt || 0) + dt;
    this.crouch = P.crouch; this.air = damp(this.air || 0, P.air ? 1 : 0, P.air ? 20 : 13, dt); this.vyq = damp(this.vyq || 0, clamp(P.vy / 5.7, -1.2, 1), 14, dt); this.sl = damp(this.sl || 0, P.slide ? 1 : 0, P.slide ? 14 : 8, dt); this.up = damp(this.up, P.air ? clamp(-P.vy * .22, -.3, 1) : 0, 7, dt); this.low = Math.max(this.crouch * .8, this.sl); this.dead = dead ? G.deadT || 0 : 0; this.pitch = damp(this.pitch || 0, (P.pitch + g.curP) * Math.max(this.aim, .35), 25, dt);
    this.pose(); for (const q of this.cloths) q.wave(G.time);
  }
  pose() {
    if (!this.lx) { const S = () => new Spring(120, 15); this.lx = S(); this.lz = S(); this.ld = new Spring(150, 17); this.fx = new Spring(190, 15); this.fz = new Spring(190, 15); return; } if (!this.gm) return;
    const P = G.player, W = G.gun, B = this.bones, k = BONE, s = this.spd, a = this.aim * (1 - this.re * .55), sl = this.sl, ar = this.air, c = this.crouch * (1 - sl) * (1 - ar), w = Math.max(this.w0, this.tw * .7) * (1 - sl), gs = Math.max(s, 1.3), p = this.ph, J = Gait.jog(s) * this.w0, Q = Gait.dash(s) * this.w0 * (1 - sl), co = Math.cos(p * 6.2832), T = G.time, pit = this.pitch, pis = W.cur.id === 'pistol', land = Math.max(-.34, Math.min(0, this.ld.x * 1.6));
    const dt = this.dead, buck = kf(dt, [[0, 0], [.3, 1], [2, 1]]), D = kf(dt, [[.18, 0], [.72, 1], [.82, .95], [.92, 1]]);
    this.root.position.copy(P.p); this.root.position.y -= P.lift; this.root.rotation.set(0, this.byaw, 0); if (D) { this.root.rotateX(-1.5 * D); this.root.position.y += .13 * D; }
    // 腰
    const breath = Math.sin(T * 1.9), idle = 1 - w, sway = Math.sin(T * .55) * idle * (1 - ar) * (1 - sl) * (1 - a * .7) * (1 - D), py = -lerp(.1, .2, Q) * co * w, roll = Math.sin(p * 6.2832) * lerp(.05, .075, J) * w + sway * .05;
    let hy = .945 - .035 * w - .045 * J - .015 * Q + Gait.bob(p, gs) * w * (1 - c * .5) + breath * .004 * idle - c * lerp(.4, .23, w) - sl * .55 + land * (1 - sl) - buck * .3 * (1 - D * .6) + ar * .02; const hz = -.02 * J - sl * .16 - c * .03 - buck * .08, hyaw = this.hip + py + sway * .1, sx = sway * .035;
    B[0].position.set(sx, hy, hz); B[0].rotation.set(.1 * J + .16 * Q - sl * .55 + c * .12, hyaw, roll);
    // 上体。腰と逆にひねり、走るほど前に倒す
    const thr = W.throwT > 0 ? 1 - W.throwT / .55 : 0, tw = thr ? kf(thr, [[0, 0], [.28, -.5], [.46, .35], [.7, .4], [1, 0]]) : 0, side = clamp(this.lx.x, -.3, .3), push = clamp(this.lz.x, -.3, .34);
    const lean = .03 + .05 * w + .15 * J * (1 - this.aim * .6) + .2 * Q + c * .2 + push * .9 - land * .9 - sl * .5 + ar * lerp(.05, .2, clamp(.5 - this.vyq * .5, 0, 1)) + this.fx.x + this.kick * -.5 + buck * -.25 + (thr ? kf(thr, [[0, 0], [.28, -.14], [.5, .22], [1, 0]]) : 0);
    const cy = lerp(-py * lerp(lerp(1.1, 2, J), 1.9, Q), -py * .3 + .42, a) + this.re * .2 + tw - sway * .12 + ar * .1 * (1 - a), cr = -roll * .8 - side * .9 + this.fz.x;
    B[1].position.set(sx * 1.1 + side * -.02, hy + .088, hz + .015 * J); B[1].rotation.set(lean - pit * a * .45, cy, cr); this.leanX = lean;
    const lk = clamp(Math.atan2(Math.sin(P.yaw + Math.PI - this.byaw), Math.cos(P.yaw + Math.PI - this.byaw)), -1.1, 1.1) * (1 - D); B[k.head].position.set(0, .5, .012); B[k.head].rotation.set(-lean * .82 - pit * lerp(.8, .5, a) + this.re * .3 + breath * .008 - sl * .1 + buck * .35 + this.fx.x * .6, lerp(lk * .8, 0, a) - cy * .85, -cr * .8);
    // 右手と銃。走るときは片手に提げて腕を振り、止まると両手で低く構える
    const hol = this.hol || 0, one = Math.max(Q, hol) * (1 - this.re) * (1 - this.aim), slack = pis ? Math.max(one, J * .8 * (1 - this.re) * (1 - this.aim)) : one, sw = W.swapTo || W.draw > .15 ? 1 : 0; this.sw = lerp(this.sw || 0, sw, .3); const R = this.re, hv = Math.sin(p * 12.566) * w;
    const swing = (sd, th) => { const f = th + lerp(1.35, 1.75, clamp(th * .7 + .5, 0, 1)), e = new V3(sd * .23, .385 - .28 * Math.cos(th), .27 * Math.sin(th)); return e.add(new V3(-sd * (.05 + .08 * Math.max(0, th)), -.27 * Math.cos(f), .27 * Math.sin(f))); }, amp = lerp(lerp(.55, .3 + .3 * J, hol), .95, Q) * lerp(1, w, hol), rest = lerp(.12, .04, hol);
    const g = B[k.gun], E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), low = new V3(-.13 - co * .025 * J, .1 + hv * lerp(.01, .022, J), .17 + co * lerp(.02, .06, J) * w), hi = new V3(pis ? -.04 : -.125, (pis ? .37 : .305) + breath * .003, (pis ? .4 : .2) - this.kick * .8), rl = new V3(-.13, .17, .24);
    const at = low.lerp(hi, a).lerp(rl, R).lerp(swing(-1, co * amp - rest), slack); at.y -= this.sw * .16; at.x -= this.sw * .04; if (ar && !this.aim) at.lerp(new V3(-.36, .26 - this.vyq * .16, .2), ar * .7 * (1 - this.aim)); if (sl) at.lerp(hi, sl * .5);
    const q = E(.5 + hv * .05 * (.4 + J), .85 - co * lerp(.06, .2, J) * w, co * .08 * J).slerp(E(-lean - pit * .55 - this.kick * 1.3, -cy + this.fz.x * .3, 0), a).slerp(E(-.55, .55, .55), R).slerp(E(.55 - co * .45, .12, -.1), slack); if (ar && !this.aim) q.slerp(E(.1, .3, -.2), ar * .6); if (D) { q.slerp(E(.2, -1.3, 1.2), D); at.lerp(new V3(-.52, .3, .02), D); }
    g.quaternion.copy(q); g.position.set(0, .085, .055).applyQuaternion(q).add(at); g.updateMatrix(); const F = new V3(0, 0, 1), rh = at;
    // 左手。銃を支える、弾倉を替える、腕を振る、手榴弾を投げる
    const h = this.w.hand.position, lh = new V3(-h.x * 1.06, h.y * 1.06 - .025, -h.z * 1.06).applyMatrix4(g.matrix); lh.lerp(swing(1, -co * amp - rest), slack); if (ar && !this.aim) lh.lerp(new V3(.44, .32 - this.vyq * .24, .08), ar * .75 * (1 - this.aim)); if (sl) lh.lerp(new V3(.44, -.06, -.3), sl * (1 - this.aim * .7)); if (thr) lh.lerp(new V3(kf(thr, [[0, .2], [.28, .36], [.46, .2], [.7, -.02], [1, .1]]), kf(thr, [[0, .2], [.28, .62], [.46, .74], [.7, .2], [1, .15]]), kf(thr, [[0, .1], [.28, -.26], [.46, .34], [.7, .42], [1, .2]])), kf(thr, [[0, 0], [.14, 1], [.75, 1], [1, 0]])); if (D) lh.lerp(new V3(.5, .46, .04), D);
    ik(B[k.uar], B[k.far], new V3(-.178, .385, 0), rh, .28, .28, new V3(lerp(-.7, -.25, slack), -1, lerp(-.3, -1.2, slack)), F); ik(B[k.ual], B[k.fal], new V3(.178, .385, 0), lh, .28, .28, new V3(lerp(.7, .25, slack), -1, lerp(.1, -1.2, slack)), F);
    // 脚
    const X = Math.sin(this.dir), Z = Math.cos(this.dir), hs = Math.sin(hyaw), hc = Math.cos(hyaw), ys = Math.sin(this.hip), yc = Math.cos(this.hip), o = this.lo ||= {}, bk = Z < -.3;
    for (const [t, sh, f, sd, off] of [[k.thl, k.shl, k.ftl, 1, 0], [k.thr, k.shr, k.ftr, -1, .5]]) {
      Gait.leg(p + off, gs, o); if (this.tw > this.w0) o.x *= .1; const wd = lerp(.105, .06, Q) + c * .05, liftK = (bk ? .5 : 1) * (1 - c * .45); let y = .1 + (o.y - .1) * liftK, r = bk ? o.r * .3 : o.r;
      const A = new V3(sd * wd * yc + o.x * X, y, -sd * wd * ys + o.x * Z + hz * .4), I = new V3(sd * (.115 + c * .04), .1, sd * lerp(.07, .1, this.aim) + sd * c * .2 - buck * .05); if (c && sd < 0) { I.y += .07 * c; } let ir = c && sd < 0 ? .8 * c : 0; A.lerp(I, 1 - w); r = lerp(ir, r, w);
      if (ar) { const L = sd === this.lead, v = this.vyq, u = clamp(v, 0, 1), dn = clamp(-v, 0, 1), m = clamp(s / 5, 0, 1); const jp = new V3(sd * .1, 0, 0), jr = L ? .25 : .9; // 踏み切り → 頂点で膝を引きつける → 着地へ伸ばす
        const rise = L ? [.5, .34] : [.17, lerp(-.1, -.42, m)], apex = L ? [.52, .22] : [.5, lerp(-.1, -.24, m)], fall = L ? [.11, .24] : [.19, lerp(-.02, -.14, m)]; jp.y = apex[0] + (rise[0] - apex[0]) * u + (fall[0] - apex[0]) * dn; jp.z = apex[1] + (rise[1] - apex[1]) * u + (fall[1] - apex[1]) * dn; A.lerp(jp, ar); r = lerp(r, lerp(jr, L ? -.1 : .5, dn), ar); }
      if (sl) { A.lerp(sd > 0 ? new V3(.13, .11, .72) : new V3(-.17, .15, .3), sl); r = lerp(r, sd > 0 ? -.5 : .1, sl); } if (D) { A.lerp(new V3(sd * .17, .1, sd * .05), D); r = lerp(r, -.1, D); }
      const hp = new V3(sx + sd * .092 * hc, hy - .025 + sd * Math.sin(roll) * .09, hz - sd * .092 * hs), pole = new V3(ys + sd * .14 * (1 - Q), 0, yc), WQ = ik(B[t], B[sh], hp, A, .44, .42, pole, new V3(ys, 0, yc)); B[f].position.set(0, -.42, 0); B[f].quaternion.copy(WQ).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r, this.hip + sd * .1 * (1 - Q), 0, 'YXZ')));
    }
    this.root.updateMatrixWorld(true);
  }
}

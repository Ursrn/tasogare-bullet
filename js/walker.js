// 三人称視点で動く主人公。敵と同じ骨組みに、ホーム画面の主人公と同じ部品を着せる
class Walker extends Enemy {
  static geo(m) { const b = new Builder(), put = k => (bn, g, q, c, kd) => b.add(k, g, q, c, bn, kd); Hero.parts(put('m'), put('l'), true); return ['m', 'l'].map(k => b.geometry(k, 1.6, true)); }
  constructor(mat) {
    const geo = Walker.geo(); Enemy.geo[6] = geo[0]; super(6, Toon.mat({}, { rim: .6, cool: .8, kd: 'v', key: 'hero' })); this.mesh.material.userData.hero = 1; const gl = new THREE.SkinnedMesh(geo[1], Hero.neon()); gl.boundingSphere = this.mesh.boundingSphere; gl.frustumCulled = false; gl.bind(this.mesh.skeleton, this.mesh.bindMatrix); this.root.add(gl); const k = BONE, B = this.bones, hd = new THREE.Group(); for (const c of Hero.head.children) hd.add(c.clone()); hd.position.set(0, .135, .012); hd.scale.setScalar(1); B[k.head].scale.setScalar(1); B[k.head].add(hd);
    this.guns = {}; this.hold = new THREE.Group(); this.hold.rotation.y = Math.PI; B[k.gun].add(this.hold); this.phase = 0; this.aimT = 0; this.sp = 0; this.dir = 0; this.lag = 0; this.byaw = 0; this.alive = true;
    // マント：走ると後ろへ流れる
    const S = this; this.cloths = [Hero.cloth(40, 14, (u, v, t, o) => {
      const s = S.sp, m = Math.min(1.3, s), l = v * Hero.tails(u), a = lerp(1.05, 5.23, u), back = (1 - Math.cos(a)) / 2, w = smooth(.12, 1, l), r = lerp(.255, .34 + s * .03, w), fl = Math.sin(t * (2.4 + s * 9) - l * 5 + u * 9);
      o.set(Math.sin(a) * r * (1 + .06 * Math.sin(u * 25) * w), .422 - l * 1.17 - .045 * Math.abs(Math.sin(a)) * (1 - w), Math.cos(a) * r * lerp(.76, .82, w) - .02); o.z -= w * w * (.05 + .5 * m) * (.4 + .6 * back); o.y += w * w * (.01 + .3 * m - Math.max(0, S.leanX || 0) * .25 * back + S.up * .34 + S.low * .4) * (.4 + .6 * back) + w * fl * .022 * (.4 + m); o.x += w * (S.lag * .55 * w + fl * .02 * (.4 + m)); o.z += w * fl * .016;
    }, 0xffffff, 0xffffff, Hero.capeTex())]; B[k.chest].add(...this.cloths); this.up = this.low = 0; this.root.visible = false; this.root.scale.set(Hero.W, Hero.H, Hero.W); this.pose(); this.reset(0);
  }
  arm(w) { // 手に持つ銃を、いま使っている武器に合わせる
    if (this.w === w.m) return; this.w = w.m; let g = this.guns[w.m.key]; if (!g) { g = this.guns[w.m.key] = new THREE.Group(); g.parts = []; const hide = new Set([w.m.hand, w.m.rh, w.m.flash, w.m.shell]), mv = new Set([w.m.mag, w.m.bolt, w.m.pump]); for (const c of w.m.g.children) if (!hide.has(c)) { const q = c.clone(); q.traverse(o => { o.castShadow = true; }); g.add(q); if (mv.has(c)) g.parts.push([c, q]); } g.scale.setScalar(1.06); } this.hold.clear(); this.hold.add(g); this.gm = g;
  }
  reset(yaw) { this.byaw = yaw; this.ph = 0; this.spd = 0; this.hip = 0; this.dir = 0; this.vx = this.vz = 0; for (const s of [this.lx, this.lz, this.ld, this.fx, this.fz]) s.x = s.v = 0; this.air = this.sl = this.dead = this.w0 = this.tw = 0; }
  // 撃たれた向きへ、上体をはじく
  flinch(from, n) { const P = G.player.p, a = Math.atan2(from.x - P.x, from.z - P.z) - this.byaw, k = clamp(.5 + n * .08, .6, 2.4); this.fx.v -= Math.cos(a) * 6 * k; this.fz.v += Math.sin(a) * 6 * k; }
  tick(dt) {
    const P = G.player, g = G.gun, s = Math.hypot(P.v.x, P.v.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)); this.arm(g.cur); for (const [a, b] of this.gm.parts) { b.position.copy(a.position); b.rotation.copy(a.rotation); b.visible = a.visible; }
    this.aimT = G.input.fire || g.ads > .2 || g.since < .4 ? 1.1 : Math.max(0, this.aimT - dt); const run = P.sprint > .5, dead = G.state === 'dying', aim = this.aimT > 0 && !run && !dead, face = aim || g.reloading || g.throwT > 0;
    this.hol = damp(this.hol || 0, (G.safe || G.load) && !dead ? 1 : 0, 9, dt); this.hl = damp(this.hl || 0, G.load && !dead ? 1 : 0, 12, dt); this.cm = damp(this.cm || 0, P.climb ? 1 : 0, P.climb ? 26 : 10, dt); if (P.climb) this.ch = clamp((P.climb.q.y - P.p.y) / Hero.H, 0, 2.4); this.hold.visible = this.hol < .55 && this.cm < .4; this.aim = damp(this.aim || 0, aim ? 1 : 0, aim ? 34 : 8, dt); this.re = damp(this.re || 0, g.reloading && !run ? 1 : 0, 11, dt);
    // 体の向き。構えたら正面、そうでなければ進む向き
    const fwd = P.yaw + Math.PI; let want = this.byaw; if (!dead) { if (P.climb) want = P.climb.yaw; else if (P.slide) want = Math.atan2(P.sx, P.sz); else if (P.dodge && P.dback) want = fwd; else if (P.dodge && !aim) want = Math.atan2(P.dx, P.dz); else if (face && !run) want = fwd; else if (s > .5) want = Math.atan2(P.v.x, P.v.z); } const d = wrap(want - this.byaw), turn = d * (1 - Math.exp(-(aim || P.climb || P.dodge ? 20 : 9) * dt)); this.byaw += turn; this.yaw = this.byaw; const rate = turn / Math.max(dt, .004); this.lag = damp(this.lag, clamp(-rate * .05, -.5, .5), 6, dt);
    this.dg = damp(this.dg || 0, P.dodge > .07 ? 1 : 0, P.dodge ? 26 : 13, dt); this.spd = damp(this.spd || 0, P.slide ? 0 : Math.min(s, 6.5), 14, dt); this.sp = damp(this.sp, P.air ? .8 : s / 6, 5, dt); this.w0 = damp(this.w0 || 0, s > .35 && !P.slide ? 1 : 0, s > .35 ? 13 : 8, dt); this.tw = damp(this.tw || 0, s < .35 ? clamp(Math.abs(rate) * .3, 0, 1) : 0, 9, dt); // その場で向きを変えるときも足を踏みかえる
    // 横や後ろへ動くときは、腰を進む向きへひねって足を運ぶ
    const c = Math.cos(this.byaw), n = Math.sin(this.byaw); if (s > .35) this.dir = wrap(this.dir + wrap(Math.atan2(P.v.x, P.v.z) - this.byaw - this.dir) * (1 - Math.exp(-16 * dt))); const back = Math.abs(this.dir) > 1.9; this.hip = damp(this.hip || 0, s > .35 ? clamp((back ? wrap(this.dir + Math.PI) : this.dir) * .62, -.85, .85) : 0, 10, dt);
    // 加速、停止、旋回に合わせた体の傾き
    const ax = (P.v.x - this.vx) / Math.max(dt, .004), az = (P.v.z - this.vz) / Math.max(dt, .004); this.vx = P.v.x; this.vz = P.v.z; this.lx.v += clamp(ax * c - az * n + (run ? rate * 5 : rate * 1.5), -40, 40) * dt * .62; this.lz.v += clamp(ax * n + az * c, -40, 40) * dt * .62; for (const q of [this.lx, this.lz, this.ld, this.fx, this.fz]) q.step(dt);
    const was = this.ph; if (!P.air) this.ph += (s / Hero.W * dt * (P.slide || P.dodge ? 0 : 1)) / Gait.cycle(s / Hero.W) + this.tw * dt * 1.5; this.fwd = P.sprint; this.kick = clamp(g.sz.x, -.05, .12);
    if (!P.air && !P.slide && !P.dodge && s > .5 && Math.floor(was * 2) !== Math.floor(this.ph * 2)) { Sound.play('step', { vol: lerp(.32, .62, P.sprint) * (1 - P.crouch * .6), ...(this.far ? { pos: P.p, ref: 5 } : {}) }); FX.step(P.p, run); }
    if (P.air && !this.was) { this.lead = Math.sin(this.ph * 6.283) > 0 ? 1 : -1; this.jt = 0; } if (!P.air && this.was) this.ld.v = Math.max(-5, Math.min(-1.4, this.fall * .42)); this.was = P.air; this.fall = P.vy; this.jt = (this.jt || 0) + dt;
    // 立ち止まっていると、しばらくしてから体重を移し、あたりを見回す
    this.idT = s < .3 && !aim && !P.air && !dead && !g.reloading && Math.abs(rate) < .4 ? (this.idT || 0) + dt : 0; const q = smooth(2.2, 4, this.idT), t = G.time; this.ws = damp(this.ws || 0, Math.tanh(Math.sin(t * .31) * 3.5) * q, 2.4, dt); this.lkx = damp(this.lkx || 0, Math.tanh(Math.sin(t * .47 + 1) * Math.sin(t * .19) * 3) * .62 * q, 2.6, dt); this.lky = damp(this.lky || 0, Math.sin(t * .37) * .09 * q, 2, dt);
    this.crouch = P.crouch; this.air = damp(this.air || 0, P.air ? 1 : P.dodge > .07 ? .85 : 0, P.air || P.dodge ? 24 : 13, dt); this.vyq = damp(this.vyq || 0, P.dodge ? -.55 : clamp(P.vy / 5.7, -1.2, 1), 14, dt); this.sl = damp(this.sl || 0, P.slide ? 1 : 0, P.slide ? 14 : 8, dt); this.up = damp(this.up, P.air ? clamp(-P.vy * .22, -.3, 1) : 0, 7, dt); this.low = Math.max(this.crouch * .8, this.sl); this.dead = dead ? G.deadT || 0 : 0; this.pitch = damp(this.pitch || 0, (P.pitch + g.curP) * Math.max(this.aim, .35), 25, dt);
    this.pose(); for (const q of this.cloths) q.wave(G.time);
  }
  pose() {
    if (!this.lx) { const S = () => new Spring(120, 15); this.lx = S(); this.lz = S(); this.ld = new Spring(150, 17); this.fx = new Spring(190, 15); this.fz = new Spring(190, 15); return; } if (!this.gm) return;
    const P = G.player, W = G.gun, B = this.bones, k = BONE, s = this.spd, a = this.aim * (1 - this.re * .55), sl = this.sl, ar = this.air, c = this.crouch * (1 - sl) * (1 - ar), w = Math.max(this.w0, this.tw * .7) * (1 - sl), gs = Math.max(s / Hero.W, 1.3), p = this.ph, J = Gait.jog(s) * this.w0, Q = Gait.dash(s) * this.w0 * (1 - sl), co = Math.cos(p * 6.2832), T = G.time, pit = this.pitch, pis = W.cur.kind === 'pistol', land = Math.max(-.34, Math.min(0, this.ld.x * 1.6));
    const dt = this.dead, buck = kf(dt, [[0, 0], [.3, 1], [2, 1]]), D = kf(dt, [[.18, 0], [.72, 1], [.82, .95], [.92, 1]]);
    this.root.position.copy(P.p); this.root.position.y -= P.lift; this.root.rotation.set(0, this.byaw, 0); if (D) { this.root.rotateX(-1.5 * D); this.root.position.y += .13 * D; }
    // 腰
    const breath = Math.sin(T * 1.9), idle = 1 - w, sway = (Math.sin(T * .55) * .5 + (this.ws || 0) * 1.15) * idle * (1 - ar) * (1 - sl) * (1 - a * .7) * (1 - D), py = -lerp(.1, .2, Q) * co * w, roll = Math.sin(p * 6.2832) * lerp(.05, .075, J) * w + sway * .05;
    let hy = .945 - .035 * w - .045 * J - .015 * Q + Gait.bob(p, gs) * w * (1 - c * .5) + breath * .004 * idle - c * lerp(.4, .23, w) - sl * .55 + land * (1 - sl) - buck * .3 * (1 - D * .6) + ar * .02 - (this.dg || 0) * .26; const st = this.st || 0, ek = this.ek || 0; hy = lerp(hy, this.sitH || .55, st); const hz = -.02 * J - sl * .16 - c * .03 - buck * .08, hyaw = this.hip + py + sway * .1, sx = sway * .035;
    B[0].position.set(sx, hy, hz); B[0].rotation.set(.1 * J + .16 * Q - sl * .55 + c * .12, hyaw, roll);
    // 上体。腰と逆にひねり、走るほど前に倒す
    const thr = W.throwT > 0 ? 1 - W.throwT / .55 : 0, tw = thr ? kf(thr, [[0, 0], [.28, -.5], [.46, .35], [.7, .4], [1, 0]]) : 0, side = clamp(this.lx.x, -.3, .3), push = clamp(this.lz.x, -.3, .34);
    const lean = .03 + .05 * w + .15 * J * (1 - this.aim * .6) + .2 * Q + c * .2 + push * .9 - land * .9 - sl * .5 + breath * .012 * idle + ar * lerp(.05, .2, clamp(.5 - this.vyq * .5, 0, 1)) + this.fx.x + (this.dg || 0) * .42 * Math.cos(this.dir) + this.kick * -.5 + buck * -.25 + (thr ? kf(thr, [[0, 0], [.28, -.14], [.5, .22], [1, 0]]) : 0);
    const cy = lerp(-py * lerp(lerp(1.1, 2, J), 1.9, Q), -py * .3 + .42, a) + this.re * .2 + tw - sway * .12 + ar * .1 * (1 - a), cr = -roll * .8 - side * .9 + this.fz.x - (this.dg || 0) * .34 * Math.sin(this.dir);
    B[1].position.set(sx * 1.1 + side * -.02, hy + .088, hz + .015 * J); B[1].rotation.set(lean - pit * a * .45, cy, cr); this.leanX = lean;
    const lk = clamp(Math.atan2(Math.sin(P.yaw + Math.PI - this.byaw), Math.cos(P.yaw + Math.PI - this.byaw)), -1.1, 1.1) * (1 - D); B[k.head].position.set(0, .5, .012); B[k.head].rotation.set(-lean * .82 - pit * lerp(.8, .5, a) + this.re * .3 + breath * .008 - sl * .1 + buck * .35 + this.fx.x * .6 + (this.lky || 0), lerp(lk * .8, 0, a) + (this.lkx || 0) - cy * .85, -cr * .8);
    // 右手と銃。走るときは片手に提げて腕を振り、止まると両手で低く構える
    const hol = this.hol || 0, one = Math.max(Q, hol) * (1 - this.re) * (1 - this.aim), slack = pis ? Math.max(one, J * .8 * (1 - this.re) * (1 - this.aim)) : one, sw = W.swapTo || W.draw > .15 ? 1 : 0; this.sw = lerp(this.sw || 0, sw, .3); const R = this.re, hv = Math.sin(p * 12.566) * w;
    const swing = (sd, th) => { const f = th + lerp(1.35, 1.75, clamp(th * .7 + .5, 0, 1)), e = new V3(sd * .23, .385 - .28 * Math.cos(th), .27 * Math.sin(th)); return e.add(new V3(-sd * (.05 + .08 * Math.max(0, th)), -.27 * Math.cos(f), .27 * Math.sin(f))); }, amp = lerp(lerp(.55, .3 + .3 * J, hol), .95, Q) * lerp(1, w, hol), rest = lerp(.12, .04, hol);
    const g = B[k.gun], E = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), low = new V3(-.13 - co * .025 * J, .1 + hv * lerp(.01, .022, J), .17 + co * lerp(.02, .06, J) * w), hi = new V3(pis ? -.04 : -.125, (pis ? .37 : .305) + breath * .003, (pis ? .4 : .2) - this.kick * .8), rl = new V3(-.13, .17, .24);
    const at = low.lerp(hi, a).lerp(rl, R).lerp(swing(-1, co * amp - rest), slack); at.y -= this.sw * .16; at.x -= this.sw * .04; if (ar && !this.aim) at.lerp(new V3(-.36, .26 - this.vyq * .16, .2), ar * .7 * (1 - this.aim)); if (sl) at.lerp(hi, sl * .5);
    const q = E(.5 + hv * .05 * (.4 + J), .85 - co * lerp(.06, .2, J) * w, co * .08 * J).slerp(E(-lean - pit * .55 - this.kick * 1.3, -cy + this.fz.x * .3, 0), a).slerp(E(-.55, .55, .55), R).slerp(E(.55 - co * .45, .12, -.1), slack); if (ar && !this.aim) q.slerp(E(.1, .3, -.2), ar * .6); if (D) { q.slerp(E(.2, -1.3, 1.2), D); at.lerp(new V3(-.52, .3, .02), D); }
    // よじ登り：両手を縁にかけ、体を引き上げる
    const cm = this.cm || 0, top = clamp((this.ch || 0) - 1.02, -.42, .82); if (cm) { at.lerp(new V3(-.24, top + .03, .36), cm); q.slerp(E(-.2, 0, 0), cm); }
    // 座る、食べる：右手を卓と口のあいだで動かす
    if (ek) { const u = this.bite || 0; at.lerp(new V3(lerp(-.19, -.055, u), lerp(.03, .43, u) + Math.sin(u * Math.PI) * .03, lerp(.35, .25, u)), ek); q.slerp(E(-.3, 0, 0), ek); } else if (st) at.lerp(new V3(-.17, -.02, .3), st); const hl = this.hl || 0; if (hl) at.lerp(new V3(-.3, .06, .42), hl); // hl: 重い物を抱える
    g.quaternion.copy(q); g.position.set(0, .085, .055).applyQuaternion(q).add(at); g.updateMatrix(); const F = new V3(0, 0, 1), rh = at;
    const AL = .28 * Hero.AL;
    // 左手。銃を支える、弾倉を替える、腕を振る、手榴弾を投げる
    const h = this.w.hand.position, lh = new V3(-h.x * 1.06, h.y * 1.06 - .025, -h.z * 1.06).applyMatrix4(g.matrix); lh.lerp(swing(1, -co * amp - rest), slack); if (ar && !this.aim) lh.lerp(new V3(.44, .32 - this.vyq * .24, .08), ar * .75 * (1 - this.aim)); if (sl) lh.lerp(new V3(.44, -.06, -.3), sl * (1 - this.aim * .7)); if (thr) lh.lerp(new V3(kf(thr, [[0, .2], [.28, .36], [.46, .2], [.7, -.02], [1, .1]]), kf(thr, [[0, .2], [.28, .62], [.46, .74], [.7, .2], [1, .15]]), kf(thr, [[0, .1], [.28, -.26], [.46, .34], [.7, .42], [1, .2]])), kf(thr, [[0, 0], [.14, 1], [.75, 1], [1, 0]])); if (cm) lh.lerp(new V3(.24, top, .36), cm); if (D) lh.lerp(new V3(.5, .46, .04), D); if (st || ek) lh.lerp(new V3(.17, this.dish ? .1 : -.02, .32), Math.max(st, this.dish ? ek : 0)); if (hl) lh.lerp(new V3(.3, .06, .42), hl);
    ik(B[k.uar], B[k.far], new V3(-.228, .392, 0), rh, AL, AL, new V3(lerp(-.7, -.25, slack), -1, lerp(-.3, -1.2, slack)), F); ik(B[k.ual], B[k.fal], new V3(.228, .392, 0), lh, AL, AL, new V3(lerp(.7, .25, slack), -1, lerp(.1, -1.2, slack)), F);
    // 脚
    const X = Math.sin(this.dir), Z = Math.cos(this.dir), hs = Math.sin(hyaw), hc = Math.cos(hyaw), ys = Math.sin(this.hip), yc = Math.cos(this.hip), o = this.lo ||= {}, bk = Z < -.3;
    for (const [t, sh, f, sd, off] of [[k.thl, k.shl, k.ftl, 1, 0], [k.thr, k.shr, k.ftr, -1, .5]]) {
      Gait.leg(p + off, gs, o); if (this.tw > this.w0) o.x *= .1; const wd = lerp(.105, .06, Q) + c * .05, liftK = (bk ? .5 : 1) * (1 - c * .45); let y = .1 + (o.y - .1) * liftK, r = bk ? o.r * .3 : o.r;
      const A = new V3(sd * wd * yc + o.x * X, y, -sd * wd * ys + o.x * Z + hz * .4), I = new V3(sd * (.115 + c * .04), .1, sd * lerp(.07, .1, this.aim) + sd * c * .2 - buck * .05); if (c && sd < 0) { I.y += .07 * c; } let ir = c && sd < 0 ? .8 * c : 0; A.lerp(I, 1 - w); r = lerp(ir, r, w);
      if (ar) { const L = sd === this.lead, v = this.vyq, u = clamp(v, 0, 1), dn = clamp(-v, 0, 1), m = clamp(s / 5, 0, 1); const jp = new V3(sd * .1, 0, 0), jr = L ? .25 : .9; // 踏み切り → 頂点で膝を引きつける → 着地へ伸ばす
        const rise = L ? [.5, .34] : [.17, lerp(-.1, -.42, m)], apex = L ? [.52, .22] : [.5, lerp(-.1, -.24, m)], fall = L ? [.11, .24] : [.19, lerp(-.02, -.14, m)]; jp.y = apex[0] + (rise[0] - apex[0]) * u + (fall[0] - apex[0]) * dn; jp.z = apex[1] + (rise[1] - apex[1]) * u + (fall[1] - apex[1]) * dn; A.lerp(jp, ar); r = lerp(r, lerp(jr, L ? -.1 : .5, dn), ar); }
      if (sl) { A.lerp(sd > 0 ? new V3(.13, .11, .72) : new V3(-.17, .15, .3), sl); r = lerp(r, sd > 0 ? -.5 : .1, sl); } if (D) { A.lerp(new V3(sd * .17, .1, sd * .05), D); r = lerp(r, -.1, D); }
      if (cm) { const u = clamp(1.1 - (this.ch || 0) * .8, 0, 1); A.lerp(sd > 0 ? new V3(.14, lerp(.34, .3, u), lerp(.2, .34, u)) : new V3(-.12, lerp(.16, .06, u), lerp(.1, -.18, u)), cm); r = lerp(r, sd > 0 ? -.2 : .7, cm); }
      if (st) { A.lerp(new V3(sd * .13, .1 + (this.sitY || 0), .47), st); r = lerp(r, 0, st); }
      const hp = new V3(sx + sd * .092 * hc, hy - .025 + sd * Math.sin(roll) * .09, hz - sd * .092 * hs), pole = new V3(ys + sd * .14 * (1 - Q), 0, yc), WQ = ik(B[t], B[sh], hp, A, .44, .42, pole, new V3(ys, 0, yc)); B[f].position.set(0, -.42, 0); B[f].quaternion.copy(WQ).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r, this.hip + sd * .1 * (1 - Q), 0, 'YXZ')));
    }
    this.root.updateMatrixWorld(true);
  }
}

// 自分の車とバイク：呼ぶ、乗る、運転する、降りる。人の前では勝手に止まる。車は戦闘区域に入れない（指名手配で追われている間は入れる）。バイクの形と呼び方は bike.js
Object.assign(Sound, { cars() { this.gen('car', 1.5, sr => { let l = 0; return t => { const n = Math.random() * 2 - 1; l += .07 * (n - l); return (l * 3 + Math.sin(t * 6.283 * 62) * .16) * Math.sin(Math.min(1, t / 1.5) * Math.PI); }; }); this.gen('skid', .6, sr => { let l = 0, p = 0; return t => { const n = Math.random() * 2 - 1; l += .3 * (n - l); p += 6.283 * (760 + 90 * Math.sin(t * 31) + n * 60) / sr; return (Math.sin(p) * .22 + l * .5) * Math.sin(Math.min(1, t / .6) * Math.PI); }; }); this.gen('horn', .42, () => t => (Math.sin(t * 6.283 * 415) + Math.sin(t * 6.283 * 523) + Math.sin(t * 6.283 * 830) * .3) * .22 * Math.min(1, t * 60) * Math.min(1, (.42 - t) * 30) * (t > .14 && t < .2 ? 0 : 1)); } });
{ const make = Sound.make; Sound.make = function () { make.call(this); this.cars(); }; }
const Drive = {
  car: null, two: false, pd: {}, /* 押しているペダル */ // two: 出しているのがバイクか
  get act() { return this.car?.two ? { id: 'leaveB', act: 'leave', label: 'バイクを降りる' } : { id: 'leave', act: 'leave', label: '車を降りる' }; },
  get id() { if (Race.on) return Race.kind; if (this.two) return Bike.id; const c = Life.s.car; return CARS[c] && !CARS[c].two && (!CARS[c].price || Life.s.cars[c]) ? c : 'std'; },
  mesh() { const id = this.id, code = CARS[id].two ? Tune.of(id) : ''; if (this.car?.kind === id && this.car.code === code) return this.car; const c = this.car || { x: 0, z: 0, yaw: 0, v: 0, y: 0 }; if (c.g) { G.scene.remove(c.g); Rig.drop(c.g.rig); c.g.rig?.free(); } c.g = Car.make(id, CARS[id].col, code); c.kind = id; c.code = code; c.two = !!CARS[id].two; c.g.rotation.order = 'YXZ'; G.scene.add(c.g); return this.car = c; },
  // 近くの道ばたに車を回す。quiet: 街に着いたときの自動の配車
  call(quiet) {
    if (G.rider === this) return; if (Fz.hold && quiet) return; if (inFugyo(G.player.p.x)) { if (!quiet) { G.feed('ここまで車は回せない。バイクなら呼べる'); Sound.play('dry', { vol: .5 }); } return; } if (!Traffic.segs) Traffic.build(); const P = G.player.p; let b = null, bs = 1e9; for (const s of Traffic.segs) { const o = s.r.w / 2 - 1.2 - s.r.w * .21, w = (s.ver ? s.d : -s.d) * o; for (let i = 4; i < s.p.length - 4; i += 3) { const [x0, z0] = s.p[i], x = s.ver ? x0 + w : x0, z = s.ver ? z0 : z0 + w, d = Math.hypot(x - P.x, z - P.z), yaw = Math.atan2(s.p[i][0] - s.p[i + 1][0], s.p[i][1] - s.p[i + 1][1]); if (d < 5 || d > bs) continue; const fx = -Math.sin(yaw), fz = -Math.cos(yaw), [X, Z] = [0, 4.5, 9].every(k => Traffic.free(x + fx * k, z + fz * k, yaw, .98, 2.35)) ? [x, z] : [x0, z0]; if (Traffic.cars.some(c => c.on && Math.hypot(c.x - X, c.z - Z) < 7)) continue; bs = d; b = { x: X, z: Z, yaw }; } }
    if (!b) return; this.two = false; const c = this.mesh(); Object.assign(c, b, { v: 0, y: 0 }); this.set(); if (quiet) return; Roam.pin = { x: c.x, z: c.z, name: '自分の車' }; G.feed(`${CARS[c.kind].name}を${Math.round(bs)}m先に回した`); Sound.play('horn', { vol: .25 });
  },
  set() { const c = this.car; c.g.position.set(c.x, c.y + this.lift(c), c.z); c.g.rotation.set(0, c.yaw, 0); },
  near(P) { const c = this.car; return c && c.g.visible && (G.safe || Heat.on || c.two) && P.y < 1 && Math.hypot(P.x - c.x, P.z - c.z) < (c.two ? 2.4 : 3.4) ? { id: 'car' + c.kind, act: 'car', label: `${CARS[c.kind].name}に乗る` } : null; },
  // その場所が戦闘区域に近いか
  hot(x, z) { if (Heat.car || this.car?.two) return false; const j = Roam.job; return TURF.some(t => Math.hypot(t.x - x, t.z - z) < t.r + 14) || (j && j.stage === 'on' && Math.hypot(j.x - x, j.z - z) < 84); },
  enter() { const c = this.car, P = G.player; if (!c || G.rider || !(G.safe || Heat.on || c.two)) return; if (this.hot(c.x, c.z)) return G.feed('ここは戦闘区域に近すぎる'); G.rider = this; P.v.set(0, 0, 0); P.crT = 0; P.crouch = 0; P.yaw = c.yaw; this.oy = 0; this.op = .2; this.oT = 0; this.cy = c.yaw; this.cd = 3; this.eng = 0; this.st = this.tc = this.sq = 0; c.v = 0; this.sl = 0; if (c.two) Motor.start(c.kind); FM.start(); document.body.classList.add('riding'); $('spd').hidden = false; Sound.play('door', { vol: .6 }); Life.stat('ride'); if (Heat.on || !c.two) Radio.say(Heat.on ? 'heatcar' : 'drive'); this.said = 0; },
  leave(force) {
    const c = this.car, P = G.player; G.rider = null; document.body.classList.remove('riding'); $('spd').hidden = true; c.v = 0; this.th = 0; Motor.stop(); FM.stop(); if (force) return; const rx = Math.cos(c.yaw), rz = -Math.sin(c.yaw), bx = Math.sin(c.yaw), bz = Math.cos(c.yaw), L = [[1.6, 0], [-1.6, 0], [1.6, 1.6], [-1.6, 1.6], [1.6, -1.6], [-1.6, -1.6], [0, 3], [0, -3]].map(([a, b]) => ({ x: c.x + rx * a + bx * b, z: c.z + rz * a + bz * b })), q = L.find(q => !World.grid[World.cell(q.x, q.z)] && World.los(new V3(c.x, 1, c.z), new V3(q.x, 1, q.z))) || World.pos(World.near(World.cell(L[0].x, L[0].z))); P.p.set(q.x, World.floor(q.x, q.z, .4), q.z); P.v.set(0, 0, 0); P.vy = 0; P.air = false; P.yaw = c.yaw; P.pitch = 0; G.cd = undefined; G.body.reset(c.yaw + Math.PI); Sound.play('door', { vol: .5 }); Roam.keepT = 0;
  },
  // ---- 当たり。車体を前、中、後ろの3つの円で表し、重なった分だけ外へ押し出す。角や柱に当たっても、向きが変わって横へ抜ける ----
  size(id) { return CARS[id].two ? { r: .36, l: .72, far: 5.4 } : { r: .88, l: 1.35, far: 6.4 }; },
  // 円 (x, z, r) に重なる物を f(押し出す向きx, z, 深さ, 小さい物か) で知らせる
  touch(x, z, r, y, f) {
    World.near4(x - r, z - r, x + r, z + r, b => { if (b.y1 <= y + .3 || b.y0 >= y + 1.4) return; const dx = x - clamp(x, b.x0, b.x1), dz = z - clamp(z, b.z0, b.z1), d = Math.hypot(dx, dz), w = Math.max(b.x1 - b.x0, b.z1 - b.z0), sm = w < .5 ? 2 : w < 1.7 ? 1 : 0; if (d >= r) return; if (d > 1e-4) return f(dx / d, dz / d, r - d, sm); const L = [[-1, 0, x - b.x0], [1, 0, b.x1 - x], [0, -1, z - b.z0], [0, 1, b.z1 - z]].sort((a, b) => a[2] - b[2])[0]; f(L[0], L[1], L[2] + r, sm); });
    for (const c of this.near8 || []) { const s = this.size(c.kind || 'std'), k = c.kind && CARS[c.kind].two ? .4 : .92; for (const o of [-s.l, 0, s.l]) { const dx = x - c.x + Math.sin(c.yaw) * o, dz = z - c.z + Math.cos(c.yaw) * o, d = Math.hypot(dx, dz); if (d < r + k && d > 1e-4) f(dx / d, dz / d, r + k - d, 0); } }
  },
  // その向きで、車体が何にも重ならずに置けるか
  fits(x, z, yaw, y, id) { const s = this.size(id); this.near8 = this.others(x, z); return [-s.l, 0, s.l].every(o => { const X = x - Math.sin(yaw) * o, Z = z - Math.cos(yaw) * o; let ok = !World.low(X, Z) && X > CITY.x0 + 2 && X < CITY.x1 - 2 && Z > CITY.z0 + 2 && Z < CITY.z1 - 2; this.touch(X, Z, s.r + .04, y, () => { ok = false; }); return ok; }); },
  others(x, z) { return Race.on ? [] : [...Traffic.cars.filter(q => q.on), ...Coop.here.map(m => m.car).filter(o => o?.g?.visible)].filter(o => Math.hypot(o.x - x, o.z - z) < 7); },
  // 重なりを直す。side: 小さい物に正面から当たったとき、よける側。返り値は、進む向きをどれだけふさがれたか（0〜1）
  solve(c, side, step) {
    const S = this.size(c.kind), dir = Math.sign(c.v) || 1, R = S.r * (1 - .4 * (this.sq || 0)); let wall = 0;
    for (let i = 0; i < 4; i++) {
      let hit = false; for (const o of [S.l * dir, 0, -S.l * dir]) {
        const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), rx = -fz, rz = fx; this.touch(c.x + fx * o, c.z + fz * o, R, c.y, (nx, nz, d, sm) => {
          if (sm === 2) d -= R * .3; if (d < 1e-3) return; // 細い柱は、角をかすめるくらいなら通す
          hit = true; c.x += nx * d; c.z += nz * d; const lat = nx * rx + nz * rz, into = Math.max(0, -(nx * fx + nz * fz) * dir); wall = Math.max(wall, into); if (o) c.yaw -= clamp(lat * d / o * .7, -.05, .05);
          if (sm && into > .5 && !i) { const s = Math.abs(lat) > .06 ? Math.sign(lat) : side || 1; c.x += rx * s * step * .9; c.z += rz * s * step * .9; c.yaw -= s * dir * step * .1; }
        });
      } if (!hit) return wall;
    } return wall;
  },
  // 浮いているバイクの上下
  lift(c) { const h = RIDE[c.kind]?.hover; return h ? h + Math.sin(G.time * 1.5) * .035 : 0; },
  // 前に人がいれば止まる（1）。前の車には、ゆっくり近づくだけにする（2）
  block() {
    if (Race.on) return 0; // 競走中は、人も車もいない
    const c = this.car, S = this.size(c.kind), far = 3.2 + c.v * .42, side = S.r + .42, fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw), man = (x, z) => (x - c.x) * fx + (z - c.z) * fz > S.l * .6 && Traffic.ahead(c, x, z, far, side); for (const p of [...Object.values(Folk.cast), ...Folk.crowd, ...(Guard.list || []), ...(Deni.list || [])]) if (!p.off && !p.inn && p.root.visible && p.y0 < 1 && man(p.p.x, p.p.z)) return 1;
    for (const { info: o } of Coop.here) if (!o.ride && o.y < 1 && man(o.x, o.z)) return 1; for (const o of [...Coop.here.map(m => m.car).filter(o => o?.g?.visible), ...Traffic.cars.filter(q => q.on)]) if (Traffic.ahead(c, o.x, o.z, 4.7 + c.v * .4, S.r + .8)) return 2; return 0;
  },
  move(dt, lx, ly, x, y) {
    const c = this.car, K = CARS[c.kind], S = this.size(c.kind), P = G.player, C = G.camera; if (!G.safe && !Heat.car && !c.two) { this.leave(); return G.banner('ここからは歩こう', '戦闘区域に、車は入れない'); }
    const pd = Race.hold ? {} : this.pd, key = Race.hold ? {} : G.input.keys; if (Race.hold) x = y = 0; const bk = pd.brake || key.Space; this.bh = bk && c.v < .4 ? (this.bh || 0) + dt : 0; /* ブレーキは、止まってから押し続けると後ろへ下がる */ const rev = this.bh > .45 && pd.brake, th = bk ? (rev ? -.8 : 0) : pd.gas ? 1 : clamp(-y * 1.15, -1, 1), st = clamp(x * 1.1, -1, 1); if (th > .08) c.v += (c.v < 0 ? 18 : K.acc * (1 + (K.boost || 0) * smooth(.34, .56, c.v / K.top)) * th * (1 - Math.max(0, c.v) / (K.top * Math.max(.35, th)))) * dt; else if (th < -.08) c.v += (c.v > .3 ? -20 : c.v > -6 ? -5 : 0) * -th * dt; else c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), (c.two ? 7 : 5) * dt); if (bk && !rev) c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), (c.two ? 27 : 24) * dt);
    // ドリフト。曲げながら押すと後ろを滑らせ、少し速さを落として深く回る
    const dr = (pd.drift || key.ShiftLeft) && c.v > 7 && Math.abs(this.st || 0) > .2; this.dr = damp(this.dr || 0, dr ? 1 : 0, dr ? 7 : 4, dt); if (dr) c.v -= Math.max(0, c.v - 9) * .42 * dt;
    const b = c.v > 0 && this.block(), low = b === 1 ? 0 : 3; if (b && c.v > low) { c.v = Math.max(low, c.v - (c.two ? 46 : 34) * dt); if (b === 1 && !(this.said > G.time) && c.v < 1) { this.said = G.time + 8; G.feed('歩行者を優先して止まった'); } }
    // 物や人の前で止まっているときも、進もうとしていれば向きを変えられる
    this.tc = Math.max(0, (this.tc || 0) - dt); const ev = Math.abs(c.v) < 3 && Math.abs(th) > .2 && (this.tc > 0 || b) ? 3 * Math.sign(th) : c.v; this.st = damp(this.st || 0, st, c.two ? 9 : 7, dt); const rate = this.st * K.grip * clamp(ev * .34, -1.5, 1.9) / (1 + Math.max(0, c.v - 7) * .055) * (1 + this.dr * .55), n = Math.max(1, Math.ceil(Math.abs(c.v) * dt / .25)), ox = c.x, oz = c.z, m = c.v * dt / n; let wall = 0, go = 0; this.near8 = this.others(c.x, c.z);
    for (let i = 0; i < n; i++) {
      const px = c.x, pz = c.z, pw = c.yaw; c.yaw -= rate * dt / n; const fx = -Math.sin(c.yaw), fz = -Math.cos(c.yaw); c.x = clamp(c.x + fx * m, CITY.x0 + 2, CITY.x1 - 2); c.z = clamp(c.z + fz * m, CITY.z0 + 2, CITY.z1 - 2); wall = Math.max(wall, this.solve(c, Math.sign(this.st) * (Math.abs(this.st) > .15), Math.abs(m)));
      // 掘り下げた所、物の中、戦闘区域（車だけ）、閉じた赤い壁の外には出ない
      const E = [-S.l, 0, S.l].map(o => [c.x - Math.sin(c.yaw) * o, c.z - Math.cos(c.yaw) * o]), hot = this.hot(c.x, c.z) && !this.hot(px, pz), out = Arena.shut && Arena.d(c) > Arena.c.r - 1.2 && Arena.d(c) > Arena.d({ x: px, z: pz }); let bad = hot || out || E.some(q => World.low(q[0], q[1])); if (!bad && wall) for (const q of E) this.touch(q[0], q[1], .12, c.y, () => { bad = true; });
      if (bad) { if (hot && !(this.said > G.time)) { this.said = G.time + 6; G.feed('この先は戦闘区域。車は入れない'); } c.x = px; c.z = pz; c.yaw = pw; c.v = 0; this.tc = .5; break; } go += (c.x - px) * fx + (c.z - pz) * fz;
    }
    // すき間にはさまって進めないときは、当たりを少しずつ細くして抜けさせる
    const was = c.v; if (wall) this.tc = .5; this.sq = clamp((this.sq || 0) + (this.tc > 0 && Math.abs(th) > .2 && Math.abs(c.v) < 1.6 ? 1.4 : -.7) * dt, 0, 1); if (Math.abs(go) < Math.abs(c.v * dt) * .9) { c.v = damp(c.v, go / Math.max(dt, .001), wall > .8 ? 14 : 6, dt); if (Math.abs(was) > 7 && wall > .7 && !(this.bump > G.time)) { this.bump = G.time + 1; Sound.play('wall', { vol: .5 }); G.trauma = Math.min(.5, G.trauma + .3); } }
    Heat.ram(c); c.y = damp(c.y, clamp(World.floor(c.x, c.z, c.y + .3), 0, .35), 10, dt); c.g.position.set(c.x, c.y + this.lift(c), c.z); const F = c.two && RIDE[c.kind], lean = this.st * clamp(c.v / (F ? 14 : 20), 0, 1) * (F ? -F.lean : .045);
    // 三輪は、深く曲がると後ろが外へ滑る。見た目の向きだけが変わる
    this.sl = damp(this.sl || 0, F?.three && c.v > 9 && Math.abs(this.st) > .55 ? -this.st * .4 * clamp((c.v - 9) / 10, 0, 1) : 0, 4, dt); this.ds = damp(this.ds || 0, -this.st * this.dr * .5, 7, dt); this.smoke(dt); FM.tick(dt); this.th = bk && c.v > .3 ? -1 : b ? 0 : th; c.g.rotation.set(damp(c.g.rotation.x, clamp((F ? th * .06 * (1 - clamp(c.v / 20, 0, 1)) : th * .03) - (b ? .04 : 0), -.05, .06), 6, dt), c.yaw + this.sl + this.ds, damp(c.g.rotation.z, lean, F ? F.quick : 6, dt)); Life.s.stat.km = Life.n('km') + Math.abs(go) / 1000; if (Life.n('km') >= 5 && !Life.flag('f_drv')) Life.check();
    P.p.set(c.x, c.y, c.z); P.v.set(0, 0, 0); P.yaw = c.yaw; P.pitch = 0; P.eye.set(c.x, c.y + 1.3, c.z); P.sprint = 0; G.moveAmt = 0; G.body.root.visible = false; if (F) this.live(dt); if (c.two) Bike.seat(G.body, c, dt, this.st * .6);
    if (!c.two && (this.eng -= dt) < 0 && Math.abs(c.v) > 1) { this.eng = .72; Sound.play('car', { vol: .16 + Math.abs(c.v) * .006, rate: .75 + Math.abs(c.v) * .035 }); } G.set('spd', `${Math.round(Math.abs(c.v) * 3.6)}`);
    // 後ろから追うカメラ。視点を動かすと見まわせて、少しすると戻る
    this.oy -= lx; this.op = clamp(this.op + ly, -.05, .9); if (Math.abs(lx) + Math.abs(ly) > .0005) this.oT = 1.4; else if ((this.oT -= dt) < 0 && Math.abs(c.v) > 1) { this.oy = damp(this.oy, 0, 2.6, dt); this.op = damp(this.op, .2, 2, dt); } const w = c.yaw + (c.v < -1 ? 0 : 0) - this.cy; this.cy += Math.atan2(Math.sin(w), Math.cos(w)) * (1 - Math.exp(-dt * 4.6)); const a = this.cy + this.oy, h = Math.cos(this.op), D = new V3(Math.sin(a) * h, Math.sin(this.op) + .06, Math.cos(a) * h).normalize(), at = new V3(c.x, c.y + 1.55, c.z), far = S.far + clamp(c.v, 0, 30) * .05, hit = World.ray(at, D, far + .3), d = hit ? Math.max(1.4, hit.t - .3) : far; this.cd = d < this.cd ? d : damp(this.cd, d, 4, dt); C.position.copy(at).addScaledVector(D, this.cd); C.position.y = Math.max(C.position.y, .4); at.y += .25; C.lookAt(at); C.fov = damp(C.fov, 62 + clamp(c.v, 0, 30) * .5, 5, dt); P.yaw = Math.atan2(C.position.x - at.x, C.position.z - at.z);
  },
  // ドリフトの煙と火花。浮いている車両は光の粒になる
  smoke(dt) {
    const c = this.car; if (Math.abs(this.ds) < .1 || c.v < 6 || (this.smT = (this.smT || 0) - dt) > 0) return; this.smT = Gfx.lite ? .09 : .035; const a = c.yaw + this.ds, L = this.size(c.kind).l + .1, w = c.two ? 0 : .7, h = RIDE[c.kind]?.hover;
    for (const s of w ? [-w, w] : [0]) { const x = c.x + Math.sin(a) * L + Math.cos(a) * s, z = c.z + Math.cos(a) * L - Math.sin(a) * s; if (!h) FX.dust.emit({ x, y: c.y + .12, z, vx: rand(-.6, .6), vy: rand(.4, 1), vz: rand(-.6, .6), r: .62, gC: .6, b: .66, a: .38, s0: .25, s1: 1.3, life: .7, wind: .5 }); if (Math.random() < .6) FX.streak.spark(new V3(x, c.y + .08, z), new V3(Math.sin(a) * rand(2, 5) + rand(-1.5, 1.5), rand(.8, 2.6), Math.cos(a) * rand(2, 5) + rand(-1.5, 1.5)), rand(.2, .4), h ? [.4, 2.6, 3] : [3.2, 1.6, .4]); }
    if (!h && !(this.sqT > G.time)) { this.sqT = G.time + .5; Sound.play('skid', { vol: .28, rate: rand(.9, 1.1) }); }
  },
  // バイクの車輪、ばね、灯り、エフェクト、音を1コマ進める
  live(dt) { const c = this.car, R = c.g.rig, on = G.rider === this; R.tick(dt, { v: on ? c.v : 0, on, th: on ? this.th : 0, st: on ? this.st : 0, lean: c.g.rotation.z, slip: on ? this.sl + (this.ds || 0) : 0 }); Rig.fx(R, dt, this.E ||= { get glow() { return FX.glow; }, get dust() { return FX.dust; }, get streak() { return FX.streak; }, shock: 1, ghosts: 1 }); if (on) { if (!Motor.now) Motor.start(c.kind, 1); Motor.set(R.amp, Math.max(0, this.th || 0)); } },
  tick(dt) { Bike.show(dt); const c = this.car; if (!c) return; const d = Math.hypot(c.x - G.player.p.x, c.z - G.player.p.z); c.g.visible = d < 140; if (G.rider === this) return; c.g.position.y = c.y + this.lift(c); if (c.two && d < 60) this.live(dt); },
  wares() { return Object.entries(CARS).filter(([, c]) => !c.two).map(([k, c]) => { const own = !c.price || Life.s.cars[k], now = (CARS[Life.s.car] ? Life.s.car : 'std') === k; return { mail: 1, name: c.name, text: c.text, tag: now ? '乗っている車' : own ? '持っている' : `最高 ${Math.round(c.top * 3.6)}km/h`, price: own ? 0 : c.price, art: () => `<img src="${Car.icon(k)}" alt="" class="f">`, can: () => now && 'いまの車', buy: () => { if (!own) Life.stat('cars'); Life.s.cars[k] = 1; Life.s.car = k; if (this.two && this.car) ; else if (this.car) { this.mesh(); this.set(); } else if (Roam.on) this.call(true); return own ? `今日からまた${c.name}だな。いい選択だ。` : `${c.name}の鍵だ。大事にしてやってくれ。`; } }; }); },
};

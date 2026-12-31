// 友達との部屋：6けたの番号の部屋に3人まで入り、街、射撃場、集会所での動き、射撃、車を端末どうしで伝えあう。相手の頭の上に名札を出す。敵、依頼、時間は duo.js
// 全員が全員と直接つながる。つながらない組み合わせがあれば、両方とつながっている人が回して届ける
// 銃の威力や記録は各自のもの。相手から届いた値は、範囲と種類を確かめてから使う
const coNum = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : 0, coRnd = (v, k = 100) => Math.round(v * k) / k;
// 主人公の動きの仕組み（Walker）に、相手の動きと銃を渡して動かす
class Guest extends Walker {
  constructor() {
    super(); this.far = true; this.q = { player: { p: new V3(), v: new V3(), eye: new V3(), yaw: 0, pitch: 0, hp: 100, crouch: 0, sprint: 0, vy: 0, air: false, slide: 0, dodge: 0, sx: 0, sz: 0, dx: 0, dz: 0, lift: 0, climb: null }, gun: { cur: null, ads: 0, since: 9, reloading: 0, throwT: 0, knifeT: 0, curP: 0, sz: new Spring(260, 21), swapTo: null, draw: 0 }, input: { fire: false }, safe: false, load: false, state: 'play', deadT: 0 };
  }
  // いまの姿のまま、相手のスキンで体を作る
  static make(id) { const now = Skin.now, head = Hero.head; try { Skin.now = ITEM[id]; Hero.head = Hero.makeHead(); const g = new Guest(); g.skin = id; return g; } finally { Skin.now = now; Hero.head = head; } }
  // 自分の銃の動き（弾倉や左手）が相手の銃に移らないように、止まった形を写しとる
  arm(w) {
    if (this.w === w.m) return; this.w = w.m; let g = this.guns[w.item]; if (!g) { g = this.guns[w.item] = new THREE.Group(); g.parts = []; const M = w.src; M.grip?.(); const hide = new Set([M.hand, M.rh, M.rh2, M.two, M.spare, M.flash, M.shell]); for (const c of M.g.children) if (!hide.has(c)) { const q = c.clone(); q.visible = true; if (c === M.mag) { q.position.set(0, 0, 0); q.rotation.set(0, 0, 0); } q.traverse(o => { o.castShadow = true; }); g.add(q); } g.scale.setScalar(w.blade ? 1.6 : 1.06); } Dual.wear(this, w.m, g); this.hold.clear(); this.hold.add(g); this.gm = g;
  }
  tick(dt) { const Q = this.q, K = Object.keys(Q), was = K.map(k => G[k]); Q.gun.since += dt; Q.gun.throwT = Math.max(0, Q.gun.throwT - dt); Q.gun.knifeT = Math.max(0, Q.gun.knifeT - dt); Q.gun.sz.step(dt); Object.assign(G, Q); try { super.tick(dt); } finally { K.forEach((k, i) => { G[k] = was[i]; }); } }
}
// 部屋にいる相手1人分。届いた動き、体、名札、車を持つ
class Pal {
  constructor(id, via) { Object.assign(this, { id, via: via || null, no: -1, key: 0, hk: 0, made: false, card: null, g: null, car: null, info: {}, buf: [], todo: [], off: null, heard: performance.now(), ping: 0, pingT: 0 }); const e = this.plate = document.createElement('div'); e.className = 'plate'; e.hidden = true; $('hud').prepend(e); }
  get P() { return this.g.q.player; }
  // 自分と同じ場所（街どうし、射撃場どうし、集会所どうし）にいて、通信も届いているか
  get near() { return Coop.on && !!this.info.t && this.info.place === Coop.place && (Coop.place !== 3 || this.bh === Base.hid) && performance.now() - this.heard < 2500; }
  dress(card) { this.card = card; const o = this.g; if (o?.skin !== card.k) { this.g = Coop.body(card.k); if (o) Coop.scrap(o); } if (this.g !== o || !this.buf.length) { this.g.root.visible = false; this.seen = false; } this.plate.innerHTML = `${Card.view(card)}<s><i></i></s><em></em>`; this.ps = this.hs = null; }
  fresh() { this.info = {}; this.buf = []; this.todo = []; this.off = null; this.gp = null; this.heard = performance.now(); }
  gone() { this.plate.remove(); this.g.root.visible = false; if (this.car?.g) { G.scene.remove(this.car.g); Rig.drop(this.car.g.rig); this.car.g.rig?.free(); } if (PalRide.m === this) PalRide.leave(); }

  // ---- 受けとる ----
  // 相手の時計とのずれを、いちばん早く届いた便を手がかりに決める
  clock(t) { const o = performance.now() - t; this.off = this.off === null || Math.abs(o - this.off) > 3000 ? o : Math.min(this.off + .4, o); }
  at(t, f) { if (this.todo.length < 60) this.todo.push({ t: coNum(t, 0, 1e12), f }); }
  spot(x, y, z) { return new V3(coNum(x, CITY.x0, CITY.x1), coNum(y, -40, 260), coNum(z, CITY.zn, CITY.z1)); }
  moved(d) {
    if (!Number.isFinite(d[0]) || !isGun(ITEM[d[17]] || {})) return; const n = (i, a, b) => coNum(d[i], a, b), f = d[9] & 127, g = d[19] | 0, p = this.spot(d[1], d[2], d[3]), k = own(CARS, d[20]) ? { kind: d[20], x: n(21, CITY.x0, CITY.x1), z: n(22, CITY.z0, CITY.z1), yaw: n(23, -1e5, 1e5), v: n(24, -10, 40), y: n(25, 0, 1), code: CARS[d[20]].two ? Tune.ok(d[26]) : '' } : null; this.heard = performance.now(); this.clock(d[0]);
    const o = this.info = { t: 1, x: p.x, y: p.y, z: p.z, hp: n(18, 0, 1), busy: !!(f & 16), place: g & 1 ? 1 : g & 64 ? 2 : g & 128 ? 3 : 0, safe: !!(g & 2), down: !!(g & 4), drive: !!(g & 8) && !!k, ride: !!(g & 24), in: !!(g & 32), car: k }; if (Math.abs(o.y) < 1 && !o.in && !o.place) this.gp = { x: p.x, z: p.z };
    this.buf.push({ t: d[0], p, yaw: n(4, -1e5, 1e5), pit: n(5, -1.5, 1.5), v: new V3(n(6, -25, 25), 0, n(8, -25, 25)), vy: n(7, -30, 30), f, cr: n(10, 0, 1), sp: n(11, 0, 1), ads: n(12, 0, 1), sl: n(13, 0, 1), dg: n(14, 0, 1), sx: n(15, -1, 1), sz: n(16, -1, 1), w: d[17], k }); if (this.buf.length > 40) this.buf.shift();
  }
  shotIn(d) { const it = ITEM[d[0]]; if (!it || !isGun(it)) return; const E = []; for (let i = 2; i + 3 < d.length && E.length < 8; i += 4) E.push([this.spot(d[i], d[i + 1], d[i + 2]), d[i + 3]]); this.at(d[1], () => this.fire(it, E)); }
  tossIn(d) { const it = d[8] && ITEM[d[8]], w = it && isGun(it) ? { ...Coop.arm(it) } : null, p = this.spot(d[1], d[2], d[3]), v = new V3(coNum(d[4], -50, 50), coNum(d[5], -50, 50), coNum(d[6], -50, 50)), t = coNum(d[7], 0, 4); this.at(d[0], () => { if (!this.near || G.nades.length > 14) return; if (w?.blade) { this.g.q.gun.since = 0; Knife.sound(p); return Throw.echo(p, v); } const m = new THREE.Mesh(G.nadeG, G.nadeM); m.castShadow = true; if (w) { m.scale.setScalar(.8); this.fire(it, []); } else this.g.q.gun.throwT = .3; G.scene.add(m); G.nades.push({ m, p, v, t, hot: w || undefined, pal: 1 }); }); }
  markIn(d) { const m = Range.pool?.[d[1]], n = coNum(d[2], 0, 2000); if (!m) return; this.at(d[0], () => { if (!Range.on || Range.course || !m.live) return; m.hp -= n; if (d[3] || m.hp <= 0) { m.live = false; m.rest = 1.6; } Sound.play('stone', { vol: .4, pos: m.p, ref: 10, rate: 1.5 }); }); }
  // 横に動く的の位置を、部屋を作った人の端末に合わせる
  phase(d) { if (this !== Coop.hm || !Range.on || Range.course) return; [4, 5].forEach((k, i) => { const m = Range.pool?.[k], v = coNum(d[i], 0, 1e7); if (m) m.mt = Math.abs((m.mt || 0) - v) > .5 ? v : lerp(m.mt || 0, v, .35); }); }
  // 相手の発射。光、音、軌跡、着弾を、相手の銃口から出す
  fire(it, E) {
    const g = this.g; let w = Coop.arm(it); const A = Arms.of(w); if (!this.seen) return; if (w.charge && E[0]?.[1] & 4) w = { ...w, beam: 0, as: 'pistol', snd: 'zap', flash: .2, back: 1 }; if (w.charge) Charge.sounds(); const h = g.root.visible && g.w === w.m && g.hold.visible && Dual.muzzle(g, w.m), a = new V3(); if (w.m.two) w.m.side ^= 1; if (h) { h.updateWorldMatrix(true, false); a.copy(w.m.muzzle).applyMatrix4(h.matrixWorld); } else a.copy(g.q.player.p).setY(g.q.player.p.y + 1.35); g.q.gun.since = 0; g.q.gun.sz.v += w.back * 1.05; const c = A.c2;
    FX.flashLight(a, 14, .07, c); FX.glow.emit({ x: a.x, y: a.y, z: a.z, vx: 0, vy: 0, vz: 0, r: c[0], gC: c[1], b: c[2], a: 1, s0: w.flash * 2.4, s1: w.flash, life: .055, fin: 999 }); FX.pops.add(a, POP.flare, .9, .07, [2.2, 1.9, 1.5], { rot: 0 }); Sound.play(w.snd, { vol: .8, rev: .4, pos: a, ref: 9 });
    E.forEach(([e, k], i) => { k &= 3; const d = e.clone().sub(a), L = d.length(); if (L < .1) return; d.divideScalar(L); if (i < 1 || i % 3 === 0) Arms.tracer(w, a.clone(), e, i); if (k === 2) return FX.impact(e, d.negate(), 'wood', .5, true); if (k !== 1) return; const q = World.ray(a, d, L + .6); if (q && !q.b?.ref) { FX.impact(e, q.n, q.s, w.pellets ? .6 : 1, true); Arms.impact(w, e, q.n, i); FX.decal(e, q.n, w.pellets ? .09 : .13); } });
  }

  // ---- 1フレーム ----
  tick(dt, now) {
    const g = this.g, B = this.buf, I = this.info; if (!B.length || this.off === null) return; const T = now - this.off - Coop.D; while (B.length > 2 && B[1].t <= T) B.shift(); for (const q of this.todo.slice()) if (q.t <= T || q.t > T + 3000) { this.todo.splice(this.todo.indexOf(q), 1); q.f(); }
    const a = B[0], b = B[1] || a, far = a.p.distanceTo(b.p) > 12, k = b === a ? 0 : far ? 1 : clamp((T - a.t) / (b.t - a.t || 1), 0, 1), c = k > .5 ? b : a, Q = g.q, P = Q.player, late = clamp((T - b.t) / 1000, 0, .2), mix = f => lerp(a[f], b[f], k), turn = (p, q) => p + Math.atan2(Math.sin(q - p), Math.cos(q - p)) * k; P.p.copy(a.p).lerp(b.p, k); if (late && !(b.f & 16)) P.p.addScaledVector(b.v, late); P.v.copy(a.v).lerp(b.v, k); P.yaw = turn(a.yaw, b.yaw); P.pitch = mix('pit'); P.vy = mix('vy'); P.crouch = mix('cr'); P.sprint = mix('sp'); P.air = !!(c.f & 1); P.slide = c.sl; P.dodge = c.dg; P.sx = P.dx = c.sx; P.sz = P.dz = c.sz; P.dback = !!(c.f & 8); P.eye.copy(P.p).setY(P.p.y + lerp(1.65, 1.08, P.crouch)); P.hp = I.hp * 100;
    Q.safe = I.safe; Q.state = I.down ? 'dying' : 'play'; Q.deadT = I.down ? Q.deadT + dt : 0; Q.input.fire = !!(c.f & 2); if (c.f & 64) { if (!this.kf) { Q.gun.knifeT = KNIFE.swing; Knife.sound(P.p); } this.kf = 1; } else this.kf = 0; Q.gun.ads = mix('ads'); Q.gun.reloading = c.f & 4 ? 1 : 0; Q.gun.swapTo = c.f & 32 ? 1 : null; Q.gun.cur = Coop.arm(ITEM[c.w]); const D = Math.hypot(P.p.x - G.player.p.x, P.p.z - G.player.p.z), here = this.near && D < 130, see = here && !I.ride; this.wheel(a, b, k, late, turn, here, dt); if (see && !this.seen) g.reset(P.yaw + Math.PI); this.seen = see; const E = G.camera.matrixWorld.elements, face = D < 7 || -(P.p.x - E[12]) * E[8] - (P.p.z - E[14]) * E[10] > -2; g.root.visible = see && face; this.acc = (this.acc || 0) + dt; // 後ろにいる人は描かない。遠い人は1フレームおきに動かす
    if (!see) this.acc = 0; else if (face && (D < 40 || (this.fr = !this.fr))) { g.tick(Math.min(this.acc, .1)); this.acc = 0; }
    if (here && I.drive && this.car?.g?.visible && CARS[this.car.kind].two) Bike.seat(g, this.car, dt);
    this.label(P, now - this.heard > 2500 ? '通信が不安定' : c.f & 16 ? 'メニューを見ています' : I.down ? '倒れている' : this.low && !I.safe && !Coop.place && D <= 25 ? '弾が少ない' : D > 25 ? `${Math.round(D)}m` : '', here);
  }
  // 相手の車。止めてある車も、そばにいれば見える
  wheel(a, b, k, late, turn, here, dt) {
    const q = b.k || a.k; if (!q || !here) { if (this.car) this.car.g.visible = false; return; } const p = a.k || q, c = this.car ||= {}; if (c.kind !== q.kind || c.code !== q.code) { if (c.g) { G.scene.remove(c.g); Rig.drop(c.g.rig); c.g.rig?.free(); } c.kind = q.kind; c.code = q.code; c.g = Car.make(q.kind, CARS[q.kind].col, q.code); G.scene.add(c.g); } const o = Math.hypot(p.x - q.x, p.z - q.z) > 12 ? q : p; c.yaw = turn(o.yaw, q.yaw); c.v = lerp(o.v, q.v, k); c.x = lerp(o.x, q.x, k) - Math.sin(c.yaw) * c.v * late; c.z = lerp(o.z, q.z, k) - Math.cos(c.yaw) * c.v * late; c.y = q.y; c.g.visible = true; c.g.position.set(c.x, c.y + Drive.lift(c), c.z); const two = CARS[c.kind].two, w = c.yaw - (c.yw ?? c.yaw); c.yw = c.yaw; c.roll = two && dt ? damp(c.roll || 0, clamp(Math.atan2(Math.sin(w), Math.cos(w)) / dt * .4, -RIDE[c.kind].lean, RIDE[c.kind].lean), 5, dt) : 0; c.g.rotation.set(0, c.yaw, c.roll, 'YXZ'); if (two && dt) { const R = c.g.rig, on = this.info.drive; R.tick(dt, { v: c.v, on, th: on && c.v > R.v + .02 ? .8 : 0, st: clamp(-c.roll * 1.4, -1, 1), lean: c.roll }); Rig.fx(R, dt, { glow: FX.glow, dust: FX.dust, streak: FX.streak }); }
  }
  label(P, note, here) {
    const C = G.camera, v = (this.v ||= new V3()).set(P.p.x, P.p.y + (this.info.ride ? 2.4 : lerp(2.12, 1.6, Math.max(P.crouch, P.slide ? 1 : 0))), P.p.z), D = C.position.distanceTo(v); v.project(C); const e = this.plate, on = here && Math.abs(P.p.y - G.player.p.y) < 7 && !(G.rider === PalRide) && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.2; e.hidden = !on; if (!on) return; if (note !== this.ps) { this.ps = note; e.lastChild.textContent = note; e.lastChild.hidden = !note; }
    const h = this.info.safe || Coop.place ? -1 : Math.round(this.info.hp * 50); if (h !== this.hs) { this.hs = h; const s = e.querySelector('s'); s.hidden = h < 0; s.firstChild.style.transform = `scaleX(${Math.max(0, h) / 50})`; s.classList.toggle('low', h < 18); }
    e.style.transform = `translate(${((v.x + 1) / 2 * G.W).toFixed(1)}px,${Math.max(54, (1 - v.y) / 2 * G.H).toFixed(1)}px) translate(-50%,-100%) scale(${clamp(1.12 - D / 45, .72, 1).toFixed(3)})`;
  }
  radar(c) { const p = this.P.p, P = G.player.p, dx = p.x - P.x, dz = p.z - P.z, m = Math.min(1, 19 / (Math.hypot(dx, dz) || 1)); c.fillStyle = CARDCOL[this.card.c]; c.beginPath(); c.arc(P.x + dx * m, P.z + dz * m, 1.5, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = .4; c.stroke(); }
}
const COGET = { mv: 'moved', sh: 'shotIn', nd: 'tossIn', tg: 'markIn', ph: 'phase' }; // 届いた便の種類と、受けとるところ
const Coop = {
  MAX: 3, st: 'off', code: '', msg: '', pad: '', seat: null, L: [], hm: null, host: false, no: -1, key: 0, D: 110, spare: [], lost: {}, arms: {}, sent: 0, sh: null, // L: 相手の一覧、hm: 街を貸している相手（自分の街なら null）、no: 部屋の中の番号（街を貸す人が0）
  init() { setInterval(() => this.beat(), 400); },
  get on() { return this.st === 'on'; }, get size() { return this.on ? this.L.length + 1 : 1; },
  // いまいる場所。0: 街、1: 射撃場、2: 集会所、3: アジト
  get place() { return Range.on ? 1 : Hall.on ? 2 : Base.on ? 3 : 0; },
  // 同じ場所にいる相手
  get here() { return this.on ? this.L.filter(m => m.near) : []; },
  by(no) { return this.L.find(m => m.no === no); },
  name(no) { return this.by(no)?.card.n || Card.NAME; },
  names() { return this.L.map(m => m.card.n).join('、'); },
  skins() { return [...this.L.map(m => m.g), ...this.spare].map(g => g.skin); },
  // ---- 部屋 ----
  // 番号の部屋に入る。make: 自分が作る側。作った人の街に、ほかの人が入る
  go(code, make) { if (Link.deny()) return false; if (!Roam.on || G.fading || (!make && Roam.locked())) { Link.say('戦いを終えてから入れます。'); Sound.play('dry', { vol: .4 }); return false; } this.join(code, make); return true; },
  join(code, make) {
    this.leave(true); this.code = code; this.made = !!make; this.came = false; this.st = 'wait'; this.msg = ''; this.pad = ''; this.key = Math.random(); this.t0 = performance.now(); Diag.start();
    this.seat = new Seat('r:' + code, { fail: c => { if (this.st !== 'wait') return; Diag.fail(c); this.show(); }, reset: () => this.clear(), set: r => {
      Diag.lib = 1; const A = this.A = {}; for (const k of ['hi', 'ro', 'rl', 'no', ...Object.keys(COGET), ...Object.keys(Duo.on)]) A[k] = r.makeAction(k);
      r.onUserJoin(({ userId }) => { this.full(userId) ? netSend(A.no, 1, userId) : netSend(A.hi, this.me(), userId); }); r.onUserLeave(({ userId }) => { const m = this.L.find(m => m.id === userId && !m.via); if (m) { this.drop(m); G.feed(`${m.card.n}が部屋を出た`); } });
      A.no.onMessage(() => { if (this.on || this.L.length) return; this.leave(); this.msg = `その部屋は、もう${this.MAX}人そろっています。`; this.show(); }); A.rl.onMessage((d, { userId }) => this.relay(d, userId)); for (const k in A) if (k !== 'no' && k !== 'rl') A[k].onMessage((d, { userId }) => this.got(k, d, userId));
    } }); this.show(); Pals.tellAll();
  },
  // まだ入れる部屋か
  get open() { return this.st === 'wait' || (this.on && this.L.length < this.MAX - 1); },
  // もう入れないか。通信の途切れた人の席は、空いているとみなす
  full(u) { const now = performance.now(); return !this.L.some(m => m.id === u) && this.L.filter(m => now - m.heard < 4000).length >= this.MAX - 1; },
  me() { return Dev.seal({ v: NETV, card: Card.mine(), k: this.key, m: this.made ? 1 : 0, h: this.hk }, this.seat); }, hello() { this.cast('hi', this.me()); },
  // いま遊んでいる街の持ち主の合い札
  get hk() { return this.on ? this.host ? this.key : this.hm.key : 0; },

  // ---- 送る先 ----
  // 1人へ送る。直接つながっていない相手へは、あいだの人に回してもらう
  to(m, k, d) { if (!this.A || !m) return; m.via ? netSend(this.A.rl, [0, m.id, k, d], m.via.id) : netSend(this.A[k], d, m.id); },
  cast(k, d) { for (const m of this.L) this.to(m, k, d); },
  relay(d, u) {
    const from = this.L.find(m => m.id === u && !m.via); if (!from || !Array.isArray(d) || typeof d[1] !== 'string' || (d[2] !== 'hi' && d[2] !== 'ro' && !own(COGET, d[2]) && !own(Duo.on, d[2]))) return;
    if (d[0]) return this.got(d[2], d[3], d[1], from); if (this.L.some(m => m.id === d[1] && !m.via)) netSend(this.A.rl, [1, u, d[2], d[3]], d[1]);
  },
  got(k, d, u, via) {
    if (k === 'hi') return this.met(d, u, via); const m = this.L.find(m => m.id === u); if (!m) { if (k === 'mv' && !via && !this.full(u) && performance.now() > (this.reT || 0)) { this.reT = performance.now() + 2000; netSend(this.A.hi, this.me(), u); } return; } if (!via) m.via = null;
    if (k === 'ro') return this.roster(d, m, via); if (!this.on) { if (k === 'mv' && Array.isArray(d)) m.heard = performance.now(); return; } if (own(COGET, k)) { if (Array.isArray(d)) m[COGET[k]](d); return; }
    if (this.host || m === this.hm || k === 'ba' || k === 'rc' || k === 'bs') Duo.on[k](d, m); // 街の持ち主でない人からの知らせは、樽、レース、アジトのほかは受けとらない
  },
  // 直接つながっている人の名簿を交換する。自分から見えない人がいたら、しばらく待ってから、あいだの人に回してもらう
  tellRo() { this.roT = performance.now() + 2000; const now = performance.now(); this.cast('ro', [this.hk, this.L.filter(m => !m.via && now - m.heard < 6000).map(m => [m.id, m.key])]); },
  roster(d, m, via) {
    if (!Array.isArray(d)) return; const now = performance.now(); m.hk = coNum(d[0], 0, 1); if (!via && Array.isArray(d[1])) for (const q of d[1].slice(0, this.MAX)) { if (!Array.isArray(q) || typeof q[0] !== 'string' || q[1] === this.key || this.L.some(p => p.id === q[0] || p.key === q[1])) continue; const o = this.lost[q[0]] ||= { t: now }; o.via = m; o.seen = now; } this.elect();
  },
  seek(now) { for (const id in this.lost) { const o = this.lost[id]; if (now - o.seen > 6000 || this.L.some(m => m.id === id) || !this.L.includes(o.via)) { delete this.lost[id]; continue; } if (now - o.t > 6000 && this.L.length < this.MAX - 1) { o.t = now; netSend(this.A.rl, [0, id, 'hi', this.me()], o.via.id); } } },

  // ---- 人の出入り ----
  met(d, u, via) {
    if (!d || typeof d !== 'object') return; if (d.v !== NETV) { const old = d.v > NETV; this.stale = old; if (old) Fresh.look(1); this.msg = old ? 'このゲームが古い版です。読み込み直すと、一緒に遊べます。' : '相手のゲームが古い版です。相手に読み込み直してもらってください。'; return this.show(); } const key = coNum(d.k, 0, 1); let m = this.L.find(m => m.id === u);
    if (!m) { const o = key && this.L.find(m => m.key === key); if (o) { o.id = u; o.via = via || null; o.fresh(); m = o; this.to(m, 'hi', this.me()); } } // 同じ人がつなぎ直してきた
    const first = !m; if (first) { if (this.full(u)) return via ? undefined : netSend(this.A.no, 1, u); if (this.L.length >= this.MAX - 1) this.drop(this.L.reduce((a, b) => a.heard < b.heard ? a : b)); m = new Pal(u, via); } else if (!via) m.via = null;
    m.key = key; m.made = !!d.m; m.hk = coNum(d.h, 0, 1); m.dress(Dev.card(d.card, u, 'r:' + this.code, c => { if (m.card === c) { m.dress(c); this.show(); } })); if (!first) { this.elect(); return this.show(); } this.L.push(m); delete this.lost[u]; this.msg = ''; this.to(m, 'hi', this.me()); const was = this.on, h = this.hm; this.elect(); this.tellRo();
    if (was && this.on && this.hm === h) { if (this.host) this.number(); Duo.plus(m); G.banner(m.card.n, `仲間に加わった　${this.size}人`); if (Link.is(G.state)) Link.say(`${m.card.n}が加わりました。${this.size}人で遊べます。`); Sound.play('chime', { vol: .5 }); } this.show(); Pals.tellAll();
  },
  // だれの街で遊ぶかを決める。部屋を作った人がいればその人、いなければ合い札の大きい人
  elect() {
    if (!this.L.length) return; const now = performance.now(), top = [this, ...this.L].sort((a, b) => b.made - a.made || b.key - a.key)[0]; if (!this.on && !top.made && this.L.some(m => m.hk && m.hk !== this.key && !this.L.some(q => q.key === m.hk)) && now - (this.eT ||= now) < 14000) return; // まだ見えていない人の街で遊んでいる人がいる。その人が見つかるまで待つ
    this.eT = 0; const h = top === this ? null : top; if (this.on && this.hm === h) return; if (this.on) { this.st = 'wait'; Duo.end(); } this.hm = h; this.host = !h; this.st = 'on'; Diag.stop(); for (const m of this.L) m.no = m === h ? 0 : -1; this.no = h ? -1 : 0; if (!h) this.number();
    if (Range.on && !Range.course) Range.free(); Duo.begin(); this.visit0 = !!h && !this.came; this.came = true; this.tellRo(); const n = this.names(); G.banner(n, h ? `${h.card.n}の街に入った` : 'あなたの街に来た'); if (Link.is(G.state)) Link.say(h ? `${h.card.n}の街に入りました。` : `${n}が、あなたの街に来ました。`); Sound.play('chime', { vol: .5 }); this.show(); Pals.tellAll();
  },
  number() { for (const m of this.L) if (m.no < 1) m.no = [1, 2, 3].find(n => !this.L.some(q => q.no === n)); Duo.tSt = 0; },
  // 街の持ち主が決めた番号を、合い札で受けとる
  numbers(u) { if (!Array.isArray(u)) return; for (const q of u.slice(0, this.MAX)) { if (!Array.isArray(q)) continue; const n = coNum(q[1], 0, 3) | 0, m = this.L.find(m => m.key === q[0]); if (q[0] === this.key) this.no = n; else if (m) m.no = n; } },
  // 体は作るのに時間がかかるので、つなぎ直しに備えて1つだけ取っておく
  // 読み終えたスキンの友達を、新しい体に作り直す
  redo(id) { for (const g of this.spare.filter(g => g.skin === id)) this.scrap(g); this.spare = this.spare.filter(g => g.skin !== id); for (const m of this.L) if (m.g?.skin === id && !m.g.skinm) { const o = m.g; m.g = null; m.dress(m.card); this.scrap(o); } },
  body(id) { const i = this.spare.findIndex(g => g.skin === id); if (i >= 0) return this.spare.splice(i, 1)[0]; const g = Guest.make(id); g.root.visible = false; G.scene.add(g.root); return g; },
  scrap(o) { G.scene.remove(o.root); o.guns = {}; o.hold.clear(); Skin.free(o.root); },
  // 相手が1人いなくなった。残った人がいれば、その人と続ける
  drop(m) {
    if (!this.L.includes(m)) return; this.L = this.L.filter(q => q !== m); m.gone(); this.spare.push(m.g); if (this.spare.length > 1) this.scrap(this.spare.shift()); for (const q of this.L.filter(q => q.via === m)) this.drop(q); if (!this.L.length) return this.gone(); if (!this.on) return this.elect();
    if (m === this.hm) { this.st = 'wait'; this.eT = 0; for (const q of this.L) if (q.hk === m.key) q.hk = 0; Duo.end(); this.hm = null; this.tellRo(); this.elect(); } else { Duo.minus(m); this.tellRo(); } this.show(); Pals.tellAll();
  },
  // だれもいなくなった。部屋には残って待つ
  gone() { const was = this.on; this.lost = {}; this.eT = 0; if (this.st === 'off') return; this.st = 'wait'; this.t0 = performance.now(); Diag.start(); if (was) Duo.end(); this.hm = null; this.host = false; this.no = -1; this.show(); Pals.tellAll(); },
  clear() { const L = this.L; if (!L.length) return; this.L = []; for (const m of L) { m.gone(); this.spare.push(m.g); } while (this.spare.length > 1) this.scrap(this.spare.shift()); this.gone(); },
  leave(quiet) { const s = this.seat; if (!s) return; this.seat = null; s.leave(); this.clear(); for (const g of this.spare) this.scrap(g); this.spare = []; this.st = 'off'; this.code = ''; this.A = null; Diag.stop(); Pals.tellAll(); if (!quiet) this.show(); },
  // 相手のそばへ移る。相手が建物の上や地下にいるときは、最後に地上にいた場所へ
  visit(m = this.hm || this.L[0]) {
    if (Duo.out) return G.banner('いまは移れない', '仲間の依頼が終わるまで待とう'); const o = m?.info; if (!this.on || !o || G.fading || G.rider || Race.on || (o.place !== 3 && Fz.ban(o.place ? 0 : o.x))) return; if (o.place === 3) return void (Base.on || (m.bh === Base.hid ? Base.enter(1) : G.banner(`${m.card.n}はアジトにいる`, 'アジトの仲間になると入れる'))); if (o.place === 1) { if (!Range.on) { Roam.fight = 0; Arena.clear(); Range.enter(); } return; } if (o.place === 2) return void (Hall.on || Hall.enter()); const q = Math.abs(o.y) < 1 && !o.in ? o : m.gp; if (!q) return G.banner('いまは移れない', '相手が地上に出ると移れる'); const c = World.cell(q.x + (this.no > 1 ? -1.6 : 1.6), q.z + 1.2), at = World.pos(World.grid[c] ? World.near(c) : c);
    G.fade(() => { if (!this.on) return; Range.out(); Hall.out(); Base.out(true); Roam.arrive({ x: at.x, z: at.z, yaw: Math.atan2(at.x - q.x, at.z - q.z) }); G.banner(`${m.card.n}のそば`, '一緒に歩こう'); });
  },

  // ---- 送る ----
  // 1秒に15回。画面を開いて止まっている間は、止まっていることだけをゆっくり伝える
  post(busy) {
    const P = G.player, g = G.gun, now = performance.now(), w = Range.gun(g.cur.id).id, c = Drive.car, C = c && c.g.visible && Math.hypot(c.x - P.p.x, c.z - P.p.z) < 90; this.sent = now; const f = (P.air ? 1 : 0) | (G.input.fire ? 2 : 0) | (g.reloading ? 4 : 0) | (P.dback ? 8 : 0) | (busy ? 16 : 0) | (g.swapTo ? 32 : 0) | (g.knifeT > .05 ? 64 : 0), S = P.slide ? [P.sx, P.sz] : [P.dx || 0, P.dz || 0], f2 = (Range.on ? 1 : 0) | (G.safe ? 2 : 0) | (G.state === 'dying' ? 4 : 0) | (G.rider === Drive ? 8 : 0) | (G.rider && G.rider !== Drive ? 16 : 0) | (City.here || Term.fl ? 32 : 0) | (Hall.on ? 64 : 0) | (Base.on ? 128 : 0);
    this.cast('mv', [Math.round(now), coRnd(P.p.x), coRnd(P.p.y - P.lift), coRnd(P.p.z), coRnd(P.yaw, 1000), coRnd(P.pitch, 1000), busy ? 0 : coRnd(P.v.x), busy ? 0 : coRnd(P.vy), busy ? 0 : coRnd(P.v.z), f, coRnd(P.crouch), coRnd(P.sprint), coRnd(g.ads), coRnd(P.slide), coRnd(P.dodge || 0), coRnd(S[0]), coRnd(S[1]), w, coRnd(P.hp / G.maxHp), f2, ...(C ? [c.kind, coRnd(c.x), coRnd(c.z), coRnd(c.yaw, 1000), busy ? 0 : coRnd(c.v), coRnd(c.y), ...(c.code ? [c.code] : [])] : [])]);
  },
  beat() {
    const now = performance.now(); if (this.st === 'wait' && !this.L.length) return Diag.tick(); if (!this.L.length) return; if (now > (this.roT || 0)) this.tellRo(); this.seek(now); if (!this.on) return this.elect();
    for (const m of this.L.slice()) if (now - m.heard > 25000) { G.feed(`${m.card.n}との通信が切れた`); if (this.L.length < 2) return this.seat.again(); this.drop(m); } if (!this.on) return; if (now - this.sent > 350) { this.post(true); if (this.host && Roam.on) Duo.status(); }
    for (const m of this.L) if (now > m.pingT && !m.via) { m.pingT = now + 4000; this.seat.room?.ping(m.id).then(v => { m.ping = v | 0; if (G.state === 'range' || Pals.cur === 'room') this.show(); }, () => {}); }
  },
  shot(w, e, i, k) { if (!this.on) return; if (!i || !this.sh) this.sh = [Range.gun(w.id).id, Math.round(performance.now())]; if (this.sh.length < 34) this.sh.push(coRnd(e.x), coRnd(e.y), coRnd(e.z), k); },
  toss(n) { if (!this.on) return; this.cast('nd', [Math.round(performance.now()), ...[n.p.x, n.p.y, n.p.z, n.v.x, n.v.y, n.v.z].map(v => coRnd(v)), n.t, n.hot ? Range.gun(n.hot.id).id : '']); },
  mark(m, n, dead) { if (this.on) this.cast('tg', [Math.round(performance.now()), Range.pool.indexOf(m), coRnd(n), dead ? 1 : 0]); },
  arm(it) { const w = this.arms[it.id]; if (w) return w; const src = G.gun.model(it, 1); return this.arms[it.id] = { ...Hunter.weapon(it, 1, 1), item: it.id, kind: it.slot, src, m: { ...src, hand: { position: src.handRest.clone() } } }; },

  // ---- 1フレーム ----
  tick(dt) {
    if (!this.on) return; const now = performance.now(); if (now - this.sent > 62) this.post(false); if (this.sh) { this.cast('sh', this.sh); this.sh = null; } if (this.host && Range.on && now > (this.phT || 0)) { this.phT = now + 1000; this.cast('ph', [4, 5].map(k => coRnd(Range.pool[k].mt || 0, 1000))); }
    if (this.visit0 && this.hm?.info.t && G.state === 'play' && !G.fading) { this.visit0 = false; this.visit(); } for (const m of this.L) { m.tick(dt, now); const p = m.info.place; if (p !== m.was) { if (p === 2 && m.was === 0 && !Hall.on) G.feed(`${m.card.n}が集会所に入った`); if (p === 3 && m.was === 0 && !Base.on && m.bh === Base.hid) G.feed(`${m.card.n}がアジトに入った`); m.was = p; } }
  },
  // 小さな地図。離れているときは、ふちに方向だけを出す
  radar(c) { for (const m of this.here) m.radar(c); },
  goal() { return this.on ? this.size > 2 ? `${this.size}人で遊んでいる` : `${this.L[0].card.n}と2人` : this.st === 'wait' ? `番号 ${this.code} で待機` : ''; },

  // ---- 部屋の画面。射撃場の受付の「友達と」と、LINK≡ のメッセージの「いっしょに遊ぶ」に出る ----
  show() { if (G.state === 'range' && Range.tab === 'pal') Range.draw(); if (G.state === 'hall') Hall.draw(); Pals.draw(); },
  num() { return `${this.code.slice(0, 3)} ${this.code.slice(3)}`; },
  html() {
    const e = this.msg ? `<p class="cmsg" role="status">${this.msg}</p>${this.stale ? '<button class="go" data-co="fresh">読み込み直す</button>' : ''}` : '', back = Range.on ? '射撃場へ戻る' : Hall.on ? '集会所へ戻る' : Base.on ? 'アジトへ戻る' : '街へ戻る';
    if (this.on) return `<div class="cbig"><small>${this.host ? 'あなたの街' : `${this.hm.card.n}の街`}で、${this.size}人で遊んでいます</small>${this.L.map((m, i) => `<div class="ccard">${Card.view(m.card)}<button data-co="visit" data-n="${i}">そばへ行く</button></div>`).join('')}${this.L.length < this.MAX - 1 ? `<p>あと${this.MAX - this.size}人入れます。番号は <i class="num">${this.num()}</i></p>` : ''}<p>街歩き、車、依頼、ボス戦、射撃場の自由練習を一緒に遊べます。賞金と持ち物は、それぞれのものです。${this.L.some(m => m.ping) ? `通信の往復 <i class="num">${this.L.map(m => m.ping || '…').join('、')}</i> ミリ秒。` : ''}</p>${e}<div class="row">${Hall.on ? '' : '<button class="go" data-co="hall">集会所へ集まる</button>'}<button data-co="back">${back}</button><button data-co="out">部屋を出る</button></div></div>`;
    if (this.st === 'wait') return `<div class="cbig"><small>${this.made ? 'この番号を友達に伝えてください' : 'この番号の部屋につないでいます'}</small><b class="num ccode">${this.num()}</b><p>${this.made ? '友達が同じ番号を入れると、あなたの街に来ます。3人まで入れます。待っている間も遊べます。' : '部屋を作った人の街に入ります。'}</p>${e}<div class="row"><button class="go" data-co="back">遊びながら待つ</button><button data-co="out">やめる</button></div></div>${Diag.html()}`;
    const F = Pals.s.fr.filter(f => Pals.online(f.c)).slice(0, 3); return `<div class="cbig"><small>部屋を作る</small><p>番号を友達に伝えると、あなたの街に来て、3人まで一緒に遊べます。お金はかかりません。</p><button class="go" data-co="make">部屋を作る</button>${F.map(f => `<button data-cf="${f.c}">${Pals.card(f).n}を誘う</button>`).join('')}${e}<p class="fine">相手とは端末どうしで直接つながり、IP アドレス（回線の番号）が伝わります。知っている人とだけ遊んでください。</p></div>
      <div class="cbig"><small>番号で入る</small><b class="num ccode">${(this.pad + '······').slice(0, 6).replace(/^(.{3})/, '$1 ')}</b><div class="ckeys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '消す', '0', '入る'].map(k => `<button data-ck="${k}" class="${k === '入る' ? 'go' : ''}" ${k === '入る' && this.pad.length < 6 ? 'disabled' : ''}>${k}</button>`).join('')}</div></div>`;
  },
  page(b) { const h = this.html(); if (b._h === h && b.firstElementChild?.classList.contains('cbig')) return; b._h = h; b.innerHTML = h; },
  back() { G.state === 'range' ? Home.back() : Link.close(); },
  click(d) {
    if (d.ck) { if (d.ck === '入る') { if (this.pad.length === 6) this.go(this.pad); return true; } this.pad = d.ck === '消す' ? this.pad.slice(0, -1) : (this.pad + d.ck).slice(0, 6); this.show(); return true; } if (d.cf) { const f = Pals.of(d.cf); if (f) Pals.invite(f); return true; }
    if (!d.co) return false; if (d.co === 'make') this.go(Net.id(6, '0123456789'), true); if (d.co === 'out') { this.msg = ''; this.leave(); } if (d.co === 'fresh') Fresh.go(); if (d.co === 'back') this.back(); if (d.co === 'copy') Diag.copy(); if (d.co === 'visit') { const m = this.L[d.n]; this.back(); G.later(.4, () => this.L.includes(m) && this.visit(m)); } if (d.co === 'hall') { this.back(); G.later(.4, () => Hall.enter()); } return true;
  },
};

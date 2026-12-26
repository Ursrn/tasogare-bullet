// 友達との部屋：6けたの番号の部屋に2人で入り、街と射撃場での動き、射撃、車を端末どうしで伝えあう。相手の頭の上に名札を出す。敵、依頼、時間は duo.js
// 銃の威力や記録は各自のもの。相手から届いた値は、範囲と種類を確かめてから使う
const coNum = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : 0, coRnd = (v, k = 100) => Math.round(v * k) / k;
// 主人公の動きの仕組み（Walker）に、相手の動きと銃を渡して動かす
class Guest extends Walker {
  constructor() {
    super(); this.far = true; this.q = { player: { p: new V3(), v: new V3(), eye: new V3(), yaw: 0, pitch: 0, hp: 100, crouch: 0, sprint: 0, vy: 0, air: false, slide: 0, dodge: 0, sx: 0, sz: 0, dx: 0, dz: 0, lift: 0, climb: null }, gun: { cur: null, ads: 0, since: 9, reloading: 0, throwT: 0, curP: 0, sz: new Spring(260, 21), swapTo: null, draw: 0 }, input: { fire: false }, safe: false, load: false, state: 'play', deadT: 0 };
  }
  // いまの姿のまま、相手のスキンで体を作る
  static make(id) { const now = Skin.now, head = Hero.head; try { Skin.now = ITEM[id]; Hero.head = Hero.makeHead(); const g = new Guest(); g.skin = id; return g; } finally { Skin.now = now; Hero.head = head; } }
  // 自分の銃の動き（弾倉や左手）が相手の銃に移らないように、止まった形を写しとる
  arm(w) {
    if (this.w === w.m) return; this.w = w.m; let g = this.guns[w.item]; if (!g) { g = this.guns[w.item] = new THREE.Group(); g.parts = []; const M = w.src, hide = new Set([M.hand, M.rh, M.flash, M.shell]); for (const c of M.g.children) if (!hide.has(c)) { const q = c.clone(); q.visible = true; if (c === M.mag) { q.position.set(0, 0, 0); q.rotation.set(0, 0, 0); } q.traverse(o => { o.castShadow = true; }); g.add(q); } g.scale.setScalar(1.06); } this.hold.clear(); this.hold.add(g); this.gm = g;
  }
  tick(dt) { const Q = this.q, K = Object.keys(Q), was = K.map(k => G[k]); Q.gun.since += dt; Q.gun.throwT = Math.max(0, Q.gun.throwT - dt); Q.gun.sz.step(dt); Object.assign(G, Q); try { super.tick(dt); } finally { K.forEach((k, i) => { G[k] = was[i]; }); } }
}
const Coop = {
  st: 'off', code: '', msg: '', pad: '', seat: null, user: null, card: null, g: null, car: null, D: 110, buf: [], todo: [], arms: {}, sent: 0, sh: null, info: {}, host: false,
  init() { this.plate = document.createElement('div'); this.plate.id = 'plate'; this.plate.hidden = true; $('hud').prepend(this.plate); setInterval(() => this.beat(), 400); },
  get on() { return this.st === 'on'; },
  // 相手が同じ場所（街どうし、射撃場どうし）にいて、通信も届いているか
  get near() { return this.on && !!this.info.t && !!this.info.range === Range.on && performance.now() - this.heard < 2500; },
  // ---- 部屋 ----
  // 番号の部屋に入る。make: 自分が作る側。作った人の街に、もう1人が入る
  go(code, make) { if (Link.deny()) return false; if (!Roam.on || G.fading || (!make && Roam.locked())) { Link.say('戦いを終えてから入れます。'); Sound.play('dry', { vol: .4 }); return false; } this.join(code, make); return true; },
  join(code, make) {
    this.leave(true); this.code = code; this.made = !!make; this.came = false; this.st = 'wait'; this.msg = ''; this.pad = ''; this.key = Math.random(); this.t0 = performance.now(); Diag.start();
    this.seat = new Seat('r:' + code, { fail: c => { if (this.st !== 'wait') return; Diag.fail(c); this.show(); }, reset: () => this.gone(), set: r => {
      Diag.lib = 1; const A = this.A = {}; for (const k of ['hi', 'mv', 'sh', 'nd', 'tg', 'ph', 'no', ...Object.keys(Duo.on)]) A[k] = r.makeAction(k); r.onUserJoin(({ userId }) => { if (this.busy(userId)) return netSend(A.no, 1, userId); netSend(A.hi, this.me(), userId); }); r.onUserLeave(({ userId }) => { if (userId === this.user) { const n = this.card.n; this.gone(); G.feed(`${n}が部屋を出た`); } });
      A.no.onMessage((d, { userId }) => { if (this.st === 'wait') { this.leave(); this.msg = 'その部屋は、もう2人そろっています。'; this.show(); } }); A.hi.onMessage((d, { userId }) => this.met(d, userId)); const by = f => (d, { userId }) => { if (userId === this.user && Array.isArray(d)) f.call(this, d); }; A.mv.onMessage(by(this.moved)); A.sh.onMessage(by(this.shotIn)); A.nd.onMessage(by(this.tossIn)); A.tg.onMessage(by(this.markIn)); A.ph.onMessage(by(this.phase));
      for (const k in Duo.on) A[k].onMessage((d, { userId }) => { if (userId === this.user) Duo.on[k](d); });
    } }); this.show(); Pals.tellAll();
  },
  busy(u) { return this.on && this.user !== u && performance.now() - this.heard < 4000; },
  me() { return { v: NETV, card: Card.mine(), k: this.key, m: this.made ? 1 : 0 }; }, hello() { if (this.on) netSend(this.A.hi, this.me(), this.user); },
  met(d, u) {
    if (!d || this.busy(u)) return; if (d.v !== NETV) { this.msg = 'ゲームの版が違います。2人とも読み込み直してください。'; return this.show(); } const first = !this.on || this.user !== u; if (first && this.on) this.gone(); this.card = Card.read(d.card); this.key2 = coNum(d.k, 0, 1); if (!this.g || this.g.skin !== this.card.k) this.body(this.card.k); this.plate.innerHTML = `${Card.view(this.card)}<s><i></i></s><em></em>`; this.ps = null; if (!first) return this.show();
    this.user = u; this.st = 'on'; this.host = this.made !== !!d.m ? this.made : this.key > this.key2; this.msg = ''; this.heard = performance.now(); this.off = null; this.buf = []; this.todo = []; this.info = {}; this.ping = 0; this.pingT = 0; if (Range.on && !Range.course) Range.free(); Duo.begin(); this.visit0 = !this.host && !this.came; this.came = true;
    G.banner(this.card.n, this.host ? 'あなたの街に来た' : '相手の街に入った'); if (Link.is(G.state)) Link.say(this.host ? `${this.card.n}が、あなたの街に来ました。` : `${this.card.n}の街に入りました。`); Sound.play('chime', { vol: .5 }); this.show(); Pals.tellAll();
  },
  body(id) { const o = this.g; if (o) { G.scene.remove(o.root); o.guns = {}; o.hold.clear(); Skin.free(o.root); } this.g = Guest.make(id); this.g.root.visible = false; G.scene.add(this.g.root); },
  // 相手がいなくなった。部屋には残って待つ
  gone() { const was = this.on; this.user = null; this.info = {}; if (this.g) this.g.root.visible = false; if (this.car) this.car.g.visible = false; this.plate.hidden = true; this.buf = []; this.todo = []; if (!was) return; this.st = 'wait'; this.t0 = performance.now(); Diag.start(); Duo.end(); this.show(); Pals.tellAll(); },
  leave(quiet) { const s = this.seat; if (!s) return; this.seat = null; s.leave(); this.gone(); this.st = 'off'; this.code = ''; this.A = null; Diag.stop(); Pals.tellAll(); if (!quiet) this.show(); },
  // 相手のそばへ移る。相手が建物の上や地下にいるときは、最後に地上にいた場所へ
  visit() {
    const o = this.info; if (!this.on || G.fading || G.rider) return; if (o.range) { if (!Range.on) { Roam.fight = 0; Arena.clear(); Range.enter(); } return; } const q = Math.abs(o.y) < 1 && !o.in ? o : this.gp; if (!q) return G.banner('いまは移れない', '相手が地上に出ると移れる'); const c = World.cell(q.x + 1.6, q.z + 1.2), at = World.pos(World.grid[c] ? World.near(c) : c);
    G.fade(() => { if (!this.on) return; Range.out(); Roam.arrive({ x: at.x, z: at.z, yaw: Math.atan2(at.x - q.x, at.z - q.z) }); G.banner(`${this.card.n}のそば`, '一緒に歩こう'); });
  },

  // ---- 送る ----
  // 1秒に15回。画面を開いて止まっている間は、止まっていることだけをゆっくり伝える
  post(busy) {
    const P = G.player, g = G.gun, now = performance.now(), w = Range.gun(g.cur.id).id, c = Drive.car, C = c && c.g.visible && Math.hypot(c.x - P.p.x, c.z - P.p.z) < 90; this.sent = now; const f = (P.air ? 1 : 0) | (G.input.fire ? 2 : 0) | (g.reloading ? 4 : 0) | (P.dback ? 8 : 0) | (busy ? 16 : 0) | (g.swapTo ? 32 : 0), S = P.slide ? [P.sx, P.sz] : [P.dx || 0, P.dz || 0], f2 = (Range.on ? 1 : 0) | (G.safe ? 2 : 0) | (G.state === 'dying' ? 4 : 0) | (G.rider === Drive ? 8 : 0) | (G.rider && G.rider !== Drive ? 16 : 0) | (City.here || Term.fl ? 32 : 0);
    netSend(this.A.mv, [Math.round(now), coRnd(P.p.x), coRnd(P.p.y - P.lift), coRnd(P.p.z), coRnd(P.yaw, 1000), coRnd(P.pitch, 1000), busy ? 0 : coRnd(P.v.x), busy ? 0 : coRnd(P.vy), busy ? 0 : coRnd(P.v.z), f, coRnd(P.crouch), coRnd(P.sprint), coRnd(g.ads), coRnd(P.slide), coRnd(P.dodge || 0), coRnd(S[0]), coRnd(S[1]), w, coRnd(P.hp / G.maxHp), f2, ...(C ? [c.kind, coRnd(c.x), coRnd(c.z), coRnd(c.yaw, 1000), busy ? 0 : coRnd(c.v), coRnd(c.y)] : [])], this.user);
  },
  beat() {
    if (!this.on) { if (this.st === 'wait') Diag.tick(); return; } const now = performance.now(); if (now - this.heard > 25000) { const n = this.card.n; G.feed(`${n}との通信が切れた`); return this.seat.again(); } if (now - this.sent > 350) { this.post(true); if (this.host && Roam.on) Duo.status(); }
    if (now > this.pingT) { this.pingT = now + 4000; const u = this.user; this.seat.room?.ping(u).then(v => { if (this.user === u) { this.ping = v | 0; if (G.state === 'range' || Pals.cur === 'room') this.show(); } }, () => {}); }
  },
  shot(w, e, i, k) { if (!this.on) return; if (!i || !this.sh) this.sh = [Range.gun(w.id).id, Math.round(performance.now())]; if (this.sh.length < 34) this.sh.push(coRnd(e.x), coRnd(e.y), coRnd(e.z), k); },
  toss(n) { if (!this.on) return; netSend(this.A.nd, [Math.round(performance.now()), ...[n.p.x, n.p.y, n.p.z, n.v.x, n.v.y, n.v.z].map(v => coRnd(v)), n.t, n.hot ? Range.gun(n.hot.id).id : ''], this.user); },
  mark(m, n, dead) { if (this.on) netSend(this.A.tg, [Math.round(performance.now()), Range.pool.indexOf(m), coRnd(n), dead ? 1 : 0], this.user); },

  // ---- 受けとる ----
  // 相手の時計とのずれを、いちばん早く届いた便を手がかりに決める
  clock(t) { const o = performance.now() - t; this.off = this.off === null || Math.abs(o - this.off) > 3000 ? o : Math.min(this.off + .4, o); },
  at(t, f) { if (this.todo.length < 60) this.todo.push({ t: coNum(t, 0, 1e12), f }); },
  spot(x, y, z) { return new V3(coNum(x, CITY.x0, CITY.x1), coNum(y, -40, 260), coNum(z, CITY.z0, CITY.z1)); },
  moved(d) {
    if (!Number.isFinite(d[0]) || !isGun(ITEM[d[17]] || {})) return; const n = (i, a, b) => coNum(d[i], a, b), f = d[9] & 63, g = d[19] | 0, p = this.spot(d[1], d[2], d[3]), k = own(CARS, d[20]) ? { kind: d[20], x: n(21, CITY.x0, CITY.x1), z: n(22, CITY.z0, CITY.z1), yaw: n(23, -1e5, 1e5), v: n(24, -10, 40), y: n(25, 0, 1) } : null; this.heard = performance.now(); this.clock(d[0]);
    const o = this.info = { t: 1, x: p.x, y: p.y, z: p.z, hp: n(18, 0, 1), busy: !!(f & 16), range: !!(g & 1), safe: !!(g & 2), down: !!(g & 4), drive: !!(g & 8) && !!k, ride: !!(g & 24), in: !!(g & 32), car: k }; if (Math.abs(o.y) < 1 && !o.in && !o.range) this.gp = { x: p.x, z: p.z };
    this.buf.push({ t: d[0], p, yaw: n(4, -1e5, 1e5), pit: n(5, -1.5, 1.5), v: new V3(n(6, -25, 25), 0, n(8, -25, 25)), vy: n(7, -30, 30), f, cr: n(10, 0, 1), sp: n(11, 0, 1), ads: n(12, 0, 1), sl: n(13, 0, 1), dg: n(14, 0, 1), sx: n(15, -1, 1), sz: n(16, -1, 1), w: d[17], k }); if (this.buf.length > 40) this.buf.shift();
  },
  shotIn(d) { const it = ITEM[d[0]]; if (!it || !isGun(it)) return; const E = []; for (let i = 2; i + 3 < d.length && E.length < 8; i += 4) E.push([this.spot(d[i], d[i + 1], d[i + 2]), d[i + 3]]); this.at(d[1], () => this.fire(it, E)); },
  tossIn(d) { const it = d[8] && ITEM[d[8]], w = it && isGun(it) ? { ...this.arm(it) } : null, p = this.spot(d[1], d[2], d[3]), v = new V3(coNum(d[4], -50, 50), coNum(d[5], -50, 50), coNum(d[6], -50, 50)), t = coNum(d[7], 0, 4); this.at(d[0], () => { if (!this.near || G.nades.length > 14) return; const m = new THREE.Mesh(G.nadeG, G.nadeM); m.castShadow = true; if (w) { m.scale.setScalar(.8); this.fire(it, []); } else this.g.q.gun.throwT = .3; G.scene.add(m); G.nades.push({ m, p, v, t, hot: w || undefined, pal: 1 }); }); },
  markIn(d) { const m = Range.pool?.[d[1]], n = coNum(d[2], 0, 2000); if (!m) return; this.at(d[0], () => { if (!Range.on || Range.course || !m.live) return; m.hp -= n; if (d[3] || m.hp <= 0) { m.live = false; m.rest = 1.6; } Sound.play('stone', { vol: .4, pos: m.p, ref: 10, rate: 1.5 }); }); },
  // 横に動く的の位置を、どちらか片方の端末に合わせる
  phase(d) { if (this.host || !Range.on || Range.course) return; [4, 5].forEach((k, i) => { const m = Range.pool?.[k], v = coNum(d[i], 0, 1e7); if (m) m.mt = Math.abs((m.mt || 0) - v) > .5 ? v : lerp(m.mt || 0, v, .35); }); },
  arm(it) { const w = this.arms[it.id]; if (w) return w; const src = G.gun.model(it, 1); return this.arms[it.id] = { ...Hunter.weapon(it, 1, 1), item: it.id, kind: it.slot, src, m: { ...src, hand: { position: src.handRest.clone() } } }; },
  // 相手の発射。光、音、軌跡、着弾を、相手の銃口から出す
  fire(it, E) {
    const g = this.g, w = this.arm(it), A = Arms.of(w); if (!g.root.visible) return; const h = g.w === w.m && g.hold.visible && g.hold.children[0], a = new V3(); if (h) { h.updateWorldMatrix(true, false); a.copy(w.m.muzzle).applyMatrix4(h.matrixWorld); } else a.copy(g.q.player.p).setY(g.q.player.p.y + 1.35); g.q.gun.since = 0; g.q.gun.sz.v += w.back * 1.05; const c = A.c2;
    FX.flashLight(a, 14, .07, c); FX.glow.emit({ x: a.x, y: a.y, z: a.z, vx: 0, vy: 0, vz: 0, r: c[0], gC: c[1], b: c[2], a: 1, s0: w.flash * 2.4, s1: w.flash, life: .055, fin: 999 }); FX.pops.add(a, POP.flare, .9, .07, [2.2, 1.9, 1.5], { rot: 0 }); Sound.play(w.snd, { vol: .8, rev: .4, pos: a, ref: 9 });
    E.forEach(([e, k], i) => { const d = e.clone().sub(a), L = d.length(); if (L < .1) return; d.divideScalar(L); if (i < 1 || i % 3 === 0) Arms.tracer(w, a.clone(), e, i); if (k === 2) return FX.impact(e, d.negate(), 'wood', .5, true); if (k !== 1) return; const q = World.ray(a, d, L + .6); if (q && !q.b?.ref) { FX.impact(e, q.n, q.s, w.pellets ? .6 : 1, true); Arms.impact(w, e, q.n, i); FX.decal(e, q.n, w.pellets ? .09 : .13); } });
  },

  // ---- 1フレーム ----
  tick(dt) {
    if (!this.on) return; const now = performance.now(); if (now - this.sent > 62) this.post(false); if (this.sh) { netSend(this.A.sh, this.sh, this.user); this.sh = null; } if (this.host && Range.on && now > (this.phT || 0)) { this.phT = now + 1000; netSend(this.A.ph, [4, 5].map(k => coRnd(Range.pool[k].mt || 0, 1000)), this.user); }
    if (this.visit0 && this.info.t && G.state === 'play' && !G.fading) { this.visit0 = false; this.visit(); }
    const g = this.g, B = this.buf, I = this.info; if (!B.length || this.off === null) return; const T = now - this.off - this.D; while (B.length > 2 && B[1].t <= T) B.shift(); for (const q of this.todo.slice()) if (q.t <= T || q.t > T + 3000) { this.todo.splice(this.todo.indexOf(q), 1); q.f(); }
    const a = B[0], b = B[1] || a, far = a.p.distanceTo(b.p) > 12, k = b === a ? 0 : far ? 1 : clamp((T - a.t) / (b.t - a.t || 1), 0, 1), c = k > .5 ? b : a, Q = g.q, P = Q.player, late = clamp((T - b.t) / 1000, 0, .2), mix = f => lerp(a[f], b[f], k), turn = (p, q) => p + Math.atan2(Math.sin(q - p), Math.cos(q - p)) * k; P.p.copy(a.p).lerp(b.p, k); if (late && !(b.f & 16)) P.p.addScaledVector(b.v, late); P.v.copy(a.v).lerp(b.v, k); P.yaw = turn(a.yaw, b.yaw); P.pitch = mix('pit'); P.vy = mix('vy'); P.crouch = mix('cr'); P.sprint = mix('sp'); P.air = !!(c.f & 1); P.slide = c.sl; P.dodge = c.dg; P.sx = P.dx = c.sx; P.sz = P.dz = c.sz; P.dback = !!(c.f & 8); P.eye.copy(P.p).setY(P.p.y + lerp(1.65, 1.08, P.crouch)); P.hp = I.hp * 100;
    Q.safe = I.safe; Q.state = I.down ? 'dying' : 'play'; Q.deadT = I.down ? Q.deadT + dt : 0; Q.input.fire = !!(c.f & 2); Q.gun.ads = mix('ads'); Q.gun.reloading = c.f & 4 ? 1 : 0; Q.gun.swapTo = c.f & 32 ? 1 : null; Q.gun.cur = this.arm(ITEM[c.w]); const D = Math.hypot(P.p.x - G.player.p.x, P.p.z - G.player.p.z), here = this.near && D < 130, see = here && !I.ride; this.wheel(a, b, k, late, turn, here); if (see && !g.root.visible) g.reset(P.yaw + Math.PI); g.root.visible = see; if (see) g.tick(dt);
    this.label(P, now - this.heard > 2500 ? '通信が不安定' : c.f & 16 ? 'メニューを見ています' : I.down ? '倒れている' : D > 25 ? `${Math.round(D)}m` : '', here);
  },
  // 相手の車。止めてある車も、そばにいれば見える
  wheel(a, b, k, late, turn, here) {
    const q = b.k || a.k; if (!q || !here) { if (this.car) this.car.g.visible = false; return; } const p = a.k || q, c = this.car ||= {}; if (c.kind !== q.kind) { if (c.g) G.scene.remove(c.g); c.kind = q.kind; c.g = Car.make(q.kind, CARS[q.kind].col); G.scene.add(c.g); } const o = Math.hypot(p.x - q.x, p.z - q.z) > 12 ? q : p; c.yaw = turn(o.yaw, q.yaw); c.v = lerp(o.v, q.v, k); c.x = lerp(o.x, q.x, k) - Math.sin(c.yaw) * c.v * late; c.z = lerp(o.z, q.z, k) - Math.cos(c.yaw) * c.v * late; c.y = q.y; c.g.visible = true; c.g.position.set(c.x, c.y, c.z); c.g.rotation.set(0, c.yaw, 0);
  },
  label(P, note, here) {
    const C = G.camera, v = (this.v ||= new V3()).set(P.p.x, P.p.y + (this.info.ride ? 2.4 : lerp(2.12, 1.6, Math.max(P.crouch, P.slide ? 1 : 0))), P.p.z), D = C.position.distanceTo(v); v.project(C); const e = this.plate, on = here && Math.abs(P.p.y - G.player.p.y) < 7 && !(G.rider === PalRide) && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.2; e.hidden = !on; if (!on) return; if (note !== this.ps) { this.ps = note; e.lastChild.textContent = note; e.lastChild.hidden = !note; }
    const h = this.info.safe || Range.on ? -1 : Math.round(this.info.hp * 50); if (h !== this.hs) { this.hs = h; const s = e.querySelector('s'); s.hidden = h < 0; s.firstChild.style.transform = `scaleX(${Math.max(0, h) / 50})`; s.classList.toggle('low', h < 18); }
    e.style.transform = `translate(${((v.x + 1) / 2 * G.W).toFixed(1)}px,${Math.max(54, (1 - v.y) / 2 * G.H).toFixed(1)}px) translate(-50%,-100%) scale(${clamp(1.12 - D / 45, .72, 1).toFixed(3)})`;
  },
  // 小さな地図。離れているときは、ふちに方向だけを出す
  radar(c) { if (!this.near) return; const p = this.g.q.player.p, P = G.player.p, dx = p.x - P.x, dz = p.z - P.z, m = Math.min(1, 19 / (Math.hypot(dx, dz) || 1)); c.fillStyle = CARDCOL[this.card.c]; c.beginPath(); c.arc(P.x + dx * m, P.z + dz * m, 1.5, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = .4; c.stroke(); },
  goal() { return this.on ? `${this.card.n}と2人` : this.st === 'wait' ? `番号 ${this.code} で待機` : ''; },

  // ---- 部屋の画面。射撃場の受付の「友達と」と、LINK≡ のメッセージの「いっしょに遊ぶ」に出る ----
  show() { if (G.state === 'range' && Range.tab === 'pal') Range.draw(); Pals.draw(); },
  html() {
    const e = this.msg ? `<p class="cmsg" role="status">${this.msg}</p>` : '', back = Range.on ? '射撃場へ戻る' : '街へ戻る'; if (this.on) return `<div class="cbig"><small>${this.host ? 'あなたの街で、いっしょに遊んでいます' : `${this.card.n}の街で、いっしょに遊んでいます`}</small><div class="ccard">${Card.view(this.card)}</div><p>${this.ping ? `通信の往復 <i class="num">${this.ping}</i> ミリ秒。` : ''}街歩き、車、依頼、ボス戦、射撃場の自由練習を2人で遊べます。賞金と持ち物は、それぞれのものです。</p><div class="row"><button class="go" data-co="visit">${this.card.n}のそばへ行く</button><button data-co="back">${back}</button><button data-co="out">部屋を出る</button></div></div>`;
    if (this.st === 'wait') return `<div class="cbig"><small>${this.made ? 'この番号を友達に伝えてください' : 'この番号の部屋につないでいます'}</small><b class="num ccode">${this.code.slice(0, 3)} ${this.code.slice(3)}</b><p>${this.made ? '友達が同じ番号を入れると、あなたの街に来ます。待っている間も遊べます。' : '部屋を作った人の街に入ります。'}</p>${e}<div class="row"><button class="go" data-co="back">遊びながら待つ</button><button data-co="out">やめる</button></div></div>${Diag.html()}`;
    const F = Pals.s.fr.filter(f => Pals.online(f.c)).slice(0, 3); return `<div class="cbig"><small>部屋を作る</small><p>番号を友達に伝えると、あなたの街に来て、2人で遊べます。お金はかかりません。</p><button class="go" data-co="make">部屋を作る</button>${F.map(f => `<button data-cf="${f.c}">${Pals.card(f).n}を誘う</button>`).join('')}${e}<p class="fine">相手とは端末どうしで直接つながり、IP アドレス（回線の番号）が伝わります。知っている人とだけ遊んでください。</p></div>
      <div class="cbig"><small>番号で入る</small><b class="num ccode">${(this.pad + '······').slice(0, 6).replace(/^(.{3})/, '$1 ')}</b><div class="ckeys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '消す', '0', '入る'].map(k => `<button data-ck="${k}" class="${k === '入る' ? 'go' : ''}" ${k === '入る' && this.pad.length < 6 ? 'disabled' : ''}>${k}</button>`).join('')}</div></div>`;
  },
  page(b) { const h = this.html(); if (b._h === h && b.firstElementChild?.classList.contains('cbig')) return; b._h = h; b.innerHTML = h; },
  back() { G.state === 'range' ? Home.back() : Link.close(); },
  click(d) {
    if (d.ck) { if (d.ck === '入る') { if (this.pad.length === 6) this.go(this.pad); return true; } this.pad = d.ck === '消す' ? this.pad.slice(0, -1) : (this.pad + d.ck).slice(0, 6); this.show(); return true; } if (d.cf) { const f = Pals.of(d.cf); if (f) Pals.invite(f); return true; }
    if (!d.co) return false; if (d.co === 'make') this.go(Net.id(6, '0123456789'), true); if (d.co === 'out') { this.msg = ''; this.leave(); } if (d.co === 'back') this.back(); if (d.co === 'copy') Diag.copy(); if (d.co === 'visit') { this.visit0 = true; this.back(); } return true;
  },
};

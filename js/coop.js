// 友達と射撃場：6けたの番号の部屋に2人で入り、動き、射撃、的を端末どうしで伝えあう。相手の頭の上に名札を出す
// 銃の威力や記録は各自のもの。相手から届いた値は、範囲と種類を確かめてから使う
const coNum = (v, a, b) => Number.isFinite(v) ? clamp(v, a, b) : 0, coRnd = (v, k = 100) => Math.round(v * k) / k;
// 主人公の動きの仕組み（Walker）に、相手の動きと銃を渡して動かす
class Guest extends Walker {
  constructor() {
    super(); this.far = true; this.q = { player: { p: new V3(), v: new V3(), eye: new V3(), yaw: 0, pitch: 0, hp: 100, crouch: 0, sprint: 0, vy: 0, air: false, slide: 0, dodge: 0, sx: 0, sz: 0, dx: 0, dz: 0, lift: 0, climb: null }, gun: { cur: null, ads: 0, since: 9, reloading: 0, throwT: 0, curP: 0, sz: new Spring(260, 21), swapTo: null, draw: 0 }, input: { fire: false }, safe: false, state: 'play', deadT: 0 };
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
  st: 'off', code: '', msg: '', pad: '', seat: null, user: null, card: null, g: null, D: 110, buf: [], todo: [], arms: {}, sent: 0, sh: null,
  init() { this.plate = document.createElement('div'); this.plate.id = 'plate'; this.plate.hidden = true; $('hud').prepend(this.plate); setInterval(() => this.beat(), 400); },
  get on() { return this.st === 'on'; },
  // ---- 部屋 ----
  // 街のどこからでも、射撃場へ行って部屋に入る
  go(code) {
    if (Link.deny()) return false; if (Range.on) { this.join(code); Home.street = false; Roam.back(); return true; } if (!Roam.on || Roam.locked() || Roam.job?.limit || G.fading) { Link.say(Roam.job?.limit ? '急ぎの仕事を終えてから行けます。' : 'いまは射撃場へ行けません。'); Sound.play('dry', { vol: .4 }); return false; }
    Home.street = false; Roam.back(); Range.enter(() => this.join(code)); return true;
  },
  join(code) {
    this.leave(true); this.code = code; this.st = 'wait'; this.msg = ''; this.pad = ''; this.key = Math.random(); this.t0 = performance.now();
    this.seat = new Seat('r:' + code, { fail: c => { if (this.st !== 'wait') return; this.msg = { lib: 'オンラインの準備ができませんでした。通信環境を確かめてください。自動でもう一度試します。', 'relay-failed': '中継所につながりませんでした。通信環境を確かめてください。', 'peer-connect-failed': '相手は見つかりましたが、回線の組み合わせが合わずつながりません。どちらかが Wi-Fi に替えると、つながることがあります。' }[c] || ''; this.show(); }, reset: () => this.gone(), set: r => {
      const A = this.A = {}; for (const k of ['hi', 'mv', 'sh', 'nd', 'tg', 'ph', 'no']) A[k] = r.makeAction(k); r.onUserJoin(({ userId }) => { if (this.busy(userId)) return netSend(A.no, 1, userId); netSend(A.hi, this.me(), userId); }); r.onUserLeave(({ userId }) => { if (userId === this.user) { const n = this.card.n; this.gone(); G.feed(`${n}が射撃場を出た`); } });
      A.no.onMessage((d, { userId }) => { if (this.st === 'wait') { this.leave(); this.msg = 'その部屋は、もう2人そろっています。'; this.show(); } }); A.hi.onMessage((d, { userId }) => this.met(d, userId)); const by = f => (d, { userId }) => { if (userId === this.user && Array.isArray(d)) f.call(this, d); }; A.mv.onMessage(by(this.moved)); A.sh.onMessage(by(this.shotIn)); A.nd.onMessage(by(this.tossIn)); A.tg.onMessage(by(this.markIn)); A.ph.onMessage(by(this.phase));
    } }); this.show(); Pals.tellAll();
  },
  busy(u) { return this.on && this.user !== u && performance.now() - this.heard < 4000; },
  me() { return { v: NETV, card: Card.mine(), k: this.key }; }, hello() { if (this.on) netSend(this.A.hi, this.me(), this.user); },
  met(d, u) {
    if (!d || this.busy(u)) return; if (d.v !== NETV) { this.msg = 'ゲームの版が違います。2人とも読み込み直してください。'; return this.show(); } const first = !this.on || this.user !== u; this.card = Card.read(d.card); this.key2 = coNum(d.k, 0, 1); if (!this.g || this.g.skin !== this.card.k) this.body(this.card.k); this.plate.innerHTML = `${Card.view(this.card)}<em></em>`; this.ps = null; if (!first) return this.show();
    this.user = u; this.st = 'on'; this.msg = ''; this.heard = performance.now(); this.off = null; this.buf = []; this.todo = []; this.ping = 0; if (Range.on) Range.free(); this.pingT = 0; { const p = G.player.p; if (Range.on && this.key < this.key2 && Math.hypot(p.x - Range.X, p.z - Range.S + 1.6) < 1) p.x += 1.9; } /* 入口で2人が重ならないように、片方がよける */ G.banner(this.card.n, '射撃場に入った'); Sound.play('chime', { vol: .5 }); this.show(); Pals.tellAll();
  },
  body(id) { const o = this.g; if (o) { G.scene.remove(o.root); o.guns = {}; o.hold.clear(); Skin.free(o.root); } this.g = Guest.make(id); this.g.root.visible = false; G.scene.add(this.g.root); },
  // 相手がいなくなった。部屋には残って待つ
  gone() { this.user = null; if (this.g) this.g.root.visible = false; this.plate.hidden = true; this.buf = []; this.todo = []; if (this.on) { this.st = 'wait'; this.t0 = performance.now(); this.show(); Pals.tellAll(); } },
  leave(quiet) { const s = this.seat; if (!s) return; this.seat = null; this.st = 'off'; s.leave(); this.gone(); this.code = ''; this.A = null; Pals.tellAll(); if (!quiet) this.show(); },

  // ---- 送る ----
  // 1秒に15回。画面を開いて止まっている間は、止まっていることだけをゆっくり伝える
  post(busy) {
    const P = G.player, g = G.gun, now = performance.now(), w = Range.gun(g.cur.id).id; this.sent = now; const f = (P.air ? 1 : 0) | (G.input.fire ? 2 : 0) | (g.reloading ? 4 : 0) | (P.dback ? 8 : 0) | (busy ? 16 : 0) | (g.swapTo ? 32 : 0), S = P.slide ? [P.sx, P.sz] : [P.dx || 0, P.dz || 0];
    netSend(this.A.mv, [Math.round(now), coRnd(P.p.x), coRnd(P.p.y - P.lift), coRnd(P.p.z), coRnd(P.yaw, 1000), coRnd(P.pitch, 1000), busy ? 0 : coRnd(P.v.x), busy ? 0 : coRnd(P.vy), busy ? 0 : coRnd(P.v.z), f, coRnd(P.crouch), coRnd(P.sprint), coRnd(g.ads), coRnd(P.slide), coRnd(P.dodge || 0), coRnd(S[0]), coRnd(S[1]), w], this.user);
  },
  beat() { if (!this.on) { if (this.st === 'wait' && !this.msg && performance.now() - this.t0 > 25000) { this.msg = 'まだつながりません。番号が同じか、2人とも射撃場にいるかを確かめてください。'; this.show(); } return; } const now = performance.now(); if (now - this.heard > 25000) { const n = this.card.n; G.feed(`${n}との通信が切れた`); return this.seat.again(); } if (Range.on && now - this.sent > 350) this.post(true); if (now > this.pingT) { this.pingT = now + 4000; const u = this.user; this.seat.room?.ping(u).then(v => { if (this.user === u) { this.ping = v | 0; if (G.state === 'range') this.show(); } }, () => {}); } },
  shot(w, e, i, k) { if (!this.on) return; if (!i || !this.sh) this.sh = [Range.gun(w.id).id, Math.round(performance.now())]; if (this.sh.length < 34) this.sh.push(coRnd(e.x), coRnd(e.y), coRnd(e.z), k); },
  toss(n) { if (!this.on) return; netSend(this.A.nd, [Math.round(performance.now()), ...[n.p.x, n.p.y, n.p.z, n.v.x, n.v.y, n.v.z].map(v => coRnd(v)), n.t, n.hot ? Range.gun(n.hot.id).id : ''], this.user); },
  mark(m, n, dead) { if (this.on) netSend(this.A.tg, [Math.round(performance.now()), Range.pool.indexOf(m), coRnd(n), dead ? 1 : 0], this.user); },

  // ---- 受けとる ----
  // 相手の時計とのずれを、いちばん早く届いた便を手がかりに決める
  clock(t) { const o = performance.now() - t; this.off = this.off === null || Math.abs(o - this.off) > 3000 ? o : Math.min(this.off + .4, o); },
  at(t, f) { if (this.todo.length < 60) this.todo.push({ t: coNum(t, 0, 1e12), f }); },
  spot(x, y, z) { return new V3(coNum(x, Range.X - 9, Range.X + 9), coNum(y, Range.Y - 1, Range.Y + 6), coNum(z, Range.N - 1, Range.S + 1)); },
  moved(d) { if (!Number.isFinite(d[0]) || !isGun(ITEM[d[17]] || {})) return; const n = (i, a, b) => coNum(d[i], a, b); this.heard = performance.now(); this.clock(d[0]); this.buf.push({ t: d[0], p: this.spot(d[1], d[2], d[3]), yaw: n(4, -1e5, 1e5), pit: n(5, -1.5, 1.5), v: new V3(n(6, -25, 25), 0, n(8, -25, 25)), vy: n(7, -30, 30), f: d[9] & 63, cr: n(10, 0, 1), sp: n(11, 0, 1), ads: n(12, 0, 1), sl: n(13, 0, 1), dg: n(14, 0, 1), sx: n(15, -1, 1), sz: n(16, -1, 1), w: d[17] }); if (this.buf.length > 40) this.buf.shift(); },
  shotIn(d) { const it = ITEM[d[0]]; if (!it || !isGun(it)) return; const E = []; for (let i = 2; i + 3 < d.length && E.length < 8; i += 4) E.push([this.spot(d[i], d[i + 1], d[i + 2]), d[i + 3]]); this.at(d[1], () => this.fire(it, E)); },
  tossIn(d) { const it = d[8] && ITEM[d[8]], w = it && isGun(it) ? { ...this.arm(it) } : null, p = this.spot(d[1], d[2], d[3]), v = new V3(coNum(d[4], -50, 50), coNum(d[5], -50, 50), coNum(d[6], -50, 50)), t = coNum(d[7], 0, 4); this.at(d[0], () => { if (G.nades.length > 14) return; const m = new THREE.Mesh(G.nadeG, G.nadeM); m.castShadow = true; if (w) { m.scale.setScalar(.8); this.fire(it, []); } else this.g.q.gun.throwT = .3; G.scene.add(m); G.nades.push({ m, p, v, t, hot: w || undefined, pal: 1 }); }); },
  markIn(d) { const m = Range.pool?.[d[1]], n = coNum(d[2], 0, 2000); if (!m) return; this.at(d[0], () => { if (Range.course || !m.live) return; m.hp -= n; if (d[3] || m.hp <= 0) { m.live = false; m.rest = 1.6; } Sound.play('stone', { vol: .4, pos: m.p, ref: 10, rate: 1.5 }); }); },
  // 横に動く的の位置を、どちらか片方の端末に合わせる
  phase(d) { if (this.key >= this.key2 || Range.course) return; [4, 5].forEach((k, i) => { const m = Range.pool?.[k], v = coNum(d[i], 0, 1e7); if (m) m.mt = Math.abs((m.mt || 0) - v) > .5 ? v : lerp(m.mt || 0, v, .35); }); },
  arm(it) { const w = this.arms[it.id]; if (w) return w; const src = G.gun.model(it); return this.arms[it.id] = { ...Hunter.weapon(it, 1), item: it.id, kind: it.slot, src, m: { ...src, hand: { position: src.handRest.clone() } } }; },
  // 相手の発射。光、音、軌跡、着弾を、相手の銃口から出す
  fire(it, E) {
    const g = this.g, w = this.arm(it), A = Arms.of(w); if (!g.root.visible) return; const h = g.w === w.m && g.hold.visible && g.hold.children[0], a = new V3(); if (h) { h.updateWorldMatrix(true, false); a.copy(w.m.muzzle).applyMatrix4(h.matrixWorld); } else a.copy(g.q.player.p).setY(g.q.player.p.y + 1.35); g.q.gun.since = 0; g.q.gun.sz.v += w.back * 1.05; const c = A.c2;
    FX.flashLight(a, 14, .07, c); FX.glow.emit({ x: a.x, y: a.y, z: a.z, vx: 0, vy: 0, vz: 0, r: c[0], gC: c[1], b: c[2], a: 1, s0: w.flash * 2.4, s1: w.flash, life: .055, fin: 999 }); FX.pops.add(a, POP.flare, .9, .07, [2.2, 1.9, 1.5], { rot: 0 }); Sound.play(w.snd, { vol: .8, rev: .4, pos: a, ref: 9 });
    E.forEach(([e, k], i) => { const d = e.clone().sub(a), L = d.length(); if (L < .1) return; d.divideScalar(L); if (i < 1 || i % 3 === 0) Arms.tracer(w, a.clone(), e, i); if (k === 2) return FX.impact(e, d.negate(), 'wood', .5, true); if (k !== 1) return; const q = World.ray(a, d, L + .6); if (q && !q.b?.ref) { FX.impact(e, q.n, q.s, w.pellets ? .6 : 1, true); Arms.impact(w, e, q.n, i); FX.decal(e, q.n, w.pellets ? .09 : .13); } });
  },

  // ---- 1フレーム ----
  tick(dt) {
    if (!this.on) return; const now = performance.now(); if (now - this.sent > 62) this.post(false); if (this.sh) { netSend(this.A.sh, this.sh, this.user); this.sh = null; } if (this.key >= this.key2 && now > (this.phT || 0)) { this.phT = now + 1000; netSend(this.A.ph, [4, 5].map(k => coRnd(Range.pool[k].mt || 0, 1000)), this.user); }
    const g = this.g, B = this.buf; if (!B.length || this.off === null) return; const T = now - this.off - this.D; while (B.length > 2 && B[1].t <= T) B.shift(); for (const q of this.todo.slice()) if (q.t <= T || q.t > T + 3000) { this.todo.splice(this.todo.indexOf(q), 1); q.f(); }
    const a = B[0], b = B[1] || a, k = b === a ? 0 : clamp((T - a.t) / (b.t - a.t || 1), 0, 1), c = k > .5 ? b : a, Q = g.q, P = Q.player, late = clamp((T - b.t) / 1000, 0, .2), mix = f => lerp(a[f], b[f], k); P.p.copy(a.p).lerp(b.p, k); if (late && !(b.f & 16)) P.p.addScaledVector(b.v, late); P.v.copy(a.v).lerp(b.v, k); P.yaw = a.yaw + Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw)) * k; P.pitch = mix('pit'); P.vy = mix('vy'); P.crouch = mix('cr'); P.sprint = mix('sp'); P.air = !!(c.f & 1); P.slide = c.sl; P.dodge = c.dg; P.sx = P.dx = c.sx; P.sz = P.dz = c.sz; P.dback = !!(c.f & 8); P.eye.copy(P.p).setY(P.p.y + 1.65);
    Q.input.fire = !!(c.f & 2); Q.gun.ads = mix('ads'); Q.gun.reloading = c.f & 4 ? 1 : 0; Q.gun.swapTo = c.f & 32 ? 1 : null; Q.gun.cur = this.arm(ITEM[c.w]); if (!g.root.visible) { g.root.visible = true; g.reset(P.yaw + Math.PI); } g.tick(dt); this.label(P, now - this.heard > 2500 ? '通信が不安定' : c.f & 16 ? 'メニューを見ています' : '');
  },
  label(P, note) {
    const C = G.camera, v = (this.v ||= new V3()).set(P.p.x, P.p.y + lerp(2.12, 1.6, Math.max(P.crouch, P.slide ? 1 : 0)), P.p.z), D = C.position.distanceTo(v); v.project(C); const e = this.plate, on = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.2; e.hidden = !on; if (!on) return; if (note !== this.ps) { this.ps = note; e.lastChild.textContent = note; e.lastChild.hidden = !note; }
    e.style.transform = `translate(${((v.x + 1) / 2 * G.W).toFixed(1)}px,${Math.max(54, (1 - v.y) / 2 * G.H).toFixed(1)}px) translate(-50%,-100%) scale(${clamp(1.12 - D / 45, .72, 1).toFixed(3)})`;
  },
  radar(c) { if (!this.on || !this.g?.root.visible) return; const p = this.g.q.player.p; c.fillStyle = CARDCOL[this.card.c]; c.beginPath(); c.arc(p.x, p.z, 1.3, 0, 7); c.fill(); },
  goal() { return this.on ? `${this.card.n}と2人` : this.st === 'wait' ? `番号 ${this.code} で待機` : ''; },

  // ---- 受付の「友達と」 ----
  show() { if (G.state === 'range' && Range.tab === 'pal') Range.draw(); Pals.draw(); },
  page(b) {
    const e = this.msg ? `<p class="cmsg" role="status">${this.msg}</p>` : ''; if (this.on) { b.innerHTML = `<div class="cbig"><small>つながっています</small><div class="ccard">${Card.view(this.card)}</div><p>${this.ping ? `通信の往復 <i class="num">${this.ping}</i> ミリ秒。` : ''}相手の動き、射撃、自由練習の的がつながります。種目は、部屋を出ると遊べます。</p><div class="row"><button class="go" data-co="back">射撃場へ戻る</button><button data-co="out">部屋を出る</button></div></div>`; return; }
    if (this.st === 'wait') { b.innerHTML = `<div class="cbig"><small>この番号を友達に伝えてください</small><b class="num ccode">${this.code.slice(0, 3)} ${this.code.slice(3)}</b><p>友達も射撃場に来て、「友達と」で同じ番号を入れると入れます。待っている間も撃てます。</p>${e}<div class="row"><button class="go" data-co="back">撃ちながら待つ</button><button data-co="out">やめる</button></div></div>`; return; }
    const F = Pals.s.fr.filter(f => Pals.online(f.c)).slice(0, 3); b.innerHTML = `<div class="cbig"><small>部屋を作る</small><p>番号を友達に伝えて、2人で撃てます。お金はかかりません。</p><button class="go" data-co="make">部屋を作る</button>${F.map(f => `<button data-cf="${f.c}">${Pals.card(f).n}を誘う</button>`).join('')}${e}<p class="fine">相手とは端末どうしで直接つながり、IP アドレス（回線の番号）が伝わります。知っている人とだけ遊んでください。</p></div>
      <div class="cbig"><small>番号で入る</small><b class="num ccode">${(this.pad + '······').slice(0, 6).replace(/^(.{3})/, '$1 ')}</b><div class="ckeys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '消す', '0', '入る'].map(k => `<button data-ck="${k}" class="${k === '入る' ? 'go' : ''}" ${k === '入る' && this.pad.length < 6 ? 'disabled' : ''}>${k}</button>`).join('')}</div></div>`;
  },
  click(d) {
    if (d.ck) { if (d.ck === '入る') { if (this.pad.length === 6) this.join(this.pad); return true; } this.pad = d.ck === '消す' ? this.pad.slice(0, -1) : (this.pad + d.ck).slice(0, 6); Range.draw(); return true; } if (d.cf) { const f = Pals.of(d.cf); if (f) Pals.invite(f); return true; }
    if (!d.co) return false; if (d.co === 'make') this.join(Net.id(6, '0123456789')); if (d.co === 'out') { this.msg = ''; this.leave(); } if (d.co === 'back') Home.back(); return true;
  },
};

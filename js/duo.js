// 友達と街、依頼、ボス戦：部屋を作った人（親）の街に、ほかの人（子）が2人まで入る
// 時間、天気、車、敵、依頼の進行は親の端末で動かし、子の端末はそれを写す。体力、弾、賞金、持ち物、物語の進み具合は各自のもの
// 子が撃った分は親へ送って敵の体力を減らし、敵が子を狙った分は子へ送って、子の端末で防御や回避を計算する
const DUOPO = ['up', 'hit', 'open', 'low', 'spin', 'crouch', 'howl'], DUOPART = ['body', 'head', 'leg', 'shield'], DUOW = ['clear', 'rain', 'fog'], DUOST = ['go', 'on', 'meet', 'end'];
const FALL = { max: 3, cut: .15 }; // 一緒に受けた依頼で、倒れるとホームへ戻る回数と、1回ごとに減る報酬の割合
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const Duo = {
  real: null, by: 0, cast: 0, hits: [], q: [], asked: null, stash: null, no: 0, tEn: 0, tSt: 0, tCr: 0, cars0: null, last: null, down: 0,
  tgt: null, get host() { return Coop.on && Coop.host; }, get guest() { return Coop.on && !Coop.host; },
  // 射撃場の中では、G.enemies が的に入れ替わっている
  foes() { return Range.on ? Range.foes : G.enemies; },
  // 親からは全員へ、子からは親へ送る。m: 1人にだけ送るとき
  send(k, d, m) { if (!Coop.on) return; m || !this.host ? Coop.to(m || Coop.hm, k, d) : Coop.cast(k, d); },

  // ---- だれを相手にするか ----
  get me() { return this.real || G.player; },
  // いま一緒に戦える相手。メニュー中、乗り物、射撃場、集会所、倒れている間は入らない
  pals() { return Coop.place ? [] : Coop.here.filter(m => Math.abs(m.info.y) < 9 && !m.info.busy && !m.info.ride && m.info.hp > 0); },
  // その場所にいちばん近い相手
  close(q, L = this.pals()) { const D = m => Math.hypot(m.P.p.x - q.x, m.P.p.z - q.z); return L.reduce((a, b) => !a || D(b) < D(a) ? b : a, null); },
  more(n) { const k = this.host ? this.pals().length : 0; return 1 + (n - 1) * (k > 1 ? 1.75 : k); }, // 2人、3人のときは、大物の体力を増やす
  // その場所にいちばん近い人の位置
  who(q) { const a = this.me, b = this.host && this.close(q)?.P; if (!b) return a.p; if (!(a.hp > 0)) return b.p; return Math.hypot(b.p.x - q.x, b.p.z - q.z) < Math.hypot(a.p.x - q.x, a.p.z - q.z) ? b.p : a.p; },
  dist(q) { const p = this.who(q); return Math.hypot(p.x - q.x, p.z - q.z); },
  // 敵が相手を狙っている間だけ、主人公を相手の体に入れ替えて動かす
  as(m, f) { const r = G.player, w = G.moveAmt, p = m.P; this.real = r; this.tgt = m; G.player = p; G.moveAmt = Math.hypot(p.v.x, p.v.z) / 4.1; try { return f(); } finally { G.player = r; G.moveAmt = w; this.real = this.tgt = null; } },
  // 自分と相手の全員に、当たったかどうかを調べる
  each(f) { const k = this.real, t = this.tgt, p = G.player; this.real = this.tgt = null; if (k) G.player = k; try { f(G.player, (n, o) => G.hurt(n, o), 0); if (this.host) for (const m of this.pals()) f(m.P, (n, o) => this.hit(n, o, m), m.no); } finally { this.real = k; this.tgt = t; G.player = p; } },
  hit(n, from, m = this.tgt) { this.send('hu', [coRnd(n), coRnd(from.x), coRnd(from.z)], m); },

  // ---- 始まりと終わり ----
  begin() {
    Heat.reset(); this.hits = []; this.last = null; this.cars0 = null; Buddy.hide(); Quarrel.stop(); if (this.host) { this.tSt = this.tEn = 0; return; }
    if (Roam.job) { this.stash = Hunter.s.job; Roam.drop(); if (this.stash) G.feed('受けていた仕事は、部屋を出ると再開できる'); } Offer.hide(); this.wipe();
  },
  end() {
    if (this.out && !Roam.job.mir) Roam.drop(); Pair.alone(); this.bench = 0; setTimeout(() => this.lives()); if (this.last !== null) Heat.reset(); this.asked = null; this.hits = []; this.down = 0; if (G.rider === PalRide) PalRide.leave(); if (this.last === null && !this.stash) return; this.last = null; this.wipe(); if (Roam.job?.mir) Roam.drop(); Env.wleft = Math.min(Env.wleft, 60); if (this.cars0) { this.cars0 = null; Traffic.fill(); }
    const o = this.stash; this.stash = null; if (o && Roam.on && !Roam.job) { Hunter.s.job = o; Roam.resume(o); if (Roam.job) G.feed('受けていた仕事に戻った'); }
  },
  // 部屋に人が加わった、抜けた。残った人で足りなければ、人数の要る依頼は失敗にする
  plus() { this.tSt = this.tEn = 0; }, minus() { this.short(); this.tSt = 0; },
  wipe() { Arena.clear(); Haz.clear(); for (const t of TURF) t.live = false; for (const e of this.foes() || []) { e.alive = false; e.root.visible = false; e.job = false; e.net = null; if (e.tip) e.tip.visible = false; } },

  // ---- 親：敵を動かす ----
  think(e, dt, w) {
    if (e.mark || e.war) return e.update(dt, w); if (this.guest) return e.titan ? this.moveT(e, dt) : this.move(e, dt); const L = this.host && e.alive ? this.pals() : []; if (!L.length) { e.duo = 0; return e.update(dt, w); }
    // 狙う相手は、近い人を選ぶ。少しの差では替えない。大型は、技の合間にだけ替える
    const a = G.player, up = a.hp > 0, C = [...(up && !G.rider ? [[0, a]] : []), ...L.map(m => [m.no, m.P])].map(([n, p]) => [n, Math.hypot(p.p.x - e.p.x, p.p.z - e.p.z)]).sort((p, q) => p[1] - q[1]), now = C.find(q => q[0] === e.duo); if (!now) e.duoT = 0;
    if ((e.duoT = (e.duoT || 0) - dt) < 0 && (!now || !e.titan || (!e.seq.length && !e.dsh && !e.leap && !(e.busy > 0)))) { e.duoT = e.titan ? 5 : 1.2; if (e.titan) e.duo = (C.length < 2 || Math.random() < .55 ? C[0] : pick(C.slice(1)))[0]; else if (!now || C[0][1] < now[1] - 5) e.duo = C[0][0]; }
    const m = e.duo && L.find(m => m.no === e.duo); m ? this.as(m, () => e.update(dt, w)) : e.update(dt, w);
  },
  tick(dt) {
    if (!Coop.on || !Roam.on) return; this.lives(); this.wait(dt); const now = performance.now(); if (this.hits.length) { this.send('ht', this.hits); this.hits = []; } if (!this.host) return; if (this.q.length) { this.send('fx', this.q); this.q = []; }
    if (now > this.tSt) { this.tSt = now + 250; this.status(); } if (now > this.tEn && !Coop.place) { this.tEn = now + 80; this.snap(); } if (now > this.tCr) { this.tCr = now + 200; if (!Coop.place) for (const m of Coop.here) { const L = [], p = m.info; for (const c of Traffic.cars) if (c.on && Math.hypot(c.x - p.x, c.z - p.z) < 150) L.push(c.i, coRnd(c.x), coRnd(c.z), coRnd(c.yaw), coRnd(c.v)); this.send('cr', L, m); } }
  },
  snap() {
    const L = []; G.enemies.forEach((e, i) => { if (e.titan || e.war || e.mark || !e.root.visible) return; const f = (e.alive ? 1 : 0) | (e.calm ? 2 : 0) | (e.see ? 4 : 0) | (e.aim > .5 ? 8 : 0) | (e.job ? 16 : 0) | (e.goal ? 32 : 0) | (e.flee ? 64 : 0) | (e.crT ? 256 : 0) | (e.veil ? 512 : 0); L.push([i, e.gen || 0, e.boss ? 'b' + e.boss.geo : e.T.id, f, coRnd(e.p.x), coRnd(e.p.z), coRnd(e.yaw), Math.round(e.hp), Math.round(e.maxHp || e.hp), Math.round(e.shp), coRnd(e.aimP), coRnd(e.chg || 0), e.base ?? 0, e.duo || 0, coRnd(e.hop || 0)]); });
    if (L.length || this.any) this.send('en', L); this.any = L.length; const t = Titan.now; if (t?.root.visible) this.send('ti', [t.titan, t.gen || 0, t.alive ? 1 : 0, coRnd(t.p.x), coRnd(t.y), coRnd(t.p.z), coRnd(t.alt), coRnd(t.yaw), Math.round(t.hp), Math.round(t.maxHp), coRnd(t.stag), coRnd(t.downT), t.phs, coRnd(t.walk), coRnd(t.look), t.state === 'enter' ? 1 : 0, t.whirl > 0 ? 1 : 0, ...DUOPO.map(k => coRnd(t.po2[k])), coRnd(t.po.hit)]);
  },
  status() { const j = Roam.job; this.send('st', { c: Coop.place ? 0 : 1, m: coRnd(Life.s.min), w: DUOW.indexOf(Env.weather), g: TURF.map(t => t.live ? 1 : 0), j: j ? this.pack(j) : null, h: Heat.pack(), v: Street.pack(), u: [[Coop.key, 0], ...Coop.L.map(m => [m.key, m.no])], l: Hall.pack(), q: Muster.pack() }); },
  pack(j) {
    j.duo ||= ++this.no; const n = v => Number.isFinite(v) ? coRnd(v) : undefined, o = { id: j.duo, k: j.kind, d: j.d.id, t: j.title, f: j.boss?.name, st: j.stage, pr: j.pre, tt: j.tt, sg: j.saga }; for (const k of this.NUM) o[k] = n(j[k]); if (j.to) o.to = [n(j.to.x), n(j.to.z)]; if (j.at) o.at = [n(j.at.x), n(j.at.z)]; if (j.bk) o.bk = j.bk.id; if (j.nm) { o.nm = j.nm; o.ni = j.id; } if (j.kind === 'defuse' && j.pts) o.p = j.pts.map(q => [n(q.x), n(q.z), q.ok ? 1 : 0, n(q.k || 0)]); if (j.kind === 'probe' && j.stage === 'on') o.c = (Roam.clue || []).map(q => [n(q.x), n(q.z), q.m.visible ? 1 : 0]);
    const p = j.p; if (p && ['escort', 'probe', 'rescue'].includes(j.kind) && j.stage !== 'go') o.a = [p.id || '', n(p.p.x), n(p.p.z), n(p.yaw), n(p.crouch), p.post === 'fear' ? 1 : 0, p.mute ? 1 : 0]; if (Pair.is(j)) o.e = Pair.pack(j); if (j.outs?.length) o.ot = j.outs; return o;
  },
  NUM: ['x', 'z', 'lv', 'hard', 'reward', 'face', 'left', 'gauge', 'hp', 'got', 'need', 'time', 'limit', 'trap', 'up', 'live', 'burst', 'amb', 'ok', 'gap', 'yaw', 'bag', 'pl'],
  // 依頼を進める。親の画面に出た知らせは、子にも出す
  work(dt) { const j = Roam.job; if (Coop.on && j.stage !== 'go' && !j.rule) { j.rule = 1; if (!j.falls) G.feed(`${FALL.max}回倒れるとホームへ。1回ごとに報酬 -${FALL.cut * 100}%`); } if (this.guest) return this.show(j, dt); if (this.host && j.stage === 'go' && performance.now() < Muster.rest) return; this.cast = this.host ? 1 : 0; try { Roam.work(dt); } finally { this.cast = 0; } },
  tell(k, a, b) { if (this.cast && this.host) this.send('bn', [k, String(a), String(b ?? '')]); },
  // 親で起きた、見た目と攻撃の予告
  fx(k, ...a) { if (this.host && this.q.length < 120) this.q.push([k, ...a.map(v => coRnd(v))]); },
  shot(e, d) { if (this.host && !e.titan) this.send('ef', [G.enemies.indexOf(e), coRnd(d.x, 1000), coRnd(d.y, 1000), coRnd(d.z, 1000)]); },
  dead(e, d, hd) { if (this.host) this.send('ki', [e.titan || G.enemies.indexOf(e), e.gen || 0, coRnd(d.x), coRnd(d.z), this.by, hd ? 1 : 0]); },
  // 仕事が終わった、失敗した。報酬は、それぞれの端末で自分の分を受けとる
  over(k, a) { if (this.host) this.send('jo', [k, a ?? '']); },

  // ---- 子：受けとる ----
  on: {
    st(d) {
      if (!Duo.guest || !d || typeof d !== 'object') return; const first = !Duo.last; Duo.last = d; Coop.numbers(d.u); Duo.hostIn = !!d.c; const s = Life.s, m = coNum(d.m, 0, 1439.99), w = DUOW[d.w] || 'clear', q = ((m - s.min + 2160) % 1440) - 720, ph = Life.phase(); if (Math.abs(q) > 3) s.min = m; if (Life.look() !== Env.time || w !== Env.weather) { Env.set(Life.look(), w, first || Math.abs(q) > 40); if (!first) Env.said = 0; } Env.wleft = 999; if (Life.phase() !== ph) Folk.shift();
      TURF.forEach((t, i) => { t.live = !!d.g?.[i]; }); if (!d.c) for (const e of Duo.foes()) if (e.root.visible && !e.war) { e.alive = false; e.root.visible = false; } Duo.read(d.j); Heat.read(d.h); Street.read(d.v); Hall.read(d.l); Muster.read(d.q);
    },
    en(d) { if (!Duo.guest || !Array.isArray(d) || Hall.on || Base.on || Race.on) return; const F = Duo.foes(), seen = new Set(); for (const q of d.slice(0, 12)) { const e = Array.isArray(q) && F[q[0] | 0]; if (e && !e.titan && !e.mark && !e.war) { seen.add(e); Duo.put(e, q); } } for (const e of F) if (!e.titan && !e.war && !seen.has(e) && e.root.visible) { e.alive = false; e.root.visible = false; Foes.off(e); } },
    ti(d) { if (Duo.guest && !Coop.place && Array.isArray(d) && own(TITANS, d[0])) Duo.putT(Titan.get(d[0]), d); },
    ef(d) { const e = Duo.guest && Duo.foes()[d?.[0] | 0]; if (!e?.alive || e.titan || !e.root.visible || Coop.place) return; const v = new V3(coNum(d[1], -1, 1), coNum(d[2], -1, 1), coNum(d[3], -1, 1)); if (v.length() < .5) return; v.normalize(); const mz = new V3(0, .004, .5).applyMatrix4(e.bones[BONE.gun].matrixWorld), h = World.ray(mz, v, 90), end = mz.clone().addScaledVector(v, h ? h.t : 90); FX.streak.tracer(mz, end, [4.6, 2.9, 1.1]); if (h) FX.impact(end, h.n, h.s, .9); e.kick = 1; e.shown = 2.5; e.flash(mz, v); },
    ki(d) { if (!Duo.guest || !Array.isArray(d)) return; const e = typeof d[0] === 'string' ? own(TITANS, d[0]) && Titan.all?.[d[0]] : Duo.foes()[d[0] | 0]; if (!e?.alive || e.mark || e.gen !== d[1]) return; const v = new V3(coNum(d[2], -500, 500), 0, coNum(d[3], -500, 500)); e.hp = 0; e.kill(v); e.job = false; if (d[4] === Coop.no) { const m = $('hitm'); m.className = ''; void m.offsetWidth; m.className = 'kill'; Sound.play('mark2', { vol: .55 }); G.credit(e, !!d[5], false); } else G.feed(`${Coop.name(d[4])}が${e.titan || (e.T?.geo && !e.boss) ? e.T.name : '敵'}を撃破`); },
    hu(d) { if (Duo.guest && Array.isArray(d)) G.hurt(coNum(d[0], 0, 160), new V3(coNum(d[1], -500, 600), 1, coNum(d[2], -200, 200))); },
    cr(d) { if (!Duo.guest || !Array.isArray(d)) return; const L = Duo.cr = new Map(); Duo.crT = performance.now(); for (let i = 0; i + 4 < d.length && i < 60; i += 5) L.set(d[i], { x: coNum(d[i + 1], CITY.x0, CITY.x1), z: coNum(d[i + 2], CITY.z0, CITY.z1), yaw: coNum(d[i + 3], -1e4, 1e4), v: coNum(d[i + 4], 0, 20) }); },
    bn(d) { if (!Duo.guest || !Array.isArray(d)) return; const a = Card.text(d[1], 40), b = Card.text(d[2], 60); if (d[0] === 'b') G.banner(a, b); if (d[0] === 'f') G.feed(a); if (d[0] === 's') Banter.hear(+a, b); if (d[0] === 'r' && own(CAST, a)) Radio.push(a, Card.text(d[2], 110), 3); },
    fx(L) { if (Duo.guest && Array.isArray(L) && !Coop.place) for (const d of L.slice(0, 120)) if (Array.isArray(d)) Duo.play(d); },
    jo(d) {
      if (!Duo.guest || !Array.isArray(d)) return; if (d[0] === 'turf') { const t = TURF[d[1] | 0], q = t && districtAt(t.x, t.z); if (q) Roam.swept(t, q); return; } if (d[0] === 'heat') return Heat.take(d[1]); const j = Roam.job; if (!j?.mir) return; const a = Duo.asked?.duo === j.duo || (Duo.asked?.kind === j.kind && Math.hypot(Duo.asked.x - j.x0, Duo.asked.z - j.z0) < 2) ? Duo.asked : null; Duo.asked = null; j.mir = 0; if (a) { j.story = a.story; j.info = a.info; j.id = a.id; j.reward = a.reward; }
      if (d[0] === 'done') Roam.done(); if (d[0] === 'fail') Roam.fail(Card.text(d[1], 30)); if (d[0] === 'won') Saga.won(Saga.make(j.saga - 1, !Duo.step(j.saga - 1)));
    },
    // 親が受けとる
    ht(d, m) { if (!Duo.host || !Array.isArray(d) || Coop.place) return; for (const q of d.slice(0, 60)) { if (!Array.isArray(q)) continue; const e = typeof q[0] === 'string' ? own(TITANS, q[0]) && Titan.all?.[q[0]] : G.enemies[q[0] | 0], p = DUOPART[q[3]]; if (!e?.alive || e.mark || (e.gen || 0) !== q[1] || !p) continue; const n = coNum(q[2], 0, 4000), v = new V3(coNum(q[5], -500, 500), 0, coNum(q[6], -500, 500)); Duo.by = m.no; try { if (p === 'shield') { if (e.shp > 0) Foes.chip(e, n); } else G.damage(e, n, v, p, own(KINDS, q[4]) || q[4] === 'knife' ? q[4] : undefined); } finally { Duo.by = 0; } } },
    // 子からの頼みごと
    ak(d, m) {
      if (!Array.isArray(d)) return; if (d[0] === 'hall') return Hall.asked(d, m); if (d[0] === 'no') return Duo.guest ? (Duo.unask(), G.banner('いまは受けられない', ['いまは別の依頼を受けている', '街の持ち主の準備ができていない。少し待ってからもう一度', '依頼の内容を伝えられなかった', '街の持ち主の戦いが終わってから', '人数が足りない', '返事を待っている依頼が、ほかにある'][d[1]] || '')) : undefined; if (d[0] === 'mu') return Muster.got(d, m); if (!Duo.host) return; const R = Roam, j = R.job;
      if (d[0] === 'take') return Duo.accept(d[1], m); if (d[0] === 'parry') return Titan.cur?.poise(24); if (d[0] === 'alert') return R.alert({ x: coNum(d[1], -500, 600), z: coNum(d[2], -200, 200) }, coNum(d[3], 0, 40)); if (d[0] === 'out') { if (j && d[1] === j.duo) Duo.gone(j, m.key, m.card.n); return; } if (d[0] === 'quit') { if (j) R.fail('依頼を中断した'); else if (TURF.some(t => t.live)) Arena.leave('turf'); return; } if (!j || j.stage !== 'on') return;
      Duo.cast = 1; try { if (Pair.is(j)) return Pair.asked(j, d[0], m); if (d[0] === 'bomb' && j.kind === 'defuse') { const q = j.pts[d[1] | 0]; if (q && !q.ok && !q.k) R.DO.bomb({ q }); } if (j.kind === 'probe' && !j.trap) { const c = d[0] === 'clue' && R.clue?.[d[1] | 0]; if (c?.m.visible) { c.m.visible = false; R.found(c.text); } if (d[0] === 'wit' && j.p && !j.p.mute) { j.p.mute = true; R.found('目撃者の証言'); } } if (d[0] === 'save' && j.kind === 'rescue' && j.p && !j.p.mute) { j.ok = 1; R.done(); } } finally { Duo.cast = 0; }
    },
    ba(i) { const b = World.barrels[i | 0]; if (!Coop.on || !b || b.dead) return; b.dead = true; b.g.visible = false; World.unsolid(b.b); G.explode(new V3(b.x, .3, b.z), null, 0, 1); },
  },
  // 親で起きた、見た目と攻撃の予告を、子でもう一度起こす。当たったかどうかは、子が自分で調べる
  play(d) {
    const n = (i, a = -600, b = 1500) => coNum(d[i], a, b), v = i => new V3(n(i), n(i + 1), n(i + 2)); Haz.init(); if (Haz.L.length > 40) return;
    ({ f2: () => { const k = FX2[d[1] | 0]; if (k) Foes.fx2(k, v(2), v(5), n(8, 0, 120)); }, circle: () => Haz.circle(n(1), n(2), n(3, 0, 20), n(4, .1, 6), n(5, 0, 120), null, ...(d.length > 7 ? [n(6, 0, 60), n(7, -10, 10)] : [])), lane: () => Haz.lane(n(1), n(2), n(3), n(4, 0, 60), n(5, 0, 20), n(6, .1, 6), n(7, 0, 120)), ring: () => Haz.ring(n(1), n(2), n(3, 1, 60), n(4, 1, 40), n(5, 0, 120)), orb: () => Haz.orb(v(1), v(4), n(7, 0, 120), n(8, 0, 9)), rock: () => Haz.rock(v(1), n(4), n(5), n(6, .1, 6), d[7] ? n(7, .5, 4) : 1), beam: () => Haz.beam(v(1), v(4), n(7, 0, 4), n(8, .05, 2)), quake: () => Titan.now?.quake({ x: n(1), z: n(2) }, n(3, 0, 2)),
      nade: () => { if (G.nades.filter(q => q.foe).length < 6) Foes.lob(v(1), v(4), n(7, 0, 5), { x: n(8), y: n(9), z: n(10) }); }, boom: () => G.explode(v(1), null, 0, 1), phase: () => { const e = Titan.cur, k = d[1] | 0; if (e && PHASE[e.titan][k - 1]) { Post.burst(1); Post.impact(); G.shake(.6); Sound.play('down', { vol: 1 }); Saga.phase(e, k); } } })[d[0]]?.();
  },
  // 敵の1体分。番号が変わっていたら、新しく現れた敵として着替えさせる
  put(e, q) {
    const f = q[3] | 0, live = !!(f & 1), gen = q[1] | 0, x = coNum(q[4], CITY.x0, CITY.x1), z = coNum(q[5], CITY.z0, CITY.z1), now = performance.now(); if (live && (!e.alive || e.gen !== gen)) {
      const b = /^b(\d+)$/.exec(q[2]), geo = b && clamp(+b[1], 0, 28), T = b ? { ...GUNNER, name: '賞金首' } : own(FOES, q[2]) ? FOES[q[2]] : GUNNER; Object.assign(e, { gen, T, alive: true, t: 0, phase: rand(6), crouch: 0, crT: 0, aim: 0, aimP: 0, state: 'move', path: [], pi: 0, spot: 1, dieT: 0, hurt: 0, kick: 0, walk: 0, shown: 0, acc: 0, saidH: 0, chg: 0, limp: 0, boss: b ? { geo, name: Roam.job?.boss?.name || '賞金首' } : null, yaw: q[6], net: null }); e.mesh.geometry = Foes.geo(b ? (geo === 6 ? 0 : geo) : T.geo ?? clamp(q[12] | 0, 0, 2)); e.root.scale.setScalar(b ? 1.12 : T.scale || 1); Foes.off(e); e.p.set(x, 0, z); e.v.set(0, 0, 0); e.root.visible = e.mesh.visible = true; e.root.rotation.set(0, 0, 0); if (q[9] > 0) Foes.shield(e); e.shp = coNum(q[9], 0, 2000); e.pose(0);
    }
    if (!live) { if (e.alive && e.gen === gen) { e.alive = true; e.kill(new V3(Math.sin(e.yaw), 0, Math.cos(e.yaw))); } return; } const o = e.net, k = o ? Math.max(.03, (now - o.at) / 1000) : 1; e.net = { x, z, vx: o ? clamp((x - o.x) / k, -11, 11) : 0, vz: o ? clamp((z - o.z) / k, -11, 11) : 0, yaw: coNum(q[6], -1e4, 1e4), aimP: coNum(q[10], -1.5, 1.5), aim: f & 8 ? 1 : 0, at: now, to: coNum(q[13], 0, 3) | 0, hop: coNum(q[14], 0, 4) }; e.veil = f & 512 ? 1 : 0; if (e.veil) e.shown = 0;
    e.hp = coNum(q[7], 0, 1e5); e.maxHp = coNum(q[8], 1, 1e5); e.calm = !!(f & 2); e.see = !!(f & 4); e.job = !!(f & 16); e.goal = !!(f & 32); e.flee = f & 64 ? {} : null; e.crT = f & 256 ? 1 : 0; e.chg = coNum(q[11], 0, 2); if (e.shp > 0 && !(q[9] > 0)) { Foes.off(e); e.hurt = .5; FX.pops.add(e.chestP, POP.star, 2.4, .2, [1.2, 1.9, 2.6]); Sound.play('stone', { vol: 1, pos: e.p, ref: 14 }); } else e.shp = coNum(q[9], 0, 2000);
  },
  // 子の画面で、敵を親の動きに合わせて動かす
  move(e, dt) {
    if (!e.root.visible) return; const P = G.player.p, C = G.camera.matrixWorld.elements, far = Math.hypot(P.x - e.p.x, P.z - e.p.z), ahead = -(e.p.x - C[12]) * C[8] - (e.p.z - C[14]) * C[10]; e.mesh.visible = far < 105 && (ahead > -2 || far < 14) && !e.veil; e.mesh.castShadow = far < 30; e.t += dt; e.hop = damp(e.hop || 0, e.net?.hop || 0, 14, dt); if (!e.alive) return e.dying(dt); const s = e.net; if (!s) return; e.hurt = Math.max(0, e.hurt - dt); e.kick = damp(e.kick, 0, 14, dt); e.shown = Math.max(0, e.shown - dt);
    const age = Math.min((performance.now() - s.at) / 1000, .22), x = s.x + s.vx * age, z = s.z + s.vz * age, ox = e.p.x, oz = e.p.z; if (Math.hypot(x - ox, z - oz) > 7) e.p.set(x, 0, z); else { e.p.x = damp(ox, x, 13, dt); e.p.z = damp(oz, z, 13, dt); const m = Math.hypot(e.p.x - ox, e.p.z - oz), k = Math.max(dt, .001); e.v.x = damp(e.v.x, (e.p.x - ox) / k, 10, dt); e.v.z = damp(e.v.z, (e.p.z - oz) / k, 10, dt); e.walk = damp(e.walk, m / k, 10, dt); const op = e.phase; e.phase += m * 6.2832 / Gait.cycle(e.walk); if (Math.floor(op / Math.PI) !== Math.floor(e.phase / Math.PI) && m > .004) Sound.play('step', { vol: .5, pos: e.p, ref: 2.5 }); }
    const w = s.yaw - e.yaw; e.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 11); e.crouch = damp(e.crouch, e.crT, 7, dt); e.aim = damp(e.aim, s.aim, 8, dt); e.aimP = damp(e.aimP, s.aimP, 8, dt); e.pose(dt); if (e.chg > 0) { const b = s.to === Coop.no ? G.player : Coop.by(s.to)?.P; if (b) Foes.ray(e, b, clamp(e.chg / 1.5, 0, 1)); } else if (e.beam) { e.beam.visible = false; e.beam = null; }
  },
  putT(e, q) {
    const n = (i, a, b) => coNum(q[i], a, b), gen = q[1] | 0, now = performance.now(); if (q[2] && (!e.alive || e.gen !== gen)) { Object.assign(e, { gen, alive: true, t: 0, phase: 0, yaw: n(7, -1e4, 1e4), hurt: 0, shown: 9, walk: 0, calm: false, flee: null, job: true, dieT: 0, seq: [], phs: n(12, 0, 3) | 0, stag: 0, downT: 0, downM: 5.5, inv: 0, dsh: null, leap: null, whirl: 0, boss: null, limp: 0, shp: 0, home: null, see: true, spot: 9, net: null }); for (const k of DUOPO) e.po[k] = e.po2[k] = 0; e.p.set(n(3, -500, 1500), 0, n(5, -200, 200)); e.y = n(4, 0, 40); e.alt = n(6, 0, 20); e.v.set(0, 0, 0); e.root.visible = e.mesh.visible = e.glow.visible = true; e.root.rotation.set(0, 0, 0); e.root.scale.setScalar(e.D.size || 1); Titan.now = e; e.pose(); }
    if (!q[2]) { if (e.alive && e.gen === gen) { e.kill(); } return; } const o = e.net, x = n(3, -500, 1500), z = n(5, -200, 200), k = o ? Math.max(.03, (now - o.at) / 1000) : 1; e.net = { x, z, y: n(4, 0, 40), alt: n(6, 0, 20), vx: o ? clamp((x - o.x) / k, -34, 34) : 0, vz: o ? clamp((z - o.z) / k, -34, 34) : 0, yaw: n(7, -1e4, 1e4), at: now, whirl: q[16] };
    e.hp = n(8, 0, 1e6); e.maxHp = n(9, 1, 1e6); e.stag = n(10, 0, 100); e.phs = n(12, 0, 3) | 0; e.look = n(14, -4, 4); e.state = q[15] ? 'enter' : 'idle'; DUOPO.forEach((k, i) => { e.po2[k] = n(17 + i, -1e4, 1e4); }); const was = e.downT; e.downT = n(11, 0, 9); if (e.downT > 0 && !(was > 0)) { for (const o of Haz.L) if (o.k < 2) { o.dmg = 0; o.f = null; o.t = o.T; } Sound.play('stone', { vol: 1 }); Sound.play('mark2', { vol: .8 }); FX.pops.add(e.chestP, POP.star, 7, .3, [2.6, 2.1, .9]); G.banner('体勢が崩れた!!', 'いまのうちに弱点を撃て'); }
  },
  moveT(e, dt) {
    if (!e.root.visible) return; if (!e.alive) return e.dying(dt); const s = e.net; if (!s) return; e.t += dt; e.hurt = Math.max(0, e.hurt - dt); e.shown = 2; const D = e.D, P = G.player, age = Math.min((performance.now() - s.at) / 1000, .16), x = s.x + s.vx * age, z = s.z + s.vz * age, ox = e.p.x, oz = e.p.z; if (Math.hypot(x - ox, z - oz) > 9) e.p.set(x, 0, z); else { e.p.x = damp(ox, x, 14, dt); e.p.z = damp(oz, z, 14, dt); } e.y = damp(e.y, s.y, 16, dt); e.alt = damp(e.alt, s.alt, 10, dt); const v = Math.min(14, Math.hypot(e.p.x - ox, e.p.z - oz) / Math.max(dt, .001)); e.walk = damp(e.walk, v, 9, dt); const op = e.phase; e.phase += v * dt * (e.titan === 'iron' ? 1.35 : 1.05); const dx = P.p.x - e.p.x, dz = P.p.z - e.p.z, d = e.dist = Math.hypot(dx, dz);
    if (!D.fly && Math.floor(op / Math.PI) !== Math.floor(e.phase / Math.PI) && e.walk > .5) { Sound.play('body', { vol: .8, pos: e.p, ref: 12, rate: .6 }); if (e.titan === 'iron') G.shake(clamp(.2 - d / 110, 0, .2)); FX.step(e.p, true); } const w = s.yaw - e.yaw; e.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 9); for (const k in e.po) if (k !== 'spin') e.po[k] = damp(e.po[k], e.po2[k], k === 'hit' ? 13 : 8, dt); e.po.spin = s.whirl ? (e.po.spin || 0) + dt * 13 : 0;
    if (d < D.R + .25 && P.p.y < 2.2 && e.y < 1.5 && e.alt < 1.5 && !P.dodge) World.move(P.p, dx / (d || 1) * (D.R + .25 - d) * .5, dz / (d || 1) * (D.R + .25 - d) * .5, .3, 1.7); e.pose();
  },
  // 子の弾が当たった。数字と音はすぐに出し、体力は親が減らす
  strike(e, n, d, part, kind) {
    if (e.bar) return Trio.guard(e, n);
    if (this.hits.length < 60) this.hits.push([e.titan || this.foes().indexOf(e), e.gen, coRnd(n), DUOPART.indexOf(part), kind || '', coRnd(d?.x || 0), coRnd(d?.z || 0)]); e.shown = 2; if (part === 'shield') { e.kick = .5; return Dmg.hit(e, n, { guard: true }); } const hd = part === 'head'; if (hd && e.boss) n *= .5; if (hd && e.T?.armor) n *= e.T.armor; if (e.titan) n *= (hd ? .8 : .62) * (e.downT > 0 ? 1.55 : 1); Dmg.hit(e, n, { head: hd, kind }); e.hurt = .28; const m = $('hitm'); m.className = ''; void m.offsetWidth; m.className = 'on'; if (G.time !== G.hitS) { G.hitS = G.time; Sound.play('mark', { vol: .55 }); Sound.play(hd ? 'skull' : 'flesh', { vol: hd ? 1.1 : 1, pos: e.p, ref: 14 }); }
  },
  // 車の流れ。親の近くにいる間は、親の街の車を写す
  cars(dt) {
    const L = this.guest && !Coop.place && performance.now() - (this.crT || -1e9) < 2500 && Coop.hm.near && Math.hypot(Coop.hm.info.x - G.player.p.x, Coop.hm.info.z - G.player.p.z) < 130 && this.cr; if (!L) { if (this.cars0) { this.cars0 = null; Traffic.fill(); } return false; } if (!this.cars0) { this.cars0 = 1; Traffic.clear(); } const P = G.player.p;
    for (const c of Traffic.cars) { const q = L.get(c.i); if (!q) { if (c.on) Traffic.off(c); continue; } const age = Math.min((performance.now() - this.crT) / 1000, .5), x = q.x - Math.sin(q.yaw) * q.v * age, z = q.z - Math.cos(q.yaw) * q.v * age; if (!c.on || Math.hypot(x - c.x, z - c.z) > 12) Object.assign(c, { on: true, x, z, yaw: q.yaw, lock: null }); c.x = damp(c.x, x, 7, dt); c.z = damp(c.z, z, 7, dt); const w = q.yaw - c.yaw; c.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 7); c.v = q.v; c.g.position.set(c.x, 0, c.z); c.g.rotation.set(0, c.yaw, 0); const d = Math.hypot(c.x - P.x, c.z - P.z); c.g.visible = d < 135; c.g.children[0].castShadow = d < 24; } return true;
  },

  // ---- 子：依頼を写す ----
  read(o) {
    const R = Roam, j0 = R.job; if (!o || typeof o !== 'object') { if (j0?.mir) { R.drop(); G.feed('依頼が取りやめになった'); } return; } const J = own(JOBS, o.k) && JOBS[o.k], d = [...DISTRICTS, ...WARDS, ...KWARDS, ...FWARDS].find(q => q.id === o.d); if (!J || !d || (o.k === 'titan' && (!own(TITANS, o.tt) || !CHAPS[o.sg - 1]))) return; let j = j0?.mir && j0.duo === o.id ? j0 : null;
    if (!j) { if (j0) R.drop(); const b = o.f && this.boss(o.f); j = R.job = { mir: 1, duo: o.id, kind: o.k, J, d, boss: b || null, title: Card.text(o.t, 24) || J.name, t: 0, x0: coNum(o.x, -500, 600), z0: coNum(o.z, -200, 200), saga: o.sg, tt: o.tt, falls: this.fall?.k === this.fkey(o.id) ? this.fall.n : 0 }; if (Object.hasOwn(BOOKID, o.bk)) { j.id = o.bk; if (o.nm) j.nm = o.nm; Book.fit(j); } else if (o.nm && NM.of(o.ni)?.d?.kind === o.k) { j.id = o.ni; j.nm = o.nm; NM.fit(j); } R.pin = null; Offer.hide(); if (o.k === 'titan') { Titan.get(o.tt); Haz.init(); } if (b) Thumb.face(b.geo); for (const k of this.NUM) if (Number.isFinite(o[k])) j[k] = o[k]; G.banner(j.title, `${Coop.size}人で受けた　${yen(coNum(Worn.pay(j), 0, 999999))}`); Sound.play('swap', { vol: .6 }); if (Coop.place) G.feed('街へ戻ると、一緒に向かえる'); }
    j.outs = Array.isArray(o.ot) ? o.ot.filter(Number.isFinite).slice(0, 6) : []; if (this.out && !j.outs.includes(Coop.key)) this.send('ak', ['out', j.duo]); // 部屋に入り直しても、倒れた回数は引きつぐ
    for (const k of this.NUM) if (Number.isFinite(o[k])) j[k] = clamp(o[k], -1e5, 1e5); j.reward = coNum(j.reward, 0, 999999); j.hard = coNum(j.hard, 1, 10); const was = j.stage; j.stage = DUOST.includes(o.st) ? o.st : 'go'; if (was && was !== j.stage && j.stage === 'on') Radio.say('near'); if (j.kind === 'titan') { j.pre = ['sweep', 'guard'].includes(o.pr) ? o.pr : ''; }
    const p2 = q => Array.isArray(q) ? { x: coNum(q[0], -500, 600), z: coNum(q[1], -200, 200) } : null; j.to = p2(o.to); if (o.at) { const a = p2(o.at); if (!j.at) j.at = a; } if (j.kind === 'defuse' && Array.isArray(o.p)) { j.pts ||= []; o.p.slice(0, 3).forEach((q, i) => { const a = p2(q); if (!a) return; const t = j.pts[i] ||= { m: Quest.bomb(i) }; Object.assign(t, a, { ok: q[2] ? 1 : 0, k: coNum(q[3], 0, 9) }); }); }
    if (j.kind === 'probe' && Array.isArray(o.c)) { if (!j.gems && o.c.length) { j.gems = 1; R.clues(o.c.slice(0, 3).map(p2).filter(Boolean)); } o.c.forEach((q, i) => { if (R.clue?.[i]) R.clue[i].m.visible = !!q[2]; }); } this.actor(j, o.a); if (Pair.is(j)) return Pair.read(j, o.e, was); if (j.stage !== 'go' && ((j.kind === 'escort' && !(j.p && j.to)) || (j.kind === 'courier' && !j.to) || (j.kind === 'defuse' && !j.pts))) j.stage = 'go';
  },
  boss(n) { return [...SHELLS, ...WANTED, ...DREAD, ...DUEL, ...BOOKBOSS, ...INTRUDERS, ...DIRE.map(q => q.boss)].find(q => q?.name === n); },
  // 依頼人、目撃者、捕まっている人
  actor(j, a) {
    if (!Array.isArray(a)) { if (j.p) { Folk.free(j.p); j.p = null; } return; } const x = coNum(a[1], -500, 600), z = coNum(a[2], -200, 200); let p = j.p; if (!p) { p = j.p = Folk.hire(own(CAST, a[0]) ? a[0] : null, x, z); if (!p) return; if (!p.id) p.name = { escort: '依頼人', probe: '目撃者', rescue: '捕まっていた人' }[j.kind]; const say = (t, ch, k) => Talk.open(p, { start: [[null, 'a']], nodes: { a: { t, ch: [[ch, null]] } } }, { quick: 1, end: () => this.send('ak', [k]) }); p.talk = j.kind === 'probe' ? () => say(pick(FIELD.wit), '助かった', 'wit') : j.kind === 'rescue' ? () => say(p.id === 'yuzu' ? FIELD.saveY : FIELD.save, 'もう大丈夫だ', 'save') : null;
      p.busy = dt => { const q = p.net, ox = p.p.x, oz = p.p.z; if (!q) return; if (Math.hypot(q.x - ox, q.z - oz) > 8) p.p.set(q.x, 0, q.z); else { p.p.x = damp(ox, q.x, 5, dt); p.p.z = damp(oz, q.z, 5, dt); } const m = Math.hypot(p.p.x - ox, p.p.z - oz); p.walk = damp(p.walk, m / Math.max(dt, .001), 9, dt); p.phase += m * 6.2832 / Gait.cycle(Math.max(.4, p.walk)); if (Talk.p !== p) { const w = q.yaw - p.yaw; p.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 6); } p.crouch = damp(p.crouch, q.cr, 6, dt); p.post = q.fear ? 'fear' : 'idle'; p.mood = q.fear ? 'sad' : 'n'; }; }
    p.net = { x, z, yaw: coNum(a[3], -1e4, 1e4), cr: coNum(a[4], 0, 1), fear: a[5] }; p.mute = !!a[6] || j.kind === 'escort';
  },
  // 子の画面に出す、体力の棒、進みぐあいの棒、光の輪、爆弾、荷物
  show(j, dt) {
    const $b = $('bossbar'), bar = (n, k, c = '') => { $b.hidden = false; $b.classList.toggle('ally', c === 'ally'); $b.classList.toggle('titan', c === 'titan'); $('bossname').textContent = n; $('bossfill').style.transform = `scaleX(${clamp(k, 0, 1)})`; }, prog = k => { $('prog').hidden = k === null; if (k !== null) $('prog').firstElementChild.style.transform = `scaleX(${clamp(k, 0, 1)})`; }; if (!j.mir) return; G.wave = j.lv || 1; if (Pair.is(j)) return; Book.follow(j); for (const k of ['limit', 'time']) if (j[k] > 0) j[k] = Math.max(.01, j[k] - dt);
    const b = G.bossE; if (j.boss && !j.cut && b.alive && b.job && !b.calm && j.kind !== 'chase') { j.cut = 1; Radio.cutin(j.boss.name, Thumb.face(j.boss.geo), j.boss.cry || (j.bk?.bs ? `${j.got + 1}人目の賞金首` : `${yen(Worn.pay(j))} の賞金首`)); } const on = j.stage === 'on', k = j.kind, t = k === 'titan' && Titan.now, L = j.pts?.filter(q => !q.ok) || []; if (k === 'titan' && j.up && t) { if ($('bossmk').dataset.t !== j.tt) { $('bossmk').dataset.t = j.tt; $('bossmk').innerHTML = t.D.ph.map(v => `<i style="left:${v * 100}%"></i>`).join(''); Music.play('boss'); G.gun.supply(.5); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 2); G.later(1.2, () => Radio.cutin(t.D.name, Titan.face(j.tt), CRY[j.tt])); j.sup = 26; } bar(t.D.name, t.alive ? t.hp / t.maxHp : 0, 'titan'); $('bossst').style.transform = `scaleX(${clamp(t.stag / 100, 0, 1)})`; $b.classList.toggle('dn', t.downT > 0); if ((j.sup -= dt) < 0) { j.sup = 26; const g = G.gun; if (g.order.some(k => g.w[k].left < g.w[k].mag * 3)) { g.supply(.3); G.feed('弾薬を補給'); } } }
    else if (on && ((k === 'guard' && j.live) || (k === 'titan' && j.pre === 'guard' && j.live) || k === 'escort' || k === 'cashvan')) bar({ guard: '荷物', cashvan: '輸送車の現金', titan: '予備の電源', escort: `護衛　${CAST[j.p?.id]?.name || '依頼人'}` }[k], (j.hp || 0) / 100, 'ally'); else if (on && j.boss && b.alive && b.job && !b.calm) bar(k === 'chase' ? '運び屋' : j.boss.name, b.hp / b.maxHp); else $b.hidden = true;
    const q = L.find(q => q.k > 0); prog(!on ? null : k === 'hold' ? (j.gauge || 0) / (j.secs || 25) : k === 'march' ? (j.gauge || 0) / j.secs : k === 'stand' && j.live ? j.gauge / j.secs : k === 'guard' && j.live ? j.gauge / (j.secs || 70) : k === 'titan' && j.pre === 'guard' && j.live ? j.gauge / 45 : q ? q.k / 2.2 : null); const m = World.siteM; m.visible = on && (k === 'hold' || k === 'march'); if (k === 'waves' && on && (j.wv0 ||= j.got || 0) < j.got) { j.wv0 = j.got; G.gun.supply(.15); G.feed('弾薬を少し補給'); } if (m.visible) { m.position.set(j.x, .06, j.z); m.material.color.setRGB(.6, 2.4, 1.8); }
    if (k === 'defuse') for (const q of j.pts || []) { q.m.visible = !q.ok && on; q.m.position.set(q.x, 0, q.z); const f = (G.time * (j.time < 30 ? 4 : 1.6)) % 1; q.m.lamp.scale.setScalar(f < .3 ? 1.6 : .7); q.m.ring.scale.setScalar(1 + f * .3); if (!q.ok && f < q.f && Math.hypot(q.x - G.player.p.x, q.z - G.player.p.z) < 16) Sound.play('blip', { vol: .4, rate: 1.6, pos: new V3(q.x, .4, q.z), ref: 5 }); q.f = f; } if (['guard', 'courier'].includes(k) || (k === 'titan' && j.pre === 'guard')) { const c = Quest.crate(); c.visible = k === 'courier' ? j.stage === 'go' : on; c.position.set(j.x0, 0, j.z0); } else if (Quest.cargo) Quest.cargo.visible = false;
  },

  // ---- 依頼の相談 ----
  step(i) { return Saga.s.ch === i + 1 && !!Saga.step()?.job; },
  // 子が選んだ依頼を、親に伝えて一緒に始める
  ask(j) { if (Roam.job) { G.banner('いまの依頼を終えてから', '一緒に受けられるのは1件ずつ'); return Sound.play('dry', { vol: .6 }); } const o = j.saga ? { sg: j.saga, ag: j.again ? 1 : 0 } : Roam.note(j); if (!o) return; this.asked = j; Roam.list = Roam.list.filter(p => p !== j); Book.out(j); this.send('ak', ['take', this.slip(o)]); G.feed('みんなに参加を聞いている'); },
  // 始まらなかった依頼を、自分の一覧へ戻す
  unask() { const j = this.asked; this.asked = null; if (j && !j.saga && !j.bk && !j.nm && !Roam.list.includes(j)) Roam.list.push(j); },
  slip(o) { const q = {}; for (const k of ['sg', 'ag', 'kind', 'x', 'z', 'lv', 'hard', 'title', 'reward', 'left', 'limit', 'id', 'mix', 'd', 'foe', 'to', 'nm', 'pl']) if (o[k] !== undefined && o[k] !== null) q[k] = o[k]; return q; },
  accept(o, m) {
    const R = Roam, no = k => this.send('ak', ['no', k], m); if (!o || typeof o !== 'object') return no(2); if (R.job) return no(0); if (Muster.cur) return no(5); if (Arena.shut || G.state === 'dying') return no(3); if (!R.on) return no(1);
    if (o.sg) { const i = (o.sg | 0) - 1; if (!CHAPS[i]) return no(2); const mine = this.step(i), j = Saga.make(i, !mine && !!o.ag); if (!mine) { j.again = 1; j.reward = Saga.again(i); } j.pal = 1; return Muster.start(j, m.key); }
    const j = this.job(o); j.kind ? Muster.start(j, m.key) : no(j);
  },
  // 届いた中身から依頼を組み立てる。組み立てられないときは、断る理由の番号を返す
  job(o) {
    const J = own(JOBS, o.kind) && JOBS[o.kind], d = [...DISTRICTS, ...WARDS, ...KWARDS, ...FWARDS].find(q => q.id === o.d), b = o.foe && this.boss(o.foe), n = (v, a, c) => coNum(v, a, c), P = q => q && Number.isFinite(q.x) && Number.isFinite(q.z) ? World.pos(World.near(World.cell(clamp(q.x, CITY.x0 + 3, CITY.x1 - 3), clamp(q.z, CITY.z0 + 3, CITY.z1 - 3)))) : null, at = P(o), to = P(o.to); if (J && Pair.is({ J }) && Coop.size < Pair.need({ J })) return 4; if (!J || o.kind === 'titan' || o.kind === 'riot' || J.street || !d || !at || (o.foe && !b) || (o.kind === 'escort' && !to)) return 2;
    const mix = Array.isArray(o.mix) ? o.mix.filter(k => own(FOES, k)).slice(0, 10) : null, F = j => Pair.PAY[J.tab] ? Pair.fit(j, n(o.pl, 1, 30)) : Book.fit(j, 1); return F({ kind: o.kind, J, d, x: at.x, z: at.z, to: o.kind === 'escort' ? to : null, lv: n(o.lv, 1, 14), hard: n(o.hard, 1, 10), boss: b || null, title: Card.text(o.title, 24) || J.name, reward: Math.round(n(o.reward, 0, 30000)), stage: 'go', face: b ? b.geo : 0, t: 0, left: n(o.left, 0, 20) | 0, limit: J.limit || (o.kind === 'courier' ? 0 : n(o.limit, 0, 300)), pal: 1, ...(mix?.length ? { mix } : {}), ...(DIRE.some(q => q.id === o.id) || (Object.hasOwn(BOOKID, o.id) && BOOKID[o.id].kind === o.kind) ? { id: o.id, ...(o.nm ? { nm: o.nm } : {}) } : {}) });
  },

  // ---- 倒れたとき ----
  // 倒れた回数は、依頼ごとに1人ずつ数える。1回ごとに自分の報酬が減り、3回目で自分だけ依頼から外れてホームへ戻る
  // j.falls: 自分が倒れた回数、j.outs: 外れた人の合い札（街の持ち主が決めて、みんなに配る）
  get out() { return (Roam.job?.falls || 0) >= FALL.max; },
  isOut(m) { return !!Roam.job?.outs?.includes(m.key); },
  cut(j) { return Math.round((j?.falls || 0) * FALL.cut * 100); }, pay(j) { return 1 - this.cut(j) / 100; }, cutS(j) { return j.falls ? `（倒れた分 -${this.cut(j)}%）` : ''; },
  fkey(id) { return `${Coop.hk}:${id}`; },
  fallen() {
    const j = Roam.job; if (!Coop.on || !j || j.stage === 'go' || this.out) return; const c = this.cast; this.cast = 0; j.falls = (j.falls || 0) + 1; if (j.mir) this.fall = { k: this.fkey(j.duo), n: j.falls }; const left = FALL.max - 1 - j.falls;
    if (left >= 0) G.banner(`倒れた ${j.falls}回目`, `報酬 -${this.cut(j)}%　${left ? `復帰できるのは、あと${left}回` : '次に倒れるとホームへ戻る'}`); else { this.bench = 1; G.banner(`${FALL.max}回倒れた`, 'この依頼から外れて、ホームへ戻る'); this.host ? this.gone(j, Coop.key, Card.mine().n) : this.send('ak', ['out', j.duo]); } this.lives(); this.cast = c;
  },
  // 親：1人が依頼から外れた。残りの人で続け、足りなければ失敗にする
  gone(j, key, n) { j.outs ||= []; if (j.outs.includes(key)) return; j.outs.push(key); this.tSt = 0; for (const m of Coop.L) if (m.key !== key) this.send('bn', ['f', `${n}が${FALL.max}回倒れて、依頼から外れた`], m); if (key !== Coop.key) G.feed(`${n}が${FALL.max}回倒れて、依頼から外れた`); this.short(); },
  team(j) { return Coop.size - [Coop.key, ...Coop.L.map(m => m.key)].filter(k => j.outs?.includes(k)).length; },
  short() { const j = Roam.job; if (!this.host || !j || j.mir) return; const n = this.team(j); if (n < 1) Roam.fail('全員倒れた'); else if (Pair.is(j) && n < Pair.need(j)) Roam.fail('人数が足りなくなった'); },
  // 親が外れたあとも、残りの人の戦いは親の端末で動かす。残りの全員が倒れたら失敗
  wait(dt) { const j = Roam.job, L = this.host && this.out && j.stage !== 'go' ? Coop.here.filter(m => !this.isOut(m) && !m.info.busy) : []; this.outT = L.length && L.every(m => m.info.hp <= 0) ? (this.outT || 0) + dt : 0; if (this.outT > 1) { this.outT = 0; Roam.fail('全員倒れた'); } },
  // 外れた人の分の終わり。報酬も物語の進みもない
  sat() { Roam.drop(); Hunter.save(); G.banner('仲間が依頼を終えた', `${FALL.max}回倒れたので、今回の報酬はない`); },
  // 画面の左に出す、残りの回数と減った報酬
  lives() { const j = Coop.on && Roam.job, e = $('lives'), n = j ? j.falls || 0 : 0, h = !j ? '' : n >= FALL.max ? '<b>離脱中</b><i>報酬なし</i>' : `<b>復帰 あと${FALL.max - 1 - n}回</b>${n ? `<i>報酬 -${this.cut(j)}%</i>` : ''}`; if (h === this.lh) return; this.lh = h; e.hidden = !h; e.innerHTML = h; e.className = n >= FALL.max - 1 ? 'low' : ''; document.body.classList.toggle('benched', !!j && n >= FALL.max); },
  // だれかが立っていれば、少ししてその人のそばで立ち上がる。全員倒れたら失敗。true: まだ待つ
  fell() {
    if (this.bench || this.out) return false; const j = Roam.job, P0 = G.player.p, L = Coop.here.filter(m => !m.info.busy && !this.isOut(m)); if (this.host && !L.length && j?.outs?.length) Roam.fail('全員倒れた'); if (!(Heat.on || (j && j.stage !== 'go')) || !L.length) return false; if (L.every(m => m.info.hp <= 0)) { if (this.host) { if (!Heat.on) Roam.fail('全員倒れた'); return false; } return G.deadT < 7; }
    const m = this.close(P0, this.pals().filter(m => !this.isOut(m))), b = m?.P; if (!b) return false; if (!this.down) { this.down = 1; G.banner('倒れた', `まもなく${m.card.n}のそばで立ち上がる`); } if (G.deadT < 5.5) return true;
    let q = null; for (let i = 0; i < 24 && !q; i++) { const a = i * 2.4, r = 1.2 + i * .14, x = b.p.x + Math.sin(a) * r, z = b.p.z + Math.cos(a) * r; if (!World.grid[World.cell(x, z)] && Arena.has({ x, z }, .8)) q = { x, z }; } q ||= { x: b.p.x, z: b.p.z }; const P = G.player; this.down = 0; G.rider?.leave?.(true); P.p.set(q.x, World.floor(q.x, q.z, b.p.y + .4), q.z); P.v.set(0, 0, 0); P.vy = 0; P.air = false; P.climb = null; P.crT = 0; P.hp = G.maxHp * .6; P.hurtT = 0; Dodge.safe = 1.5; Dodge.hit = true; G.deadT = 0; G.gun.ads = 0; G.gun.supply(.1); G.body.reset(P.yaw + Math.PI); G.cd = undefined; G.release(); G.state = 'play'; document.body.dataset.s = 'play'; G.crBtn(); if (!G.touch) G.lock(); Sound.play('rise', { vol: .5 }); FX.pops.add(P.p, POP.puffring, 4, .5, [.8, 2.4, 1.8], { ring: 1, flat: 1 }); G.banner('立ち上がった', `${m.card.n}がつないだ${j?.falls ? `　報酬 -${this.cut(j)}%` : ''}`); return true;
  },
};
// 相手が運転する車に乗る
const PalRide = {
  act: { id: 'leave2', act: 'leave', label: '車を降りる' },
  m: null, get car() { return this.m?.car; }, // m: 運転している相手
  find(P) { return Coop.here.find(m => m.car?.g?.visible && m.info.drive && !CARS[m.car.kind].two && m.car.v < 3 && Math.hypot(P.x - m.car.x, P.z - m.car.z) < 3.8); },
  near(P) { const m = Coop.on && (G.safe || Heat.on) && P.y < 1.2 && this.find(P); return m ? { id: 'palcar' + m.no, act: 'palcar', label: `${m.card.n}の車に乗る` } : null; },
  enter() { const P = G.player, m = this.find(P.p); if (!m || G.rider) return; this.m = m; G.rider = this; P.v.set(0, 0, 0); P.crT = P.crouch = 0; this.oy = 0; this.op = .2; this.cy = m.car.yaw; this.cd = 3; document.body.classList.add('riding'); $('spd').hidden = false; Sound.play('door', { vol: .6 }); },
  leave(force) { if (G.rider !== this) return; const c = this.car, P = G.player; G.rider = this.m = null; document.body.classList.remove('riding'); $('spd').hidden = true; if (force || !c) return; const x = c.x + Math.cos(c.yaw) * 1.8, z = c.z - Math.sin(c.yaw) * 1.8, q = !World.grid[World.cell(x, z)] ? { x, z } : World.pos(World.near(World.cell(x, z))); P.p.set(q.x, World.floor(q.x, q.z, .4), q.z); P.v.set(0, 0, 0); P.vy = 0; P.air = false; P.yaw = c.yaw; P.pitch = 0; G.cd = undefined; G.body.reset(c.yaw + Math.PI); Sound.play('door', { vol: .5 }); Roam.keepT = 0; },
  move(dt, lx, ly) {
    const c = this.car, P = G.player, C = G.camera; if (!Coop.on || !c || !this.m.info.drive || !(G.safe || Heat.car)) return this.leave(); P.p.set(c.x, 0, c.z); P.v.set(0, 0, 0); P.yaw = c.yaw; P.pitch = 0; P.eye.set(c.x, 1.3, c.z); P.sprint = 0; G.moveAmt = 0; G.body.root.visible = false; G.set('spd', `${Math.round(Math.abs(c.v) * 3.6)}`); this.oy -= lx; this.op = clamp(this.op + ly, -.05, .9); const w = c.yaw - this.cy; this.cy += Math.atan2(Math.sin(w), Math.cos(w)) * (1 - Math.exp(-dt * 4));
    const a = this.cy + this.oy, h = Math.cos(this.op), D = new V3(Math.sin(a) * h, Math.sin(this.op) + .06, Math.cos(a) * h).normalize(), at = new V3(c.x, 1.55, c.z), hit = World.ray(at, D, 6.9), d = hit ? Math.max(1.4, hit.t - .3) : 6.6; this.cd = d < this.cd ? d : damp(this.cd, d, 4, dt); C.position.copy(at).addScaledVector(D, this.cd); C.position.y = Math.max(C.position.y, .4); at.y += .25; C.lookAt(at); C.fov = damp(C.fov, 64, 5, dt); P.yaw = Math.atan2(C.position.x - at.x, C.position.z - at.z);
  },
};
Roam.DO.palcar = () => PalRide.enter(); Roam.ACT.palcar = Roam.ACT.car || 'M4 14l2-6h12l2 6v5h-3v-2H7v2H4zM4 14h16';

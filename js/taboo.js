// 禁忌クエスト：政府軍が存在を伏せている「禁忌指定個体」に、1人から3人で挑む。レイドと同じ道（pair.js、trio.js）を通し、街を貸している人の端末が進める
// 個体を足すとき：TITANS に体（beast: 1, raid: 1）、PHASE と CRY、FIELDS に戦場（sector07.js）、SHOW に登場と討伐の演出と無線、TABOO に1行。体を動かす決まりは class Beast を継いで書く（gargan.js が手本）
// URL の最後に ?taboo を付けると、解放と参加料なしで試せる。賞金と記録はつかない
Object.assign(JOBS, { taboo: { name: '禁忌', tab: 'taboo', cls: 'boss', pay: 0, up: 0, n: 0, max: 4, text: d => `${d}に、名前を書いてはいけないものがいる。`, goal: '参加料 50,000 G を賭けて、バケモノを倒す' } });
MINATO.kind.taboo = ['この依頼書は、本当は棚から出してはいけないものです。', '足もとだけ見ていてください。上を見ると、足が止まりますから。', '……帰ってきたら、最初に私を呼んでください。約束ですよ。'];
// need: 解放に要る絶級の件数、fee: 参加料（戦いが始まるときに1人ずつ払う。勝てば戻り、負けると戻らない）、first と again: 賞金、xp: 経験値、perch: 足場の上にいられる秒数、safe: 大技の安全な円の広さ、part: 部位の耐久（体力に掛ける割合）、mat: 倒すともらえる素材の数（部位を壊すたびに1つ増える）
const TABOOT = { need: 3, fee: 50000, first: 300000, again: 150000, xp: 1500, perch: 1.6, safe: 5.5, part: .11, mat: 3 };
// id: 依頼の番号、beast: TITANS の番号、field: 戦場、d と at: 受けたときの場所、all: 制限時間（秒）、gun: 初めて倒すともらえる専用武器、mat: 専用素材、goods: 素材と交換できる品（tabooui.js）
const TABOO = [
  { id: 'tb1', no: '001', beast: 'gargan', field: 'sector07', d: 'f_ruin', at: [590, -95], all: 900, title: '廃骸機神・ガルガン', en: 'GARGAN', cls: '機械融合型巨大自律兵器', risk: 5, danger: '測定上限を超過', area: '旧払暁市 廃工業区域', h: 42, len: 58, gun: 'tb_l', bgm: 'gargan', mat: { n: '深紅の制御核片', c: '#ff4a34' },
    text: '旧払暁市の第七重工区に、政府軍が廃棄したはずの兵器が潜んでいる。記録上、この依頼は存在しない。',
    lore: ['旧政府陸軍の機甲研究局が極秘に開発した、自律型の制圧兵器。計画は凍結され、機体は第七重工区で解体されたと記録されている。', '実際には、何者かが外部から制御系に干渉し、機体は命令を離れて暴走した。残骸と生体組織を取りこみながら、いまも大きくなり続けている。', '政府はこの事実を公表していない。区画は事故を理由に封鎖され、部隊には口外が禁じられている。'] },
];
// 登場と討伐の演出、無線。個体の番号ごとに、それぞれのファイルで足す
const SHOW = {};

// ---- 巨大な体。足が地面を踏んで歩き、部位が壊れ、足場の上の相手も狙う ----
// D.legs: [{ hip: [x, y, z], rest: [x, z], u, l, L1, L2, hint: [x, y, z] }] 足の数はいくつでもよい。u と l は骨の番号で、どちらも体の直下に置き、下（-Y）へ向けて作る
// D.stride: 踏みだす幅、D.sole: 足の広さ、D.near: 保つ間合い、D.parts: [{ n: 名前, b: 骨 }]。D.hits の7つめが部位の番号
const _bt = new V3(), _bh = new V3(), _bk = new V3(), _bd = new V3(), _bDn = new V3(0, -1, 0);
class Beast extends Giant {
  spawn(x, z, lv, o) { this.feet = null; this.broke = 0; this.php = null; this.upT = {}; super.spawn(x, z, lv, o); this.php = (this.D.parts || []).map(() => this.maxHp * TABOOT.part); }
  dm(n) { return n * this.D.dm; }
  has(i) { return !(this.broke >> i & 1); }
  // ---- 足 ----
  // 体の向きに合わせた、足の置き場所
  spotOf(i, k = 0) { const [x, z] = this.D.legs[i].rest, s = Math.sin(this.yaw), c = Math.cos(this.yaw); return { x: this.p.x + x * c + z * s + this.v.x * k, z: this.p.z - x * s + z * c + this.v.z * k }; }
  // その場所にいちばん近い足。壊れた足は使わない
  foot(q) { let b = -1, m = 1e9; this.D.legs.forEach((l, i) => { if (l.part !== undefined && !this.has(l.part)) return; const r = this.spotOf(i), d = Math.hypot(r.x - q.x, r.z - q.z); if (d < m) { m = d; b = i; } }); return b; }
  // 足の届く範囲へ収める
  reach(i, q) { const l = this.D.legs[i], s = this.spotOf(i), m = (l.L1 + l.L2) * .62, d = Math.hypot(q.x - s.x, q.z - s.z), k = d > m ? m / d : 1; return { x: s.x + (q.x - s.x) * k, z: s.z + (q.z - s.z) * k }; }
  // 足を上げて、そこへ下ろす。T: かかる時間、h: 上げる高さ
  swing(i, x, z, T, h, far) { const f = this.feet?.[i]; if (!f) return; Object.assign(f, { a: f.x, b: f.z, X: x, Z: z, k: 0, T, h, big: !far }); if (!far) Duo.fx('tbs', i, x, z, T, h); }
  gait() {
    const D = this.D, L = D.legs, t = G.time, dt = clamp(t - (this.gt0 ?? t), 0, .06); this.gt0 = t; if (!L) return; const air = this.y > .4 || !this.alive; if (!this.feet || this.feet.length !== L.length) this.feet = L.map((_, i) => ({ ...this.spotOf(i), k: -1, y: 0 }));
    if (air && this.y > .4) { this.feet.forEach((f, i) => { Object.assign(f, this.spotOf(i), { k: -1, y: this.y }); }); return; } const F = this.feet, busy = F.findIndex(f => f.k >= 0); let worst = -1, w = D.stride;
    F.forEach((f, i) => {
      if (f.k >= 0) { f.k += dt / f.T; const k = Math.min(1, f.k), s = smooth(0, 1, k); f.x = lerp(f.a, f.X, s); f.z = lerp(f.b, f.Z, s); f.y = Math.sin(Math.pow(k, f.big ? 1.6 : 1) * Math.PI) * f.h; if (k >= 1) { f.k = -1; f.y = 0; this.land(f); } return; }
      f.y = damp(f.y, 0, 12, dt); if (!this.alive) return; const r = this.spotOf(i), d = Math.hypot(r.x - f.x, r.z - f.z); if (d > D.stride * 4) { f.x = r.x; f.z = r.z; } else if (d > w) { w = d; worst = i; }
    });
    // 一度に上げる足は、向かい合わない2本まで
    if (worst < 0 || !this.alive || this.state === 'enter' || F.filter(f => f.k >= 0).length > (L.length > 3 ? 1 : 0) || (busy >= 0 && L[busy].rest[0] * L[worst].rest[0] > 0 && L.length > 2 && L.length < 6)) return;
    const q = this.spotOf(worst, .4), T = this.glide ? .28 : D.step || .72; this.swing(worst, q.x, q.z, T, D.lift || 2.2, 1); if (!Duo.guest && this.men().some(P => Math.hypot(P.p.x - q.x, P.p.z - q.z) < D.sole + 5)) Haz.circle(q.x, q.z, D.sole, T, this.glide ? 0 : this.dm(15));
  }
  land(f) { const I = Duo.me.p, d = Math.hypot(f.x - I.x, f.z - I.z), k = this.D.weight || 1; Sound.play('body', { vol: f.big ? 1 : .8, pos: new V3(f.x, 0, f.z), ref: 16, rate: .42 }); G.shake(clamp((.3 - d / 110) * k, 0, .4)); FX.step({ x: f.x, y: 0, z: f.z }, true); for (let i = 0; i < 5; i++) { const a = rand(6.283); FX.puff(f.x + Math.cos(a) * this.D.sole * .6, .3, f.z + Math.sin(a) * this.D.sole * .6, SURF.sand, { vx: Math.cos(a) * 3, vy: rand(.4, 1.4), vz: Math.sin(a) * 3, s0: .6, s1: 2.4, a: .26, life: .9, drag: 2.4 }); } }
  // 足の骨を、腰と地面の間で曲げる。sink: 体の沈みこみ
  limbs(B, sink = 0, still) {
    const D = this.D, S = D.size || 1, s = Math.sin(this.yaw), c = Math.cos(this.yaw); D.legs.forEach((l, i) => {
      const f = still ? null : this.feet?.[i]; _bh.set(l.hip[0], l.hip[1] - sink, l.hip[2]); if (f) { const x = (f.x - this.p.x) / S, z = (f.z - this.p.z) / S; _bt.set(x * c - z * s, (f.y - this.y) / S, x * s + z * c); } else _bt.set(l.rest[0] / S, 0, l.rest[1] / S);
      _bd.copy(_bt).sub(_bh); const m = l.L1 + l.L2 - .02, d = clamp(_bd.length(), .5, m); _bd.normalize(); const a = clamp((l.L1 * l.L1 - l.L2 * l.L2 + d * d) / (2 * d), -l.L1, l.L1), h = Math.sqrt(Math.max(0, l.L1 * l.L1 - a * a)); _bk.set(...l.hint); _bk.addScaledVector(_bd, -_bk.dot(_bd)).normalize().multiplyScalar(h).addScaledVector(_bd, a);
      B[l.u].position.copy(_bh); B[l.u].quaternion.setFromUnitVectors(_bDn, _bd.copy(_bk).normalize()); _bk.add(_bh); B[l.l].position.copy(_bk); B[l.l].quaternion.setFromUnitVectors(_bDn, _bd.copy(_bt).sub(_bk).normalize());
    });
  }
  pose() { if (!this.posing) this.gait(); super.pose(); }
  // ---- 動き ----
  // 現場の真ん中のまわりを、相手を追って歩く。壁では止まらない
  step(x, z) { const p = this.p, c = this.home0, X = p.x + x, Z = p.z + z, l = Math.hypot(X - c.x, Z - c.z), R = this.D.roam || 20; if (l > R && l > Math.hypot(p.x - c.x, p.z - c.z)) return false; p.x = X; p.z = Z; return true; }
  act(dt, dist, to) {
    const D = this.D; this.busy = Math.max(0, (this.busy || 0) - dt); this.mv = null; if (this.hold > 0) { this.hold -= dt; return; } if (this.busy > 0) return; const n = D.near || 11, k = dist > n ? 1 : dist < n * .55 ? -.7 : 0; if (k) this.mv = { x: Math.sin(to) * D.spd * k, z: Math.cos(to) * D.spd * k };
    if ((this.cool -= dt) > 0 || !this.men().length) return; const L = Object.entries(D.atk).filter(([k, a]) => k !== this.last && (a.ph || 0) <= this.phs && (a.part === undefined || this.has(a.part))).map(([k, a]) => [k, a, a.w(dist)]).filter(a => a[2] > 0); let r = Math.random() * L.reduce((s, a) => s + a[2], 0); const q = L.find(a => (r -= a[2]) <= 0) || L[0]; if (!q) { this.cool = .4; return; }
    this.last = q[0]; this.busy = q[1].d; this.cool = D.cd[this.phs] * rand(.8, 1.2); this.want = to; this.mv = null; q[1].go(this);
  }
  update(dt) { super.update(dt); if (this.alive && this.root.visible && this.state !== 'enter' && this.downT <= 0) this.shake2(dt); }
  // 足場の上に居続ける相手は、その高さへの一撃で落とす。物陰でも、屋根の上でも届く
  shake2(dt) {
    this.all((P, i) => {
      const up = P.p.y > .9, m = this.upT; m[i] = up ? (m[i] || 0) + dt : Math.max(0, (m[i] || 0) - dt * .5); if (m[i] < TABOOT.perch || G.state === 'talk') return; m[i] = -.6; const x = P.p.x, z = P.p.z, y = P.p.y, a = Math.atan2(x - this.p.x, z - this.p.z);
      Haz.circle(x, z, 3, 1, this.dm(26), o => { Haz.beam(this.headP.clone(), new V3(o.x, y, o.z), 1.1, .34); G.shake(.25); Sound.play('boom', { vol: .7, rate: .8 }); }, y, a);
    });
  }
  // ---- 節目の大技。青い円の中だけが助かる ----
  shift() { super.shift(); this.busy = 3 + (this.D.doom?.T || 4.6); this.q(2, () => this.doom()); }
  doom() {
    const D = { T: 4.6, l0: 13, l1: 25, clear: 9, dmg: 75, ...this.D.doom }, c = this.home0, n = Math.max(2, this.men().length), a0 = rand(6.283), L = [], s = Math.sin(this.yaw), o = Math.cos(this.yaw), by = q => { const x = q.x - this.p.x, z = q.z - this.p.z, l = clamp(x * s + z * o, -18, 18); return Math.hypot(x - s * l, z - o * l); }; for (let i = 0; i < n; i++) for (let k = 0; k < 40; k++) { const a = a0 + i / n * 6.283 + rand(-.5, .5), l = rand(D.l0, D.l1), q = { x: c.x + Math.sin(a) * l, z: c.z + Math.cos(a) * l }; if (k < 39 && (World.grid[World.cell(q.x, q.z)] || by(q) < D.clear)) continue; L.push(q); break; }
    this.po2.up = 1; this.po2.howl = 1; const f = [D.T, this.dm(D.dmg), ...L.slice(0, 3).flatMap(q => [q.x, q.z])]; Duo.fx('tbd', ...f); Taboo.doom(...f); this.q(D.T + .1, () => { this.po2.up = this.po2.howl = 0; this.quake(this.p, 1.8); });
  }
  // ---- 部位 ----
  hit(o, d, max) {
    const h = super.hit(o, d, max); if (!h || h.part === 'head' || !this.D.parts) return h; const c = this._q ||= new V3(), S = this.D.size || 1; c.set(o.x + d.x * h.t, o.y + d.y * h.t, o.z + d.z * h.t); // 当たった玉から、部位を決める
    for (const [b, x, y, z, r, , p] of this.D.hits) if (p !== undefined && this.has(p) && _bt.set(x, y, z).applyMatrix4(this.bones[b].matrixWorld).distanceTo(c) < r * S + .06) { h.part = 'p' + p; break; } return h;
  }
  take(n, part) {
    const p = part?.[0] === 'p' ? +part[1] : -1, k = super.take(n, part); if (p >= 0 && this.has(p) && this.php?.[p] > 0 && !(this.inv > 0) && (this.php[p] -= k) <= 0) this.smash(p); return k;
  }
  smash(p) {
    this.broke |= 1 << p; const c = Duo.cast; Duo.cast = 1; const q = this.at(this.bones[this.D.parts[p].b], 0, 0, 0); FX.explode(q, true); FX.pops.add(q, POP.ring, 9, .5, this.D.col, { ring: 1 }); if (this.state !== 'enter') this.topple(5); G.banner(`${this.D.parts[p].n}を破壊!!`, this.D.parts[p].s || '大きくよろめいた。弱点を撃て'); Sound.play('rare', { vol: .5 }); G.gun.supply(.2); Duo.cast = c; Pair.now();
  }
}

DUOPART.push('p0', 'p1', 'p2', 'p3', 'p4', 'p5');

const Taboo = {
  test: new URLSearchParams(location.search).has('taboo'), D: null, rings: [],
  get L() { return TABOO; }, of(id) { return TABOO.find(t => t.id === id) || null; },
  // won: 倒した回数、best: 最速の秒、mat: 素材の数、all3: 部位をすべて壊して倒した回数、owe: 倒したあと、まだ受けとっていない分（討伐の演出の途中で閉じても失わない）
  fresh() { return { won: {}, best: {}, mat: {}, all3: 0, day: {}, owe: null }; },
  load(o) {
    const s = this.fresh(), n = (v, m) => Number.isInteger(v) && v > 0 ? Math.min(v, m) : 0; if (!o || typeof o !== 'object') return s; s.all3 = n(o.all3, 9999); for (const t of TABOO) { const w = n(o.won?.[t.id], 9999), b = +o.best?.[t.id], m = n(o.mat?.[t.id], 9999), d = o.day?.[t.id]; if (w) s.won[t.id] = w; if (b > 0 && b <= t.all) s.best[t.id] = b; if (m) s.mat[t.id] = m; if (typeof d === 'string' && /^\d{4}\.\d\d?\.\d\d?$/.test(d)) s.day[t.id] = d; }
    const q = o.owe, t = q && this.of(q.id); if (t) s.owe = { id: t.id, tm: clamp(+q.tm || t.all, 1, t.all), br: n(q.br, 7), n: q.n ? Math.round(this.gold(t, s) * (1 - n(q.f, 2) * FALL.cut)) : 0, f: n(q.f, 2), fee: q.fee ? TABOOT.fee : 0, help: q.help ? 1 : 0 }; return s;
  },
  get s() { return Hunter.s.taboo ||= this.fresh(); },
  // ---- 解放。一度倒した相手には、いつでも挑める ----
  left(t) { return this.test || this.s.won[t?.id] ? 0 : Math.max(0, TABOOT.need - Book.zn()); },
  gold(t, s = this.s) { return s.won[t.id] ? TABOOT.again : TABOOT.first; },
  make(id) { const t = this.of(id), d = t && [...DISTRICTS, ...WARDS, ...KWARDS, ...FWARDS].find(d => d.id === t.d), j = d && Roam.make('taboo', d, false, { at: { x: t.at[0], z: t.at[1] }, title: t.title, text: t.text, pay: 1, hard: 10, lv: 14 }); return j ? Object.assign(j, { id, reward: this.gold(t), face: t.beast }) : null; },
  board() { const L = Roam.list; for (const t of this.L) { const j = L.find(j => j.id === t.id); if (j) j.reward = this.gold(t); else if (Roam.job?.id !== t.id) { const j = this.make(t.id); if (j) L.push(j); } } this.settle(); },

  // ---- いまの戦い ----
  get job() { const j = Roam.job; return j?.kind === 'taboo' && j.stage === 'on' ? j : null; },
  get boss() { const j = this.job, e = Titan.now; return j?.up && e?.titan === this.of(j.id)?.beast ? e : null; },
  ready(j) { if (j.pre9) return; j.pre9 = 1; Titan.get(this.of(j.id).beast); Haz.init(); },
  // 親が進める。全員が戦場に入るのを待ってから、登場の演出、戦い、討伐の演出へ
  run(j, dt, D) {
    const t = this.of(j.id), F = Field.of(j), S = SHOW[t.beast];
    if (j.stage === 'go') {
      if (Field.set !== j || Field.in !== F) return; j.wt = (j.wt || 0) + dt; if (j.wt < 9 && Coop.L.some(m => !Field.inside(m.P.p, F))) return; this.ready(j); Object.assign(j, { time: t.all, left: 0, up: 1, it: .001 }); for (const t of TURF) t.live = false;
      const e = Titan.get(t.beast), w = Titan.power(), [x, z] = S.intro.from; e.spawn(F.X + x, F.Z + z, j.lv, { k: 1 + (w - 1) * .5, pow: Math.sqrt(w) * 1.6 }); e.home0 = { x: F.X, z: F.Z }; e.yaw = e.want = 0; e.state = 'enter'; Pair.begin(j, 0, 0); return Pair.now();
    }
    const e = Titan.now; if (j.it) { if (j.it >= S.intro.T || j.sk) this.start(j, e, S, F); return; }
    if (!e.alive) { if (!j.end) { j.end = 1; this.D = null; Pair.now(); } if (e.dieT >= S.outro.T || (j.sk && e.dieT > 4 && !Coop.L.length)) Roam.done(); return; }
    if ((j.time -= dt) <= 0) return Roam.fail('時間切れ。作戦は中止された'); Pair.lost(j, dt, D);
  },
  // 登場の演出が終わり、戦いが始まる
  start(j, e, S, F) { j.it = 0; j.sk = 0; const [x, z] = S.intro.to; e.p.set(F.X + x, 0, F.Z + z); e.begin(); Pair.now(); },
  // ---- 大技。安全な円は全員の画面に出し、痛みは各自が計算する ----
  doom(T, dmg, ...q) { const P = [], d = Titan.now?.D.doom || {}; for (let i = 0; i + 1 < q.length && P.length < 3; i += 2) P.push({ x: q[i], z: q[i + 1] }); this.D = { t: 0, T, dmg, P }; Raid.quiet(() => G.banner(d.name || '大技が来る!!', d.text || '青い円の中へ')); Sound.play('rise', { vol: .9, rate: .5 }); Sound.play('mark2', { vol: .8 }); },
  doomed(dt) {
    const D = this.D; for (const m of this.rings) m.visible = false; if (!D) return; const e = this.boss; if (!e?.alive) { this.D = null; return; } D.t += dt; const k = Math.min(1, D.t / D.T); D.P.forEach((q, i) => { const m = this.rings[i] ||= Raid.disc(); m.visible = true; m.position.set(q.x, .14, q.z); m.scale.setScalar(TABOOT.safe); m.fill.scale.setScalar(Math.max(.01, k)); m.children.forEach(c => c.material.color.set(0x40b0ff).multiplyScalar(1.7 + Math.sin(D.t * 9) * .4)); });
    if (k < 1) return; this.D = null; const P = G.player, C = e.headP; Post.burst(1); Post.impact(); G.shake(.9); Sound.play('boom', { vol: 1, rate: .6 }); Post.shock(C, 14, 1, .4); for (const q of D.P) FX.pops.add(new V3(q.x, .3, q.z), POP.puffring, 12, .5, [1, 2, 4], { ring: 1, flat: 1 }); if (P.hp > 0 && !Duo.out && !D.P.some(q => Math.hypot(P.p.x - q.x, P.p.z - q.z) < TABOOT.safe + .2)) G.hurt(D.dmg, e.p);
  },
  // ---- 子へ写す。it: 登場の演出が始まってからの秒数。0なら戦いの最中 ----
  pack(j) { return [TABOO.findIndex(t => t.id === j.id), coRnd(j.time || 0), Titan.now?.broke || 0, coRnd(j.it || 0)]; },
  read(j, e, was) {
    const t = Array.isArray(e) && TABOO[coNum(e[0], 0, TABOO.length - 1) | 0]; if (!t) { j.stage = 'go'; return; } j.id = t.id; j.face = t.beast; j.reward = this.gold(t); this.ready(j); if (j.stage !== 'on') return; j.time = coNum(e[1], 0, t.all); const b = Titan.get(t.beast), k = coNum(e[2], 0, 63) | 0, it = coNum(e[3], 0, 99); b.broke = k;
    if (was !== 'on') { Arena.clear(); Roam.ring(); } if (!it) j.it = 0; else if (!j.it || Math.abs(j.it - it) > .8) j.it = it;
  },
  tidy() { for (const k in SHOW) SHOW[k].outro.end?.(); this.D = null; for (const m of this.rings) m.visible = false; this.shut(); if (Field.cine) Field.film(null); const e = Titan.now; if (e?.D.beast && e.hide && !Roam.job && (e.alive || !Field.in)) e.hide(); },
  // ---- 演出。登場と討伐を、全員の端末がそれぞれの時計で流す ----
  // S.at: [[秒, すること, 飛ばしても必ずするか]]
  cues(j, key, L, t, c) { const a = j[key] ||= new Set(); L.forEach(([s, f], i) => { if (t >= s && !a.has(i)) { a.add(i); if (t - s < 1.5) f(c); } }); },
  intro(j, dt, e, S, F) {
    const I = S.intro, here = Field.in === F; j.it += dt; if (!here) return; const t = Math.min(j.it, I.T), c = { F, e, j, t, host: !Duo.guest, P: G.player }; if (!j.film) { j.film = 1; I.begin?.(c); } this.cues(j, 'c1', I.at, t, c); I.tick(c, dt); Field.film(() => Field.shot(I.shots, t)); this.skip(!Duo.guest && t < I.T - 3.4, '登場の演出を飛ばす');
  },
  introEnd(j, S, F) { if (!j.film || j.film > 1) return; j.film = 2; if (Field.in !== F) return; S.intro.end({ F, j, P: G.player }); Field.film(null); this.skip(0); this.caption(null); },
  outro(j, dt, e, S, F) {
    const O = S.outro, t = e.dieT, P = G.player; if (Field.in !== F || t < O.on || j.sk || P.hp <= 0 || Duo.out) { if (j.film2) { j.film2 = 0; Field.film(null); this.shut(); O.end?.(); } return; }
    if (!j.film2) { j.film2 = 1; Radio.clear(1); $('banner').classList.remove('on'); const x = F.X - e.p.x, z = F.Z - e.p.z, a = Math.hypot(x, z) > 5 ? Math.atan2(x, z) : e.yaw; j.base = { x: e.p.x, z: e.p.z, s: Math.sin(a), c: Math.cos(a) }; }
    const c = { F, e, j, t, P }; this.cues(j, 'c2', O.at, t, c); O.tick?.(c, dt); Field.film(() => Field.shot(O.shots, t, j.base)); this.sheet(j, e, O, t); this.skip(t > 5, t > O.data[0] ? '閉じる' : '結果を飛ばす');
  },
  // ---- 毎フレーム。全員の端末で動く ----
  tick(j, on, dt) {
    const b = $('bossbar'), e = this.boss, t = this.of(j.id), S = SHOW[t.beast], F = Field.of(j); $('prog').hidden = true; if (on) this.bet(j); if (!on || !e) { b.hidden = true; return; }
    if (j.it) { b.hidden = true; return this.intro(j, dt, e, S, F); } this.introEnd(j, S, F); if (Duo.guest && e.alive) j.time = Math.max(0, j.time - dt); this.doomed(dt);
    if (!j.cut) { j.cut = 1; j.sup = 24; $('bossmk').dataset.t = e.titan; $('bossmk').innerHTML = e.D.ph.map(v => `<i style="left:${v * 100}%"></i>`).join(''); if (Music.want !== t.bgm) Music.play(t.bgm || 'boss'); G.gun.supply(.5); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 2); }
    if (!e.alive && e.hp > 0) { b.hidden = true; return; } // 倒したのではなく、まだ届いていないか、しまわれている
    if (!e.alive) { this.keep(j, e, t); b.hidden = true; return this.outro(j, dt, e, S, F); }
    if (Field.in) Field.in.alarm = [.12, .5, 1][e.phs]; this.talk(j, e, S, dt); const pt = this.parts(e); if (b._p !== pt) { b._p = pt; this.pt.innerHTML = pt; }
    b.hidden = false; b.classList.remove('ally'); b.classList.add('titan', 'fqb'); b.classList.toggle('dn', e.downT > 0); b.classList.toggle('low', e.phs > 1); const nm = `<small>No.${t.no}</small>${e.D.name}`; if (b._n !== nm) { b._n = nm; $('bossname').innerHTML = nm; } $('bossfill').style.transform = `scaleX(${clamp(e.hp / e.maxHp, 0, 1)})`; $('bossst').style.transform = `scaleX(${clamp(e.stag / 100, 0, 1)})`;
    if ((j.sup -= dt) < 0) { j.sup = 24; const q = G.gun; if (q.order.some(k => q.w[k].left < q.w[k].mag * 3)) { q.supply(.3); Raid.quiet(() => G.feed('弾薬を補給')); } }
  },
  get pt() { return this._pt ||= (() => { const p = document.createElement('p'); p.id = 'bosspt'; $('bossbar').append(p); return p; })(); },
  parts(e) { return e.D.parts.map((p, i) => `<span class="${e.has(i) ? '' : 'x'}">${p.n}</span>`).join(''); },
  // ---- 無線。戦いの節目と、静かな間に、1つずつ流す ----
  talk(j, e, S, dt) {
    j.bt = (j.bt || 0) + dt; j.rg = (j.rg ?? 2) - dt; if (Radio.cur || j.rg > 0 || this.D || e.inv > 0) return; const said = j.said ||= new Set(), h = e.hp / e.maxHp, i = S.radio.findIndex((r, i) => !said.has(i) && (r.hp ? h <= r.hp : j.bt >= r.t && h > (r.over || 0))); if (i < 0) return; said.add(i); j.rg = 9; Raid.quiet(() => Radio.push('gvt', S.radio[i].s, 2));
  },
  role(j) {
    const P = G.player.p, e = this.boss, t = `　${mmss(Math.max(0, j.time))}`; if (!e || j.it) return ['対象に接近中', null]; if (!e.alive) return ['討伐した', null];
    if (this.D) { const q = this.D.P.slice().sort((a, b) => Math.hypot(P.x - a.x, P.z - a.z) - Math.hypot(P.x - b.x, P.z - b.z))[0], ok = Math.hypot(P.x - q.x, P.z - q.z) < TABOOT.safe; return [ok ? 'そのまま離れない' : `青い円の中へ　あと${Math.ceil(this.D.T - this.D.t)}秒`, ok ? null : q]; } return [(e.downT > 0 || e.rest > 0 ? 'いま弱点を撃て' : '対象を撃破する') + t, null];
  },
  // ---- 参加料。自分の分を、自分の端末で払う。手持ちが足りない人は、賞金なしの助っ人になる ----
  short(j) { return !this.test && !!this.of(j.id) && Hunter.s.money < TABOOT.fee; },
  bet(j) {
    if (j.bet || Duo.out) return; j.bet = 1; if (this.test) return; if (this.short(j)) { j.help0 = 1; return Raid.quiet(() => G.feed('参加料が足りないので、賞金なしの助っ人で参加')); } Hunter.s.money -= TABOOT.fee; j.fee = TABOOT.fee; Hunter.save(); Sound.play('coin', { vol: .5 }); Raid.quiet(() => G.feed(`参加料 ${yen(TABOOT.fee)} を賭けた`));
  },
  back(j) { if (!j.fee) return 0; const n = j.fee; j.fee = 0; Hunter.s.money += n; Hunter.save(); return n; },
  // ---- 倒した瞬間に、受けとる分を控えておく ----
  count(br) { let n = 0; for (let i = 0; i < 6; i++) n += br >> i & 1; return n; },
  keep(j, e, t) { if (j.kept) return; j.kept = 1; j.tm9 = Math.max(1, Math.round((t.all - j.time) * 10) / 10); j.br = e.broke; j.gain = TABOOT.mat + this.count(e.broke); j.first9 = !this.s.won[t.id] && !j.help0; if (this.test || Duo.out) return; this.s.owe = { id: t.id, tm: j.tm9, br: j.br, n: j.help0 ? 0 : Math.round(this.gold(t) * Duo.pay(j)), f: j.falls || 0, fee: j.fee || 0, help: j.help0 ? 1 : 0 }; Hunter.save(); },
  // 記録、素材、専用武器。賞金は、ふだんは Roam.done が払う
  record(o) {
    const t = this.of(o.id), s = this.s, first = !s.won[t.id] && !o.help, it = first && t.gun && ITEM[t.gun], n = TABOOT.mat + this.count(o.br), all = this.count(o.br) >= TITANS[t.beast].parts.length; if (!o.help) { s.won[t.id] = (s.won[t.id] || 0) + 1; s.day[t.id] ||= new Date().toLocaleDateString('ja-JP', { timeZone: 'Asia/Tokyo' }).replaceAll('/', '.'); } s.mat[t.id] = Math.min(9999, (s.mat[t.id] || 0) + n); if (!s.best[t.id] || o.tm < s.best[t.id]) s.best[t.id] = o.tm; if (all) s.all3++; s.owe = null; if (it && !Hunter.s.owned[it.id]) Hunter.s.owned[it.id] = 1; if (o.help) Life.check(); else Life.stat('taboo');
    Link.note('request', `${t.title}を討伐　${Raid.time(o.tm)}`, `${t.mat.n} +${n}${it ? `　「${it.name}」を入手` : ''}${first ? '　回収データを記録に追加' : ''}`, { go: 'taboo' }); Hunter.save(); return { t, first, it, n };
  },
  won(j) { const o = this.s.owe; if (this.test || !o || o.id !== j.id) return; const r = this.record(o); if (r.it) G.later(5, () => { Raid.quiet(() => G.banner(`「${r.it.name}」を手に入れた`, '禁忌指定個体を倒した者だけの武器')); Sound.play('grand', { vol: .7 }); }); },
  // 演出の途中で閉じた、気絶した、つながりが切れたときの受けとり
  settle() { const o = this.s.owe, j = Roam.job; if (!o || this.busy || (j?.kind === 'taboo' && j.stage === 'on')) return false; if (Hunter.s.job?.kind === 'taboo' || Hunter.s.job?.id === o.id) Hunter.s.job = null; Hunter.s.money += o.n + o.fee; const r = this.record(o); if (j?.kind === 'taboo' && j.id === o.id) { Roam.job = null; Hunter.save(); } G.feed(`${r.t.title}の討伐報酬 ${yen(o.n + o.fee)} を受けとった`); return true; },
};
Quest.taboo = (j, dt, D) => Taboo.run(j, dt, D); Quest.taboo.own = 1;
TABS.push(['taboo', '禁忌']); HALLTAB.splice(HALLTAB.findIndex(t => t[0] === 'dire') + 1, 0, ['taboo', '禁忌']);
FEATS.push({ id: 'tb1', g: 'foe', r: 4, name: '廃骸を鎮めた者', text: '禁忌指定個体 No.001「ガルガン」を倒す', f: () => Math.min(1, Taboo.s.won.tb1 || 0), n: 1 }, { id: 'tb_all', g: 'foe', r: 4, name: '第七重工区の解体屋', text: 'ガルガンの3つの部位をすべて壊して倒す', f: () => Math.min(1, Taboo.s.all3), n: 1 }, { id: 'tb_5', g: 'foe', r: 3, name: '封鎖線の内側', text: '禁忌クエストを5回達成する', k: 'taboo', n: 5 });

// ---- ほかの仕組みへの差しこみ ----
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; }, W = j => j?.kind === 'taboo';
  wrap(Pair, 'is', (g, j) => g(j) || j?.J?.tab === 'taboo'); wrap(Pair, 'need', (g, j) => j.J.tab === 'taboo' ? 1 : g(j)); wrap(Pair, 'alone', g => W(Roam.job) && !Roam.job.mir ? undefined : g()); wrap(Pair, 'board', g => { g(); if (Roam.on) Taboo.board(); });
  Trio.taboo = 1; wrap(Trio, 'pack', (g, j) => W(j) ? Taboo.pack(j) : g(j)); wrap(Trio, 'read', (g, j, e, w) => W(j) ? Taboo.read(j, e, w) : g(j, e, w)); wrap(Trio, 'tick', (g, j, on, dt) => W(j) ? Taboo.tick(j, on, dt) : g(j, on, dt)); wrap(Trio, 'role', (g, j, L) => W(j) ? Taboo.role(j) : g(j, L)); wrap(Trio, 'tidy', g => { g(); Taboo.tidy(); });
  // 中身は、いつも表から作る。仲間が選んだものは、解放していなくても一緒に行ける
  wrap(Duo, 'job', (g, o) => W(o) ? Object.assign(Taboo.of(o.id) && Taboo.make(o.id) || {}, { pal: 1 }) : g(o)); wrap(Roam, 'build', (g, o) => W(o) ? Taboo.of(o.id) ? Taboo.make(o.id) : null : g(o));
  wrap(Quest, 'open2', (g, j) => W(j) ? !!j.pal || !Taboo.left(Taboo.of(j.id)) : g(j)); wrap(Quest, 'lock', (g, j, k) => W(j) ? [`絶級をあと${Taboo.left(Taboo.of(j.id))}件`, `絶級 あと${Taboo.left(Taboo.of(j.id))}件<small>${TABOOT.need}件で解放</small>`][+!!k] : g(j, k));
  wrap(Duo, 'play', (g, d) => { if (d[0] === 'tbe') return Titan.now?.sign?.(d[1] | 0); if (d[0] === 'tbc') return Cracks.add(coNum(d[1], -600, 1300), coNum(d[2], -600, 700), coNum(d[3], 1, 20)); if (d[0] === 'tbd') return Taboo.doom(coNum(d[1], 1, 9), coNum(d[2], 0, 160), ...d.slice(3, 9).map(v => coNum(v, -600, 1300))); if (d[0] === 'tbs') { const e = Titan.now; return e?.feet?.[d[1] | 0] && e.swing(d[1] | 0, coNum(d[2], -600, 1300), coNum(d[3], -600, 700), coNum(d[4], .2, 3), coNum(d[5], 0, 16)); } return g(d); });
  wrap(Book, 'xp', (g, j) => W(j) ? Taboo.test ? 0 : TABOOT.xp : g(j));
  wrap(Roam, 'done', function (g) { const j = this.job, ok = W(j) && !Duo.out; let n = 0; if (ok) { j.reward = j.help0 || Taboo.test ? 0 : Taboo.gold(Taboo.of(j.id)); n = Taboo.back(j); Taboo.busy = 1; } try { g(); } finally { Taboo.busy = 0; } if (ok) { Taboo.won(j); if (n) G.feed(`参加料 ${yen(n)} が戻った`); } });
  // 負け、中断、時間切れでは戻らない。友達とのつながりが切れて終わったときだけ返す。もう倒していたら、報酬を渡す
  wrap(Roam, 'fail', function (g, t) { const j = this.job; if (W(j) && Taboo.s.owe) { j.fee = 0; g(t); return Taboo.settle(); } if (W(j) && j.fee) { if (/つながり/.test(t)) Taboo.back(j); else { j.fee = 0; G.feed(`参加料 ${yen(TABOOT.fee)} は戻らない`); } } g(t); });
  wrap(Roam, 'faint', function (g) { const j = this.job, f = W(j) ? j.fee : 0; if (f) j.fee = 0; g(); if (f && this.job === j && !Duo.out) j.fee = f; /* 仲間の戦いが続いていれば、そのまま賭けておく */ Taboo.settle(); }); wrap(Roam, 'drop', function (g) { const j = this.job; if (W(j) && Taboo.s.owe) j.fee = 0; else if (W(j) && j.fee && j.mir && !Duo.out && Taboo.back(j)) G.feed('参加料が戻った'); g(); Taboo.settle(); });
  wrap(Pair, 'deny', (g, j) => { if (W(j) && !j.pal && Taboo.short(j)) { G.banner('参加料が足りない', `手持ちに ${yen(TABOOT.fee)} が必要`); Sound.play('dry', { vol: .6 }); return true; } return g(j); });
  // 戦場の中では、政府軍の無線と、連れている相棒の声だけが届く
  wrap(Radio, 'push', (g, who, ...a) => Field.in && who !== 'gvt' && (Field.cine || who !== Buddy.cur) ? undefined : g(who, ...a)); wrap(Muster, 'spot', (g, j) => Field.of(j) ? { ...Hall.DOOR } : g(j)); wrap(Muster, 'tick', g => { const j = Roam.job; if (Field.of(j)) Muster.hush = performance.now() + 5000; g(); });
  wrap(Titan, 'face', (g, id) => { const e = TITANS[id].beast && Titan.get(id); if (e) e.posing = 1; try { return g(id); } finally { if (e) e.posing = 0; } });
  wrap(Hunter, 'fresh', g => ({ ...g(), taboo: Taboo.fresh() })); wrap(Hunter, 'read', function (g, o) { g(o); this.s.taboo = Taboo.load(o.taboo); });
}

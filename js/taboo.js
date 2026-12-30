// 禁忌クエスト：見上げるほど大きなバケモノに、1人から3人で挑む。レイドと同じ道（pair.js、trio.js）を通し、街を貸している人の端末が進める
// 怪物を足すとき：TITANS に体（beast: 1, raid: 1）、PHASE と CRY に知らせ、TABOO に1行。TABOO に出せる怪物がいない間は、どの画面にも「禁忌」は出ない
// 仮の怪物「模型」は、URL の最後に ?taboo を付けたときだけ出る。動きと重さを確かめるためのもので、賞金も記録もない
Object.assign(JOBS, { taboo: { name: '禁忌', tab: 'taboo', cls: 'boss', pay: 0, up: 0, n: 0, max: 4, text: d => `${d}に、名前を書いてはいけないものがいる。`, goal: '参加料 50,000 G を賭けて、バケモノを倒す' } });
MINATO.kind.taboo = ['この依頼書は、本当は棚から出してはいけないものです。', '足もとだけ見ていてください。上を見ると、足が止まりますから。', '……帰ってきたら、最初に私を呼んでください。約束ですよ。'];
// need: 解放に要る絶級の件数、all: 制限時間（秒）、fee: 参加料（戦いが始まるときに1人ずつ払う。勝てば戻り、負けると戻らない）、first と again: 賞金、xp: 経験値、perch: 足場の上にいられる秒数、safe: 大技の安全な円の広さ
const TABOOT = { need: 3, all: 600, fee: 50000, first: 300000, again: 150000, xp: 1500, perch: 1.6, safe: 5.5, part: .11 };
// id: 依頼の番号、beast: TITANS の番号、d と at: 現れる場所（屋根のない広場）、gun: 初めて倒すともらえる専用武器、mock: 試し用
const TABOO = [
  { id: 'tb0', beast: 'mock', d: 'yami', at: [-266, -98], title: '模型', text: '動きと重さを確かめるための、仮の体。賞金も記録もつかない。', mock: 1 },
];

// ---- 使いまわせる攻撃。怪物の atk に { ...BEASTKIT.stomp } のように入れ、足りない分だけ書き足す。part: その部位が壊れると使わなくなる ----
const BEASTKIT = {
  // いちばん近い足を高く上げて、踏みつける
  stomp: { d: 2.6, w: d => d < 26 ? 2.6 : 0, go(e) { const q = e.lead(.6, .4), i = e.foot(q); if (i < 0) return; const f = e.reach(i, q); e.swing(i, f.x, f.z, 1.25, 7); Haz.circle(f.x, f.z, 6, 1.25, e.dm(32), o => { e.quake(o, 1.5); Haz.ring(o.x, o.z, 24, 13, e.dm(15)); }); } },
  // 横なぎ。弧の上を、端から順に払う
  sweep: { d: 3.2, w: d => d < 24 ? 2.2 : 0, go(e) { const a = e.aimA(.2), s = Math.random() < .5 ? 1 : -1, l = clamp(e.dist, 9, 18); e.po2.open = 1; for (let i = -3; i <= 3; i++) { const b = a + i * s * .3, T = 1.1 + (i + 3) * .11; Haz.circle(e.p.x + Math.sin(b) * l, e.p.z + Math.cos(b) * l, 4, T, e.dm(27), o => e.quake(o, .4)); } e.q(1.1, () => { e.po2.spin = s; }); e.q(2.1, () => { e.po2.open = e.po2.spin = 0; }); } },
  // 吠える。跳んで越える輪が、続けて広がる
  roar: { d: 3.6, w: () => 1.8, go(e) { e.po2.howl = 1; Sound.play('down', { vol: 1, rate: .5 }); const n = e.phs ? 4 : 3; for (let i = 0; i < n; i++) e.q(.9 + i * .62, () => { Haz.ring(e.p.x, e.p.z, 34, 15, e.dm(17)); Post.shock(e.headP, 8, .8, .3); G.shake(.3); }); e.q(1 + n * .62, () => { e.po2.howl = 0; }); } },
  // がれきを、全員へ投げる
  rubble: { d: 3.2, w: () => 2, go(e) { e.po2.up = 1; const n = e.phs ? 5 : 3; for (let i = 0; i < n; i++) e.q(.3 + i * .4, () => { const s = e.headP.clone(); e.all(P => { const q = e.near(P, .6, i ? 3 : .4); Haz.rock(s, q.x, q.z, 1.25); Haz.circle(q.x, q.z, 3.3, 1.25, e.dm(23), o => e.quake(o, .5)); }); Sound.play('whiz', { vol: .7, pos: e.p, ref: 24, rate: .4 }); }); e.q(2.4, () => { e.po2.up = 0; }); } },
  // 巨体のまま突っこむ
  charge: { d: 4.2, w: d => d > 12 ? 2 : 0, go(e) { const a = e.aimA(.3), c = e.home0; let l = clamp(e.dist + 8, 14, 34); while (l > 6 && Math.hypot(e.p.x + Math.sin(a) * l - c.x, e.p.z + Math.cos(a) * l - c.z) > 27) l -= 2; e.want = a; e.po2.low = .5; const x = e.p.x, z = e.p.z; Haz.lane(x, z, a, l + 7, 9, 1.5, e.dm(38), () => { e.po2.low = 0; e.glide = { x, z, X: x + Math.sin(a) * l, Z: z + Math.cos(a) * l, t: 0, T: .75 }; Sound.play('train', { vol: .7, rate: .7 }); G.shake(.5); }); e.q(2.35, () => e.quake(e.p, 1.6)); } },
  // 光をなぎ払う。帯が扇に開いていく
  breath: { d: 4.4, w: () => 1.9, go(e) { const a0 = e.aimA(.1), s = Math.random() < .5 ? 1 : -1, n = e.phs ? 7 : 5; e.po2.howl = .7; for (let i = 0; i < n; i++) e.q(.3 + i * .3, () => { const a = a0 + (i - (n - 1) / 2) * .24 * s, x = e.p.x, z = e.p.z; Haz.lane(x, z, a, 46, 5, 1.05, e.dm(25), () => { Haz.beam(e.headP.clone(), new V3(x + Math.sin(a) * 46, .3, z + Math.cos(a) * 46), 1.6, .4); G.shake(.2); Sound.play('sniper', { vol: .5, rate: .5 }); }); }); e.q(1.4 + n * .3, () => { e.po2.howl = 0; }); } },
  // 空から降らせる。足もとと、まわりの両方へ
  rain: { d: 4, ph: 1, w: () => 1.8, go(e) { e.po2.up = .7; const c = e.home0, n = e.phs > 1 ? 7 : 5; for (let i = 0; i < n; i++) e.q(.2 + i * .38, () => { e.all(P => { const q = e.near(P, .7, i % 3 ? 3.4 : .2); drop(q); }); const a = rand(6.283), l = 24 * Math.sqrt(Math.random()); drop({ x: c.x + Math.sin(a) * l, z: c.z + Math.cos(a) * l }); }); const drop = q => Haz.circle(q.x, q.z, 3, 1.15, e.dm(22), o => { Haz.beam(new V3(o.x + 3, 30, o.z - 3), new V3(o.x, 0, o.z), 1, .34); e.quake(o, .35); }); e.q(3.3, () => { e.po2.up = 0; }); } },
};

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
  shift() { super.shift(); this.busy = 7.4; this.q(2, () => this.doom()); }
  doom() {
    const c = this.home0, n = Math.max(2, this.men().length), a0 = rand(6.283), L = []; for (let i = 0; i < n; i++) for (let k = 0; k < 40; k++) { const a = a0 + i / n * 6.283 + rand(-.5, .5), l = rand(13, 25), q = { x: c.x + Math.sin(a) * l, z: c.z + Math.cos(a) * l }; if (k < 39 && (World.grid[World.cell(q.x, q.z)] || Math.hypot(q.x - this.p.x, q.z - this.p.z) < 9)) continue; L.push(q); break; }
    this.po2.up = 1; this.po2.howl = 1; const f = [4.6, this.dm(75), ...L.slice(0, 3).flatMap(q => [q.x, q.z])]; Duo.fx('tbd', ...f); Taboo.doom(...f); this.q(4.7, () => { this.po2.up = this.po2.howl = 0; this.quake(this.p, 1.8); });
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
    this.broke |= 1 << p; const c = Duo.cast; Duo.cast = 1; const q = this.at(this.bones[this.D.parts[p].b], 0, 0, 0); FX.explode(q, true); FX.pops.add(q, POP.ring, 9, .5, this.D.col, { ring: 1 }); if (this.state !== 'enter') this.topple(5); G.banner(`${this.D.parts[p].n}を破壊!!`, '大きくよろめいた。弱点を撃て'); Sound.play('rare', { vol: .5 }); G.gun.supply(.2); Duo.cast = c; Pair.now();
  }
}

// ---- 仮の体。灰色の箱だけで作った四つ足。高さは約17m ----
Object.assign(TITANS, {
  mock: {
    name: '模型', en: 'MANNEQUIN', beast: 1, raid: 1, size: 1, hp: 56000, R: 2, dm: 1.2, ph: [.66, .33], cd: [1.5, 1.15, .85], spd: 3.4, near: 12, roam: 20, stride: 2.6, sole: 2.7, step: .74, lift: 2.4, weight: 1.2, col: [2.6, 2.6, 3], down: 1, face: [11, 9.5, 42],
    parts: [{ n: '角', b: 12 }, { n: '右前足', b: 5 }, { n: '左前足', b: 7 }, { n: '尾', b: 3 }],
    legs: [{ hip: [-3.4, 9.6, 4.2], rest: [-5, 6.4], u: 4, l: 5, L1: 5.6, L2: 6, hint: [-.7, .4, .6], part: 1 }, { hip: [3.4, 9.6, 4.2], rest: [5, 6.4], u: 6, l: 7, L1: 5.6, L2: 6, hint: [.7, .4, .6], part: 2 }, { hip: [-3.2, 9, -4.6], rest: [-4.8, -5.6], u: 8, l: 9, L1: 5.2, L2: 5.8, hint: [-.7, .3, -.7] }, { hip: [3.2, 9, -4.6], rest: [4.8, -5.6], u: 10, l: 11, L1: 5.2, L2: 5.8, hint: [.7, .3, -.7] }],
    geo() {
      const { A, L, end } = tiB(), G1 = 0x9a9aa4, G2 = 0x7c7c88, D = 0x4a4a56, W = 0xc8c8d0;
      A(0, chb(7, 5.4, 6.4, .8), xf(0, 0, 3.2), G1); A(0, chb(6, 4.6, 6.6, .7), xf(0, -.3, -3), G2); for (let i = 0; i < 4; i++) A(0, chb(1.2, 1.5, 1.1, .2), xf(0, 2.9 - i * .15, 4 - i * 2.7), W); A(0, chb(4.4, 3.2, 3, .5), xf(0, 1.4, 7), G2);
      A(1, chb(4.2, 3, 5, .6), xf(0, .4, 1.8), G1); A(1, chb(3, 1.2, 1.2, .2), xf(0, -.6, 4.4), D); for (const s of [-1, 1]) L(1, chb(.9, .5, .3, .1), xf(s * 1.3, .9, 4.35), 0xffffff); A(2, chb(3.4, 1, 4.2, .3), xf(0, -.4, 1.9), G2); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) A(2, new THREE.ConeGeometry(.3, 1.1, 5), xf(s * 1.3, .5, 1.6 + i * 1.6), W);
      for (let i = 0; i < 4; i++) A(3, chb(2.2 - i * .45, 2 - i * .4, 3.2, .3), xf(0, -i * .5, -1.4 - i * 2.9), i % 2 ? G2 : G1); for (const s of [-1, 1]) A(12, new THREE.ConeGeometry(.6, 4.4, 6), xf(s * 1.5, 1.8, 0, -.3, 0, -s * .4), W);
      for (const [u, l, a, b] of [[4, 5, 5.6, 6], [6, 7, 5.6, 6], [8, 9, 5.2, 5.8], [10, 11, 5.2, 5.8]]) { A(u, chb(2.4, a + .6, 2.6, .4), xf(0, -a / 2, 0), G1); A(l, chb(1.8, b - .6, 2, .35), xf(0, -b / 2, 0), G2); A(l, new THREE.OctahedronGeometry(1.35, 0), null, D); A(l, Cyl(1.5, 2.3, 1.3, 8), xf(0, -b + .6, 0), D); }
      L(13, new THREE.OctahedronGeometry(1.5, 0), null, 0xffffff); A(13, new THREE.TorusGeometry(1.8, .3, 6, 14), null, D); return end();
    },
    rig(e, B) { e.mesh.add(...B.slice(4, 12), B[0]); B[0].add(B[1], B[3], B[13]); B[1].add(B[2], B[12]); },
    pose(e, B) {
      const o = e.po, T = G.time, bob = e.feet ? e.feet.reduce((s, f) => s + f.y, 0) * .12 : 0, sink = o.low * 3.6 + o.hit * .8 - o.up * .8 - Math.min(.8, bob) + Math.sin(T * 1.1) * .12; B[0].position.set(0, 9.8 - sink, 0); B[0].rotation.set(-o.up * .16 + o.low * .08, 0, Math.sin(T * .9) * .015);
      B[1].position.set(0, 1.6, 8); B[1].rotation.set(.18 - o.howl * .55 + o.open * .2, clamp(e.look, -.7, .7), Math.sin(T * 1.3) * .03); B[2].position.set(0, -.8, .2); B[2].rotation.x = .12 + Math.max(o.howl * .75, o.up * .4) + Math.sin(T * 1.7) * .03; B[12].position.set(0, 1.9, 1); B[12].scale.setScalar(e.broke & 1 ? .001 : 1); B[3].position.set(0, .6, -6); B[3].rotation.set(.12, Math.sin(T * .8) * .2 + (o.spin || 0) * 1.2, 0); B[3].scale.setScalar(e.broke & 8 ? .4 : 1);
      B[13].position.set(0, -.6, 7.2); B[13].rotation.y = T; B[13].scale.setScalar(1 + Math.sin(T * 4) * .06 + o.low * .3); e.limbs(B, sink, !!e.posing);
    },
    hits: [[0, 0, 0, 3.6, 3.5], [0, 0, -.2, -2.6, 3.1], [1, 0, .3, 2, 2.4], [12, 0, 1.6, 0, 1.7, 0, 0], [5, 0, -1, 0, 1.6, 0, 1], [5, 0, -4, 0, 1.7, 0, 1], [7, 0, -1, 0, 1.6, 0, 2], [7, 0, -4, 0, 1.7, 0, 2], [9, 0, -1, 0, 1.6], [9, 0, -4, 0, 1.7], [11, 0, -1, 0, 1.6], [11, 0, -4, 0, 1.7], [3, 0, -.6, -4, 1.9, 0, 3], [3, 0, -1.4, -8, 1.4, 0, 3], [13, 0, 0, 0, 1.9, 1]], weak: 13, wk: [0, 0, 0],
    atk: { ...BEASTKIT, sweep: { ...BEASTKIT.sweep, part: 3 } },
  },
});
PHASE.mock = [['minato', 'surprise|大技が来ます！　青い円の中へ！', '第二段階', '青い円の中だけが助かる'], ['minato', 'surprise|もう一度来ます！　青い円の中へ！', '第三段階', '青い円の中だけが助かる']]; CRY.mock = 'これは模型です';
DUOPART.push('p0', 'p1', 'p2', 'p3', 'p4', 'p5');

const Taboo = {
  test: new URLSearchParams(location.search).has('taboo'), D: null, rings: [],
  get L() { return this._L ||= TABOO.filter(t => !t.mock || this.test); }, of(id) { return TABOO.find(t => t.id === id) || null; },
  // won: 倒した回数、best: 最速の秒
  fresh() { return { won: {}, best: {} }; },
  load(o) { const s = this.fresh(); if (o && typeof o === 'object') for (const t of TABOO) { const n = o.won?.[t.id], b = +o.best?.[t.id]; if (t.mock) continue; if (Number.isInteger(n) && n > 0) s.won[t.id] = Math.min(n, 9999); if (b > 0 && b <= TABOOT.all) s.best[t.id] = b; } return s; },
  get s() { return Hunter.s.taboo ||= this.fresh(); },
  // ---- 解放。一度倒した相手には、いつでも挑める ----
  left(t) { return t?.mock || this.s.won[t?.id] ? 0 : Math.max(0, TABOOT.need - Book.zn()); },
  gold(t) { return t.mock ? 0 : this.s.won[t.id] ? TABOOT.again : TABOOT.first; },
  make(id) { const t = this.of(id), d = t && [...DISTRICTS, ...WARDS, ...KWARDS, ...FWARDS].find(d => d.id === t.d), j = d && Roam.make('taboo', d, false, { at: { x: t.at[0], z: t.at[1] }, title: t.title, text: t.text, pay: 1, hard: 10, lv: 14 }); return j ? Object.assign(j, { id, reward: this.gold(t), face: t.beast }) : null; },
  board() { const L = Roam.list; for (const t of this.L) { const j = L.find(j => j.id === t.id); if (j) j.reward = this.gold(t); else if (Roam.job?.id !== t.id) { const j = this.make(t.id); if (j) L.push(j); } } },

  // ---- いまの戦い ----
  get job() { const j = Roam.job; return j?.kind === 'taboo' && j.stage === 'on' ? j : null; },
  get boss() { const j = this.job, e = Titan.now; return j?.up && e?.titan === this.of(j.id)?.beast ? e : null; },
  ready(j) { if (j.pre9) return; j.pre9 = 1; Titan.get(this.of(j.id).beast); Haz.init(); },
  // 親が進める
  run(j, dt, D) {
    const t = this.of(j.id); if (j.stage === 'go') { if (D < 200) this.ready(j); if (D > 62) return; this.ready(j); Object.assign(j, { time: TABOOT.all, left: 0, gap: 3.4, up: 0 }); for (const t of TURF) t.live = false; Pair.begin(j, 0, 0); G.banner(TITANS[t.beast].name, '地面が揺れている'); return Pair.now(); }
    if (!j.up) { if ((j.sk = (j.sk || 0) - dt) < 0) { j.sk = .8; G.shake(.3); Sound.play('body', { vol: 1, rate: .4 }); } if ((j.gap -= dt) > 0) return; j.up = 1; const e = Titan.get(t.beast), w = Titan.power(); e.spawn(j.x, j.z, j.lv, { k: 1 + (w - 1) * .5, pow: Math.sqrt(w) * 1.6 }); return Pair.now(); }
    const e = Titan.now; if (!e.alive) { if (!j.end) { j.end = 4.6; this.D = null; Pair.now(); } if ((j.end -= dt) <= 0) Roam.done(); return; }
    if ((j.time -= dt) <= 0) return Roam.fail('時間切れ。闇の中へ去っていった'); Pair.lost(j, dt, D);
  },
  // ---- 大技。安全な円は全員の画面に出し、痛みは各自が計算する ----
  doom(T, dmg, ...q) { const P = []; for (let i = 0; i + 1 < q.length && P.length < 3; i += 2) P.push({ x: q[i], z: q[i + 1] }); this.D = { t: 0, T, dmg, P }; Raid.quiet(() => G.banner('大技が来る!!', '青い円の中へ')); Sound.play('rise', { vol: .9, rate: .5 }); Sound.play('mark2', { vol: .8 }); },
  doomed(dt) {
    const D = this.D; for (const m of this.rings) m.visible = false; if (!D) return; const e = this.boss; if (!e?.alive) { this.D = null; return; } D.t += dt; const k = Math.min(1, D.t / D.T); D.P.forEach((q, i) => { const m = this.rings[i] ||= Raid.disc(); m.visible = true; m.position.set(q.x, .14, q.z); m.scale.setScalar(TABOOT.safe); m.fill.scale.setScalar(Math.max(.01, k)); m.children.forEach(c => c.material.color.set(0x40b0ff).multiplyScalar(1.7 + Math.sin(D.t * 9) * .4)); });
    if (k < 1) return; this.D = null; const P = G.player, C = e.headP; Post.burst(1); Post.impact(); G.shake(.9); Sound.play('boom', { vol: 1, rate: .6 }); Post.shock(C, 14, 1, .4); for (const q of D.P) FX.pops.add(new V3(q.x, .3, q.z), POP.puffring, 12, .5, [1, 2, 4], { ring: 1, flat: 1 }); if (P.hp > 0 && !Duo.out && !D.P.some(q => Math.hypot(P.p.x - q.x, P.p.z - q.z) < TABOOT.safe + .2)) G.hurt(D.dmg, e.p);
  },
  // ---- 子へ写す ----
  pack(j) { return [TABOO.findIndex(t => t.id === j.id), coRnd(j.time || 0), Titan.now?.broke || 0]; },
  read(j, e, was) { const t = Array.isArray(e) && TABOO[coNum(e[0], 0, TABOO.length - 1) | 0]; if (!t) { j.stage = 'go'; return; } j.id = t.id; j.face = t.beast; j.reward = this.gold(t); this.ready(j); if (j.stage !== 'on') return; j.time = coNum(e[1], 0, TABOOT.all); const b = Titan.get(t.beast), k = coNum(e[2], 0, 63) | 0; b.broke = k; if (was !== 'on') { Arena.clear(); Roam.ring(); } },
  tidy() { this.D = null; for (const m of this.rings) m.visible = false; },
  // 毎フレーム。全員の端末で動く
  tick(j, on, dt) {
    const b = $('bossbar'), e = this.boss; $('prog').hidden = true; if (on) this.bet(j); if (!on || !e) { b.hidden = true; return; } if (Duo.guest && e.alive) j.time = Math.max(0, j.time - dt); this.doomed(dt);
    if (!j.cut) { j.cut = 1; j.sup = 24; $('bossmk').dataset.t = e.titan; $('bossmk').innerHTML = e.D.ph.map(v => `<i style="left:${v * 100}%"></i>`).join(''); Music.play('boss'); Post.burst(1); G.gun.supply(.5); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 2); G.later(1.8, () => { if (this.boss === e && e.alive) Radio.cutin(e.D.name, Titan.face(e.titan), CRY[e.titan]); }); }
    b.hidden = !e.alive && e.dieT > 3; b.classList.remove('ally'); b.classList.add('titan'); b.classList.toggle('dn', e.downT > 0); $('bossname').textContent = e.D.name; $('bossfill').style.transform = `scaleX(${clamp(e.hp / e.maxHp, 0, 1)})`; $('bossst').style.transform = `scaleX(${clamp(e.stag / 100, 0, 1)})`;
    if (e.alive && (j.sup -= dt) < 0) { j.sup = 24; const q = G.gun; if (q.order.some(k => q.w[k].left < q.w[k].mag * 3)) { q.supply(.3); Raid.quiet(() => G.feed('弾薬を補給')); } }
  },
  role(j) { const P = G.player.p, e = this.boss, t = `　${mmss(Math.max(0, j.time))}`; if (!e) return ['地面が揺れている', null]; if (!e.alive) return ['討伐した', null]; if (this.D) { const q = this.D.P.slice().sort((a, b) => Math.hypot(P.x - a.x, P.z - a.z) - Math.hypot(P.x - b.x, P.z - b.z))[0], ok = Math.hypot(P.x - q.x, P.z - q.z) < TABOOT.safe; return [ok ? 'そのまま離れない' : `青い円の中へ　あと${Math.ceil(this.D.T - this.D.t)}秒`, ok ? null : q]; } return [(e.downT > 0 ? 'いま弱点を撃て' : `${j.title}を倒す`) + t, null]; },
  // ---- 参加料。自分の分を、自分の端末で払う。手持ちが足りない人は、賞金なしの助っ人になる ----
  short(j) { const t = this.of(j.id); return !!t && !t.mock && Hunter.s.money < TABOOT.fee; },
  bet(j) {
    if (j.bet || Duo.out) return; j.bet = 1; const t = this.of(j.id); if (!t || t.mock) return; if (this.short(j)) { j.help0 = 1; return Raid.quiet(() => G.feed('参加料が足りないので、賞金なしの助っ人で参加')); } Hunter.s.money -= TABOOT.fee; j.fee = TABOOT.fee; Hunter.save(); Sound.play('coin', { vol: .5 }); Raid.quiet(() => G.feed(`参加料 ${yen(TABOOT.fee)} を賭けた`));
  },
  back(j) { if (!j.fee) return 0; const n = j.fee; j.fee = 0; Hunter.s.money += n; Hunter.save(); return n; },
  // ---- 倒したあと。賞金は Roam.done が払う ----
  won(j) {
    const t = this.of(j.id), s = this.s, tm = Math.max(1, Math.round((TABOOT.all - j.time) * 10) / 10); if (!t) return; if (!t.mock) { const first = !s.won[t.id] && !j.help0, old = s.best[t.id], it = first && t.gun && ITEM[t.gun]; if (!j.help0) s.won[t.id] = (s.won[t.id] || 0) + 1; Life.stat('taboo'); if (!old || tm < old) s.best[t.id] = tm; if (it && !Hunter.s.owned[it.id]) { Hunter.s.owned[it.id] = 1; G.later(7, () => { Raid.quiet(() => G.banner(`「${it.name}」を手に入れた`, '禁忌を破った者だけの武器')); Sound.play('grand', { vol: .7 }); }); Link.note('request', `「${it.name}」を手に入れました`, `${t.title}を初めて倒した`, { go: 'request' }); } Hunter.save(); }
    G.later(3.4, () => Raid.quiet(() => G.banner(`討伐タイム ${Raid.time(tm)}`, t.mock ? '模型なので、記録と賞金はつかない' : s.best[t.id] === tm ? '自己ベスト' : `自己ベストは ${Raid.time(s.best[t.id])}`)));
  },
};
Quest.taboo = (j, dt, D) => Taboo.run(j, dt, D); Quest.taboo.own = 1;
if (Taboo.L.length) { TABS.push(['taboo', '禁忌']); HALLTAB.splice(HALLTAB.findIndex(t => t[0] === 'dire') + 1, 0, ['taboo', '禁忌']); }
if (TABOO.some(t => !t.mock)) FEATS.push({ id: 'tb1', g: 'foe', r: 4, name: '禁忌を破った者', text: '禁忌のバケモノを倒す', k: 'taboo', n: 1 });

// ---- ほかの仕組みへの差しこみ ----
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; }, W = j => j?.kind === 'taboo';
  wrap(Pair, 'is', (g, j) => g(j) || j?.J?.tab === 'taboo'); wrap(Pair, 'need', (g, j) => j.J.tab === 'taboo' ? 1 : g(j)); wrap(Pair, 'alone', g => W(Roam.job) && !Roam.job.mir ? undefined : g()); wrap(Pair, 'board', g => { g(); if (Roam.on) Taboo.board(); });
  Trio.taboo = 1; wrap(Trio, 'pack', (g, j) => W(j) ? Taboo.pack(j) : g(j)); wrap(Trio, 'read', (g, j, e, w) => W(j) ? Taboo.read(j, e, w) : g(j, e, w)); wrap(Trio, 'tick', (g, j, on, dt) => W(j) ? Taboo.tick(j, on, dt) : g(j, on, dt)); wrap(Trio, 'role', (g, j, L) => W(j) ? Taboo.role(j) : g(j, L)); wrap(Trio, 'tidy', g => { g(); Taboo.tidy(); });
  // 中身は、いつも表から作る。仲間が選んだものは、解放していなくても一緒に行ける
  wrap(Duo, 'job', (g, o) => W(o) ? Object.assign(Taboo.of(o.id) && Taboo.make(o.id) || {}, { pal: 1 }) : g(o)); wrap(Roam, 'build', (g, o) => W(o) ? Taboo.L.some(t => t.id === o.id) ? Taboo.make(o.id) : null : g(o));
  wrap(Quest, 'open2', (g, j) => W(j) ? !!j.pal || !Taboo.left(Taboo.of(j.id)) : g(j)); wrap(Quest, 'lock', (g, j, k) => W(j) ? [`絶級をあと${Taboo.left(Taboo.of(j.id))}件`, `絶級 あと${Taboo.left(Taboo.of(j.id))}件<small>${TABOOT.need}件で解放</small>`][+!!k] : g(j, k));
  wrap(Duo, 'play', (g, d) => { if (d[0] === 'tbd') return Taboo.doom(coNum(d[1], 1, 9), coNum(d[2], 0, 160), ...d.slice(3, 9).map(v => coNum(v, -600, 700))); if (d[0] === 'tbs') { const e = Titan.now; return e?.feet?.[d[1] | 0] && e.swing(d[1] | 0, coNum(d[2], -600, 700), coNum(d[3], -600, 700), coNum(d[4], .2, 3), coNum(d[5], 0, 12)); } return g(d); });
  wrap(Book, 'xp', (g, j) => W(j) ? Taboo.of(j.id)?.mock ? 0 : TABOOT.xp : g(j));
  wrap(Roam, 'done', function (g) { const j = this.job, ok = W(j) && !Duo.out; let n = 0; if (ok) { j.reward = j.help0 ? 0 : Taboo.gold(Taboo.of(j.id)); n = Taboo.back(j); } g(); if (ok) { Taboo.won(j); if (n) G.feed(`参加料 ${yen(n)} が戻った`); } });
  // 負け、中断、時間切れでは戻らない。友達とのつながりが切れて終わったときだけ返す
  wrap(Roam, 'fail', function (g, t) { const j = this.job; if (W(j) && j.fee) { if (/つながり/.test(t)) Taboo.back(j); else { j.fee = 0; G.feed(`参加料 ${yen(TABOOT.fee)} は戻らない`); } } g(t); });
  wrap(Roam, 'faint', function (g) { if (W(this.job)) this.job.fee = 0; g(); }); wrap(Roam, 'drop', function (g) { const j = this.job; if (W(j) && j.fee && j.mir && !Duo.out && Taboo.back(j)) G.feed('参加料が戻った'); g(); });
  wrap(Pair, 'deny', (g, j) => { if (W(j) && !j.pal && Taboo.short(j)) { G.banner('参加料が足りない', `手持ちに ${yen(TABOOT.fee)} が必要`); Sound.play('dry', { vol: .6 }); return true; } return g(j); });
  wrap(Titan, 'face', (g, id) => { const e = TITANS[id].beast && Titan.get(id); if (e) e.posing = 1; try { return g(id); } finally { if (e) e.posing = 0; } });
  wrap(Hunter, 'fresh', g => ({ ...g(), taboo: Taboo.fresh() })); wrap(Hunter, 'read', function (g, o) { g(o); this.s.taboo = Taboo.load(o.taboo); });
}

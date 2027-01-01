// 無限の塔：1階ごとに敵が強くなり、どこまで登れるかを競う。1〜3人。最高記録は名札に出る
// 通信と「倒れたとき」の決まりは、3人用の依頼（trio.js）と同じ道を通す。塔の階は、極光市と旧払暁市の間の空き地（街からは行けない）に1つだけ作り、敵と灯りの色と窓の外を替えて登ったように見せる
// 階の中身は階の番号だけで決まる。だれが登っても同じ相手なので、記録を比べられる
Object.assign(JOBS, { tower: { name: '無限の塔', tab: 'tower', cls: 'boss', pay: 0, up: 0, n: 0, max: 6, text: () => '1階ごとに敵が強くなる塔。登れるところまで登る。', goal: '登れるところまで登る' } });
HALLTAB.unshift(['tower', '塔']); MINATO.kind.tower = ['上の階から、まだ足音がします。何階まであるのか、図面には載っていません。', '無理だと思ったら、扉から降りてください。記録は残ります。'];

// 階の強さ。n: 階の番号。難しさを変えるときは、ここだけを直す
const TOWERK = {
  hp: n => .8 * 1.068 ** (n - 1), dm: n => .7 * 1.035 ** n, tdm: n => .8 * 1.02 ** n, boss: n => 900 * 1.08 ** n, titan: n => .42 * 1.062 ** n,
  count: n => Math.min(16, 5 + Math.floor(n * .3)), max: n => Math.min(6, 3 + Math.floor(n / 4)), men: [1, 1.5, 2],
  pay: n => Math.min(10000, 300 + 100 * n), prize: k => k * 10000, xp: n => Math.min(120, 12 + 2 * n), step: 10, rest: 4, pick: 14, top: 999,
};
// [この階から出る, 敵の種類]。刃物の敵は出さない
const TOWERFOE = [[1, 'gun'], [2, 'rush'], [4, 'bomber'], [6, 'shield'], [7, 'sniper'], [9, 'heavy'], [11, 'twin'], [13, 'medic'], [15, 'shade'], [17, 'flame'], [19, 'caller'], [22, 'veil'], [25, 'mortar'], [28, 'bulwark'], [36, 'oni']];
// 5階、15階、25階……の番人。BOOKBOSS の番号
const TOWERBOSS = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10], TOWERTI = ['iron', 'moth', 'wolf', 'king'];
// 11階から、ときどき階に付く異変
const TOWERMOD = [
  { id: 'hard', name: '鉄壁', text: '敵の体力が4割多い' }, { id: 'fast', name: '疾風', text: '敵の足が速い' }, { id: 'rage', name: '狂気', text: '敵の攻撃が3割重い' },
  { id: 'storm', name: '落雷', text: '床の赤い円に雷が落ちる' }, { id: 'dry', name: '枯渇', text: 'この階の前後は、弾の補給がない' }, { id: 'gold', name: '黄金', text: 'この階の賞金は2倍' },
];
// 2階ごとに3つから1つ選ぶ加護。max: 重ねられる数
const BLESS = [
  { id: 'pow', name: '強い火薬', text: '威力 +15%', max: 99 }, { id: 'head', name: '照準の冴え', text: '頭へのダメージ +25%', max: 8 }, { id: 'hp', name: '厚い上着', text: '体力の上限 +25', max: 12 }, { id: 'dr', name: '守りの札', text: '受ける痛み -7%', max: 5 },
  { id: 'spd', name: '軽い靴', text: '足の速さ +7%', max: 4 }, { id: 'rel', name: '慣れた手つき', text: 'リロードが12%速い', max: 4 }, { id: 'leech', name: '血の契り', text: '敵を倒すと体力 +6', max: 5 }, { id: 'ammo', name: '弾薬係', text: '階ごとの弾の補給が増える', max: 3 },
  { id: 'big', name: '大物狙い', text: '番人と大型への威力 +30%', max: 8 }, { id: 'full', name: '無傷の誇り', text: '体力が9割以上なら、威力 +20%', max: 5 }, { id: 'last', name: '背水', text: '体力が半分以下なら、威力 +35%', max: 5 }, { id: 'save', name: '予備の血', text: '倒れる寸前で、1度だけ踏みとどまる', max: 99 },
];
const TOWERCOL = [0xffb84a, 0x35d0dc, 0xff6ab0, 0x9a7aff, 0x4af0a0, 0xff5a4a];

const Tower = {
  X: 560, Z: 0, H: 22, in: false, on: false, got: {}, cl: 0, sel: 0, seen: '',
  // ---- 記録 ----
  fresh() { return { best: 0, solo: 0, runs: 0, floors: 0, won: {} }; },
  load(o) { const s = this.fresh(), n = v => Number.isFinite(v) && v >= 0 ? Math.min(1e6, Math.floor(v)) : 0; if (o && typeof o === 'object') { for (const k of ['best', 'solo', 'runs', 'floors']) s[k] = n(o[k]); s.best = Math.min(TOWERK.top, s.best); s.solo = Math.min(s.best, s.solo); for (let k = 1; k <= 10; k++) if (o.won?.[k * 10]) s.won[k * 10] = 1; } return s; },
  get s() { return Hunter.s.tower ||= this.fresh(); },
  // 途中から始められる階。集まった全員が、その手前まで登っていること
  starts() { const b = Math.min(this.s.best, ...Coop.here.map(m => m.card.w || 0)), L = [1]; for (let n = TOWERK.step; n <= b; n += TOWERK.step) L.push(n + 1); return L; },
  make(n = 1) { const L = this.starts(), f = L.includes(n) ? n : 1, d = DISTRICTS[0]; return { kind: 'tower', J: JOBS.tower, d, x: this.X, z: this.Z, lv: 1, hard: 5, title: JOBS.tower.name, text: '', reward: 0, stage: 'go', face: 0, t: 0, left: f, limit: 0, f0: f, pal: 1 }; },

  // ---- 階の中身。番号だけで決まる ----
  floor(n) {
    const C = this.fl ||= new Map(); if (C.has(n)) return C.get(n); const r = seeded(n * 7919 + 17), at = L => L[Math.floor(r() * L.length)], ti = n % 10 === 0, bs = n % 10 === 5, ok = TOWERFOE.filter(t => t[0] <= n).map(t => t[1]), mix = ['gun']; r(); for (let i = 0; i < Math.min(4, 1 + n / 6 | 0); i++) mix.push(at(ok.slice(-7))); const nw = TOWERFOE.find(t => t[0] === n); if (nw && nw[1] !== 'gun') mix.push(nw[1], nw[1]);
    const an = !ti && n > 10 && r() < .42 ? at(TOWERMOD) : null, F = { n, mix, an, boss: null, titan: ti ? TOWERTI[(n / 10 - 1) % 4] : '' }; if (bs) { const b = BOOKBOSS[TOWERBOSS[((n - 5) / 10) % TOWERBOSS.length]]; F.boss = { ...b, hp: TOWERK.boss(n) }; }
    F.count = ti ? n < 20 ? 0 : 4 : bs ? 3 + Math.min(6, n / 8 | 0) : TOWERK.count(n); F.hp = TOWERK.hp(n) * (an?.id === 'hard' ? 1.4 : 1); F.dm = (ti ? TOWERK.tdm(n) : TOWERK.dm(n)) * (an?.id === 'rage' ? 1.3 : 1); F.lv = Math.min(10, 2 + n / 3); F.name = ti ? TITANS[F.titan].name : bs ? b9(F.boss) : ''; C.set(n, F); return F; function b9(b) { return b.name; }
  },
  mod(j, k) { return this.floor(j.f).an?.id === k; },
  // 加護を選ぶ階か（2階ごと）
  due(j) { return j.ph === 0 && j.cl >= j.f0 && j.cl % 2 === 0; },

  // ---- 塔の階を作る ----
  inside(p) { return Math.abs(p.x - this.X) < this.H + 1 && Math.abs(p.z - this.Z) < this.H + 1 && Math.abs(p.y || 0) < 12; },
  build() {
    if (this.g) return; const { X, Z, H } = this, g = this.g = new THREE.Group(), b = new Builder(), A = (m, x, y, z, w, h, d, c, ry = 0) => b.add(m, Box(w, h, d), xf(X + x, y, Z + z, 0, ry), c), N = World.N, S = [];
    // 歩けるマスを開ける。物のある所はふさぐ
    const cell = (x0, z0, x1, z1, v) => { for (let j = Math.ceil(z0 - .5 - CITY.z0); j <= Math.floor(z1 - .5 - CITY.z0); j++) for (let i = Math.ceil(x0 - .5 - CITY.x0); i <= Math.floor(x1 - .5 - CITY.x0); i++) World.grid[j * N + i] = v; }, sol = (x, z, w, d, h, s) => { World.solid(X + x - w / 2, 0, Z + z - d / 2, X + x + w / 2, h, Z + z + d / 2, s); S.push([X + x - w / 2 - .42, Z + z - d / 2 - .42, X + x + w / 2 + .42, Z + z + d / 2 + .42]); };
    cell(X - H + .5, Z - H + .5, X + H - .5, Z + H - .5, 0); for (const s of [-1, 1]) { sol(0, s * (H + .4), H * 2 + 2, .8, 16, 'metal'); sol(s * (H + .4), 0, .8, H * 2 + 2, 16, 'metal'); }
    // 床。大きな石の板と、真ん中の輪
    A('metal', 0, -.3, 0, H * 2 + 2.4, .6, H * 2 + 2.4, 0x241f30); for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) { const w = H / 3; A('concrete', -H + (i + .5) * w, .02, -H + (k + .5) * w, w - .12, .04, w - .12, (i + k) % 2 ? 0x8f86a0 : 0x7d7490); }
    // 腰壁、柱、上の梁。間から、窓の外の街が見える
    for (const [s, r] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { const W = (a, y, w, h, d, c, m, o = 0) => r ? A(m, s * (H + .2 + o), y, a, d, h, w, c) : A(m, a, y, s * (H + .2 + o), w, h, d, c); W(0, .5, H * 2 + 1, 1, .5, 0x4c4460, 'plaster'); W(0, 1.03, H * 2 + 1, .08, .62, 0xc09040, 'metal'); W(0, 7.2, H * 2 + 1, .9, .7, 0x3a3450, 'plaster'); W(0, 6.7, H * 2 + 1, .1, .74, 0xc09040, 'metal'); for (let i = 0; i <= 6; i++) { const a = -H + i * H / 3; W(a, 3.9, .7, 5.8, .7, 0x4c4460, 'plaster'); W(a, 6.4, 1.2, .5, .8, 0x3a3450, 'plaster'); } }
    // 太い柱4本と、低い遮蔽物
    for (const x of [-9, 9]) for (const z of [-9, 9]) { A('plaster', x, 3.7, z, 1.7, 7.4, 1.7, 0x5c5474); A('concrete', x, .35, z, 2.1, .7, 2.1, 0x3a3450); A('metal', x, 7, z, 2.1, .4, 2.1, 0xc09040); sol(x, z, 2.1, 2.1, 8, 'concrete'); }
    for (const [x, z, w, d, h] of [[0, 13, 4.4, .9, 1.15], [0, -13, 4.4, .9, 1.15], [13.5, 0, .9, 4.4, 1.15], [-13.5, 0, .9, 4.4, 1.15], [16.5, 15.5, 2, 2, 1.5], [-16.5, -15.5, 2, 2, 1.5], [16.5, -15.5, 2.4, 1.2, 1.15], [-16.5, 15.5, 2.4, 1.2, 1.15]]) { A('plaster', x, h / 2, z, w, h, d, 0x6a6084); A('metal', x, h, z, w + .12, .08, d + .12, 0xc09040); sol(x, z, w, d, h + .04, 'concrete'); }
    // 昇降機の扉（南）。ここから降りられる
    A('metal', 0, 1.9, H - .02, 4.4, 3.8, .3, 0x2a2638); for (const s of [-1, 1]) A('metal', s * .95, 1.6, H - .2, 1.8, 3.1, .1, 0x8a7446); A('metal', 0, 3.5, H - .2, 4.2, .3, .16, 0xc09040); for (const q of S) cell(...q, 1);
    for (const q in b.parts) { const m = new THREE.Mesh(slim(b.geometry(q, UVS[q])), World.mats[q]); m.castShadow = m.receiveShadow = true; g.add(m); }
    // 階で色の替わる灯り
    { const L = new Builder(), l = (x, y, z, w, h, d) => L.add('m', Box(w, h, d), xf(X + x, y, Z + z), 0xffffff); for (const x of [-9, 9]) for (const z of [-9, 9]) for (const y of [1.1, 5.9]) l(x, y, z, 1.8, .1, 1.8); for (const s of [-1, 1]) { l(0, 6.55, s * (H - .1), H * 2, .07, .1); l(s * (H - .1), 6.55, 0, .1, .07, H * 2); l(s * 2.05, 1.7, H - .28, .08, 3.2, .06); } L.add('m', new THREE.RingGeometry(6.2, 6.45, 56).rotateX(-Math.PI / 2), xf(X, .055, Z), 0xffffff); L.add('m', new THREE.RingGeometry(4.9, 5, 56).rotateX(-Math.PI / 2), xf(X, .055, Z), 0xffffff); this.lit = new THREE.Mesh(L.geometry('m', 1), new THREE.MeshBasicMaterial({ color: TOWERCOL[0] })); g.add(this.lit); }
    // 扉の上の階の数字と、窓の外の街
    this.cv = document.createElement('canvas'); this.cv.width = 256; this.cv.height = 128; const t = this.tx = new THREE.CanvasTexture(this.cv); t.colorSpace = THREE.SRGBColorSpace; Range.board(t, 3.4, 1.7, X, 4.75, Z + H - .22, Math.PI, g, 1.4);
    const w = this.view = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 64, 48, 1, true), new THREE.MeshBasicMaterial({ map: this.town(), side: THREE.BackSide, transparent: true, fog: false, depthWrite: false })); w.position.set(X, 0, Z); w.renderOrder = -1; g.add(w); g.visible = false; G.scene.add(g);
  },
  // 窓の外：下は街、上は透けて空が見える
  town() {
    const c = document.createElement('canvas'), q = c.getContext('2d'), W = c.width = 2048, H = c.height = 512, r = seeded(41); for (const [col, lo, hi, base] of [['#8a5a8c', 90, 120, 150], ['#5a3a70', 60, 120, 90], ['#2a1c44', 30, 110, 40]]) { q.fillStyle = col; q.fillRect(0, H - base, W, base); for (let x = 0; x < W;) { const w = 22 + r() * 52, h = base + lo * r() + (r() < .12 ? hi : hi * .4 * r()); q.fillStyle = col; q.fillRect(x, H - h, w, h); if (col !== '#8a5a8c') { for (let y = H - h + 8; y < H; y += 11) for (let a = x + 5; a < x + w - 5; a += 9) if (r() < .3) { q.fillStyle = r() < .8 ? '#ffcf78' : '#7fe0ff'; q.globalAlpha = .5 + r() * .5; q.fillRect(a, y, 4, 5); } q.globalAlpha = 1; } x += w + r() * 8; } }
    const m = q.createLinearGradient(0, H - 260, 0, H); m.addColorStop(0, 'rgba(255,150,110,0)'); m.addColorStop(1, 'rgba(120,60,130,.55)'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = m; q.fillRect(0, H - 260, W, 260); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2; return t;
  },
  sign(n, t = `${n}F`) { if (this.sn === t) return; this.sn = t; const g = this.cv.getContext('2d'), c = '#' + this.col(n).toString(16).padStart(6, '0'); g.fillStyle = '#0c0a16'; g.fillRect(0, 0, 256, 128); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.font = '900 84px "Barlow Condensed","Zen Kaku Gothic New",sans-serif'; g.fillText(t, 128, 70); this.tx.needsUpdate = true; this.lit.material.color.set(this.col(n)).multiplyScalar(1.5); },
  col(n) { return TOWERCOL[Math.floor((n - 1) / 10) % TOWERCOL.length]; },

  // ---- 出入り ----
  // 塔の中にいるか。街の見た目を隠して、塔だけを描く
  veil(v) { if (this.in === v) return; this.in = v; if (this.g) this.g.visible = v; Range.veil(!v); document.body.classList.toggle('towering', v); },
  spawnAt() { const i = Math.max(0, Coop.no); return { x: this.X + [0, -1.8, 1.8][i % 3], z: this.Z + this.H - 3.4, yaw: 0 }; },
  enter(j) {
    this.build(); if (G.fading || G.state !== 'play') return; Sound.play('gate', { vol: .5 }); G.fade(() => {
      if (Roam.job !== j || Duo.out || G.state !== 'play') return; const d = this.on; Roam.arrive(this.spawnAt()); Arena.clear(); Offer.hide(); this.sign(j.f || j.f0 || 1); if (d) return; this.begin(j); });
  },
  // 登りはじめ。途中の階から始めるときは、そこまでの分の加護をまとめて受けとる
  begin(j) {
    this.on = true; this.got = {}; this.seen = ''; this.cl = j.cl ?? (j.f0 || 1) - 1; this.from = this.cl + 1; this.b0 = this.s.best; this.alone = Coop.size < 2; this.sum = 0; this.opt = null; this.top = 0; this.s.runs++; G.player.hp = G.maxHp; G.gun.supply(1); Life.stat('tower'); const n = this.cl >> 1; for (let i = 0; i < n; i++) this.bless(pick(this.deck()).id, 1); if (n) G.later(1.6, () => this.on && G.feed(`ここまでの加護を${n}個受けとった`));
  },
  // 終わり。加護を外して、結果を出す
  end() {
    if (!this.on) return; this.on = false; this.opt = null; this.draw(); const n = this.got.hp || 0, r = this.got.rel || 0; this.got = {}; if (r) this.reload(r, 0); G.mods = Hunter.mods(); G.maxHp -= n * 25; if (G.player.hp > G.maxHp) G.player.hp = G.maxHp; if (this.saver) { this.saver = 0; Roam.saver = 0; } $('bossbar').hidden = true;
    const e = Titan.now; if (e && !e.raid && this.ti && !(e.dieT > 0)) { e.alive = false; e.root.visible = false; if (e.tip) e.tip.visible = false; } this.ti = 0; Haz.clear(); this.result();
  },
  leave() { const go = () => { if (this.inside(G.player.p)) Roam.arrive({ ...Hall.DOOR, yaw: 0 }); }; G.fade(go); },
  // 毎フレーム、街の処理より先に動く。塔に入るべき人を入れ、終わった人を外へ出す
  watch(dt) {
    const j = Roam.job, T = j?.kind === 'tower', P = G.player, up = P.hp > 0 && !G.fading, here = this.in && this.inside(P.p); if (T && !Duo.out && up && !here && (!Coop.place || Hall.on)) return this.enter(j); if (here && (!T || Duo.out) && up) { if ((this.bye = (this.bye || 0) + dt) > .8) { this.bye = 0; this.leave(); } } else this.bye = 0;
    if (T && this.in) { Roam.area = areaAt(P.p.x, P.p.z); Roam.dist = districtAt(P.p.x, P.p.z); }
  },
  // 区画の壁の代わり。赤い壁は見せない
  // 遊佐 玄の依頼（yusa.js）も、この部屋を使う
  get live() { return this.on || (Yusa.up(Roam.job) && Roam.job.stage === 'on'); },
  ring() { if (Arena.c?.key !== 'tower') Arena.set(this.X, this.Z, 33, 'tower'); Arena.shut = this.live && this.in && !Duo.out; },
  spot() { const P = G.player.p; return this.in && this.live && Math.abs(P.x - this.X) < 2.2 && P.z > this.Z + this.H - 2.6 ? { id: this.ask > G.time ? 'twout2' : 'twout', act: 'twout', label: this.ask > G.time ? Coop.size > 1 ? '本当に全員で降りる' : '本当に降りる' : 'ここまでにして降りる' } : null; },
  out() { if (!(this.ask > G.time)) { this.ask = G.time + 3.5; Sound.ui('uiTap'); return; } this.ask = 0; Sound.ui('uiBack'); Duo.guest ? Duo.send('ak', ['quit']) : Roam.fail('塔を降りた'); },

  // ---- 親が進める ----
  run(j, dt, mine) {
    if (j.stage === 'go') { if (!this.in) return; for (const t of TURF) t.live = false; Object.assign(j, { stage: 'on', f: j.f0, cl: j.f0 - 1, ph: 0, gap: TOWERK.rest + 1, left: 0, up: 0 }); this.ok = new Set(); return Pair.now(); }
    if (j.ph === 0) { const M = Pair.men(); if (this.due(j) && M.length && M.every(m => this.ok.has(Math.max(0, m.no)))) j.gap = Math.min(j.gap, 1.2); if ((j.gap -= dt) <= 0) this.open(j); return; }
    const F = this.floor(j.f), t = F.titan ? Titan.now : null, b = F.boss ? G.bossE : null; if (j.left > 0 && mine.filter(e => !e.titan).length < (F.titan ? 3 : TOWERK.max(j.f) + Math.max(0, Pair.men().length - 1)) && (j.sp = (j.sp || 0) - dt) < 0) { j.sp = F.titan ? 9 : j.sp0 > 0 ? .25 : rand(.7, 1.6); j.sp0--; if (this.foe(j, F)) j.left--; }
    if (F.an?.id === 'storm' && (j.st = (j.st ?? 3) - dt) < 0) { j.st = rand(3.4, 5); Duo.each((P, hurt, i) => { const a = rand(6.283), l = rand(1.4), x = P.p.x + P.v.x * .6 + Math.sin(a) * l, z = P.p.z + P.v.z * .6 + Math.cos(a) * l; Haz.circle(x, z, 2.8, 1.25, 16, o => { Haz.beam(new V3(o.x, 24, o.z), new V3(o.x, 0, o.z), .5, .26); Sound.play('boom', { vol: .5, rate: 1.4, pos: new V3(o.x, 1, o.z), ref: 10 }); }); }); }
    if (t ? t.alive : (b?.alive && b.job) || mine.length || j.left > 0) { j.end = 0; return; } if ((j.end = (j.end || 0) + dt) < (t ? 3.4 : .7)) return; this.clear(j);
  },
  foe(j, F, boss) {
    const e = Roam.tag(Roam.foe({ x: this.X, z: this.Z }, 21, false, boss)); if (!e) return null; if (boss) { e.hp = e.maxHp = boss.hp * Duo.more(1.5); } if (F.an?.id === 'fast') e.T = { ...e.T, spd: e.T.spd * 1.35 }; e.spot = 1; const p = new V3(e.p.x, .1, e.p.z); FX.pops.add(p, POP.puffring, 4, .5, [2.4, 1.2, 2.8], { ring: 1, flat: 1 }); return e;
  },
  open(j) {
    const F = this.floor(j.f), k = TOWERK.men[Math.min(2, Math.max(0, Pair.men().length - 1))]; Haz.init(); Haz.clear(); Object.assign(j, { ph: 1, gap: 0, end: 0, sp: 0, st: 3, sp0: TOWERK.max(j.f), left: Math.round(F.count * k), hpx: F.hp, dmx: F.dm, mix: F.mix, lv: F.lv, up: F.boss || F.titan ? 1 : 0 }); G.wave = j.lv; for (const e of G.enemies) if (!e.alive && !e.titan) e.root.visible = false;
    if (F.boss) this.foe(j, F, F.boss); if (F.titan) { const q = TOWERK.titan(j.f); this.ti = 1; Titan.get(F.titan).spawn(this.X, this.Z, j.lv, { k: q, pow: Math.sqrt(Math.max(1, q)) }); } Pair.now();
  },
  clear(j) { this.ok.clear(); Haz.clear(); Object.assign(j, { cl: j.f, f: Math.min(TOWERK.top, j.f + 1), ph: 0, up: 0, left: 0, end: 0 }); j.gap = this.due(j) ? TOWERK.pick : TOWERK.rest; Pair.now(); },

  // ---- 子へ写す ----
  pack(j) { return j.stage === 'on' ? [j.f, j.ph, coRnd(j.gap || 0), j.cl, j.f0, j.left + G.enemies.filter(e => e.alive && e.job).length] : null; },
  read(j, e) {
    if (!Array.isArray(e)) { j.stage = 'go'; j.f0 ||= 1; return; } const n = (i, a, b) => coNum(e[i], a, b) | 0, f = n(0, 1, TOWERK.top), ph0 = j.ph; Object.assign(j, { f, ph: n(1, 0, 1), cl: n(3, 0, TOWERK.top), f0: n(4, 1, TOWERK.top), rem: n(5, 0, 99) }); j.gap = coNum(e[2], 0, 99); const F = this.floor(f); j.dmx = F.dm; if (j.ph !== ph0 && j.ph) { Haz.init(); if (F.titan) { this.ti = 1; Titan.get(F.titan); } }
  },

  // ---- 全員の端末で毎フレーム ----
  tick(j, on, dt) {
    if (!on || !this.on) return; this.ring(); if (Coop.size > 1) this.alone = false; if (Duo.guest && j.ph === 0) j.gap = Math.max(0, j.gap - dt); while (this.cl < j.cl) this.passed(j, ++this.cl, this.cl === j.cl);
    const F = this.floor(j.f), k = `${j.f}:${j.ph}`; if (k !== this.seen) { this.seen = k; if (j.ph) this.start(j, F); else if (this.due(j)) this.deal(); } if (this.opt && (j.ph || (j.gap < .4 && !(this.optT > G.time)))) this.choose(Math.random() * this.opt.length | 0, 1); this.draw(j);
    const y = -Math.min(34, (j.f - 1) * .85) - 2; this.view.position.y = this.sn0 !== this.g ? (this.sn0 = this.g, y) : damp(this.view.position.y, y, .9, dt); const c = { dawn: [1.25, 1.05, 1.15], noon: [1.5, 1.6, 1.9], dusk: [1.2, .95, 1], night: [.62, .6, .95] }[Life.phase()]; this.view.material.color.setRGB(...c);
    const b = $('bossbar'), T = F.titan && Titan.now, B = F.boss && G.bossE; $('prog').hidden = true; if (j.ph && T && T.titan === F.titan && T.root.visible) { b.hidden = !T.alive; b.classList.add('titan'); b.classList.remove('ally'); b.classList.toggle('dn', T.downT > 0); $('bossname').textContent = T.D.name; $('bossfill').style.transform = `scaleX(${clamp(T.hp / T.maxHp, 0, 1)})`; $('bossst').style.transform = `scaleX(${clamp(T.stag / 100, 0, 1)})`; } else if (j.ph && B?.alive && B.job) { b.hidden = false; b.classList.remove('titan', 'ally', 'dn'); $('bossname').textContent = F.boss.name; $('bossfill').style.transform = `scaleX(${clamp(B.hp / B.maxHp, 0, 1)})`; } else b.hidden = true;
    if (j.ph && T?.alive) { if ((this.sup -= dt) < 0) { this.sup = 22; if (G.gun.order.some(k => G.gun.w[k].left < G.gun.w[k].mag * 3)) { G.gun.supply(.25); G.feed('弾薬を補給'); } } }
  },
  start(j, F) {
    this.sign(j.f); this.sup = 22; G.banner(`${j.f}階`, F.an ? `異変「${F.an.name}」　${F.an.text}` : F.titan ? '大型の気配' : F.boss ? `番人　${F.boss.name}` : j.f === this.s.best + 1 && this.valid() ? '自己最高に挑戦' : '敵を全員倒す'); Sound.play('bolt', { vol: .7 });
    if (F.titan) { $('bossmk').dataset.t = F.titan; $('bossmk').innerHTML = TITANS[F.titan].ph.map(v => `<i style="left:${v * 100}%"></i>`).join(''); G.later(1.4, () => this.on && Radio.cutin(TITANS[F.titan].name, Titan.face(F.titan), `塔の${j.f}階に巣くう影`)); } else { $('bossmk').innerHTML = ''; $('bossmk').dataset.t = ''; } if (F.boss) G.later(.8, () => this.on && Radio.cutin(F.boss.name, Thumb.face(F.boss.geo), `${j.f}階の番人`));
  },
  // 記録に数えてよいか。自分の最高より先の階から混ざった人の分は、数えない
  valid() { return this.from <= this.b0 + 1; },
  // 1階登った。賞金と記録は、それぞれの端末で自分の分を受けとる
  passed(j, n, now) {
    const s = this.s, F = this.floor(n), k = Math.round(TOWERK.pay(n) * (F.an?.id === 'gold' ? 2 : 1) * (1 + G.mods.gold) * Duo.pay(j)); this.sum += k; this.top = n; Hunter.earn(k); s.floors++; Life.gain(TOWERK.xp(n)); let t = `賞金 +${yen(k)}`; if (this.valid()) { if (this.alone) s.solo = Math.max(s.solo, n); if (n > s.best) { s.best = n; t += '　自己最高'; } if (n % 10 === 0 && n <= 100 && !s.won[n]) { s.won[n] = 1; const w = TOWERK.prize(n / 10); Hunter.earn(w); this.sum += w; Link.note('request', `無限の塔　${n}階を突破`, `初めての到達　${yen(w)}`, { go: 'feats' }); t = `初めての${n}階　+${yen(k + w)}`; } }
    Life.stat('towerf'); Hunter.save(); if (!now) return; if (!this.floor(n).an || this.floor(n).an.id !== 'dry') { if (this.floor(n + 1).an?.id !== 'dry') G.gun.supply(n % 5 ? .4 + .2 * (this.got.ammo || 0) : 1); } if (n % 2 === 0) G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 1); if (G.player.hp > 0) G.player.hp = Math.min(G.maxHp, G.player.hp + G.maxHp * (n % 5 ? .25 : 1));
    if (n % 10 === 0 && Coop.on && j.falls > 0 && !Duo.out) { j.falls--; if (j.mir && Duo.fall) Duo.fall.n = j.falls; G.later(2.6, () => G.feed('復帰できる回数が1つ戻った')); } G.banner(`${n}階 突破!!`, t); Sound.play(n % 10 ? 'chime' : 'rare', { vol: .6 }); G.shake(.12);
  },

  // ---- 加護 ----
  deck() { return BLESS.filter(b => (this.got[b.id] || 0) < b.max && !(b.id === 'save' && Roam.saver)); },
  deal() { if (Duo.out) return; const L = this.deck(), o = []; while (o.length < 3 && L.length) o.push(L.splice(Math.random() * L.length | 0, 1)[0]); this.opt = o; this.optT = G.time + 3; Sound.play('coin', { vol: .4 }); },
  choose(i, auto) { const b = this.opt?.[i]; if (!b) return; this.opt = null; this.bless(b.id); G.feed(`${auto ? '時間切れ　' : ''}加護「${b.name}」　${b.text}`); Sound.play('swap', { vol: .6 }); Duo.guest ? Duo.send('ak', ['twok']) : this.ok?.add(0); this.draw(Roam.job); },
  bless(id) {
    const n = this.got[id] = (this.got[id] || 0) + 1; if (id === 'save') { Roam.saver = 1; this.saver = 1; return; } if (id === 'rel') this.reload(n - 1, n); G.mods = Hunter.mods(); if (id === 'hp') { G.maxHp += 25; if (G.player.hp > 0) G.player.hp += 25; }
  },
  // 持っている銃のリロードの時間を、加護の数に合わせる（銃を持ちなおすと Hunter.mods から計算される）
  reload(a, b) { const m = G.mods.reload - a * .12, k = (1 - m - b * .12) / (1 - m - a * .12); for (const q of G.gun.order) { const w = G.gun.w[q]; w.reload *= k; if (w.reloadE) w.reloadE *= k; } },
  mods(m) { const g = this.got; m.hp += 25 * (g.hp || 0); m.head += .25 * (g.head || 0); m.dr = Math.min(.85, m.dr + .07 * (g.dr || 0)); m.speed += .07 * (g.spd || 0); m.reload = Math.min(.8, m.reload + .12 * (g.rel || 0)); return m; },
  power(e) { const g = this.got, h = G.player.hp / G.maxHp; return (1 + .15 * (g.pow || 0)) * (e.titan || e.boss ? 1 + .3 * (g.big || 0) : 1) * (h >= .9 ? 1 + .2 * (g.full || 0) : 1) * (h <= .5 ? 1 + .35 * (g.last || 0) : 1); },

  // ---- 画面 ----
  // 加護の3枚。指でもキー（1〜3）でも選べる
  draw(j) {
    const el = this.el ||= (() => { const d = document.createElement('div'); d.id = 'twp'; d.hidden = true; d.onpointerdown = e => { if (e.pointerType !== 'mouse') return; e.stopPropagation(); const b = e.target.closest('[data-b]'); if (b) this.choose(+b.dataset.b[2]); }; $('bossbar').after(d); return d; })(); const o = this.on && this.opt; el.hidden = !o; document.body.classList.toggle('twpick', !!o); if (!o) { this.html = ''; return; }
    const h = o.map((b, i) => { const n = this.got[b.id] || 0; return `<button data-b="tw${i}"><i>${G.touch ? '' : i + 1}</i><b>${b.name}${n ? `<small>${n + 1}つ目</small>` : ''}</b><span>${b.text}</span></button>`; }).join(''); if (this.html !== h) { this.html = h; el.innerHTML = `<p>加護を1つ選ぶ<em class="num"></em></p><div>${h}</div>`; } const s = `あと${Math.ceil(j.gap)}秒`, m = el.querySelector('em'); if (m.textContent !== s) m.textContent = s;
  },
  result() {
    const s = this.s, n = this.top, up = this.valid() && n > this.b0, el = this.re ||= (() => { const d = document.createElement('div'); d.id = 'twr'; d.setAttribute('role', 'status'); $('bossbar').after(d); return d; })(); el.innerHTML = `<small>無限の塔</small><b class="num">${n || '–'}<i>階</i></b><p>${!n ? '最初の階で終わった' : up ? `自己最高を更新　前は${this.b0}階` : `自己最高は${s.best}階${this.valid() ? '' : '（途中から加わった分は、記録に数えない）'}`}</p>${this.sum ? `<p>受けとった賞金　${yen(this.sum)}</p>` : ''}`; el.classList.toggle('up', up); el.hidden = false; document.body.classList.add('twres'); clearTimeout(this.rt); this.rt = setTimeout(() => { el.hidden = true; document.body.classList.remove('twres'); }, 7500); Sound.play(up ? 'rare' : 'chime', { vol: .6 }); Life.check(); Hunter.save();
  },
  role(j) { if (j.stage !== 'on' || !this.on) return ['塔へ入る', null]; if (!j.ph) return [this.opt ? `次は${j.f}階　加護を選ぶ` : `次は${j.f}階　あと${Math.ceil(j.gap)}秒`, null]; const F = this.floor(j.f), n = Duo.guest ? j.rem || 0 : j.left + G.enemies.filter(e => e.alive && e.job).length; return [`塔 ${j.f}階　${F.titan ? '大型を倒す' : `残り ${n}人`}${F.an ? `　${F.an.name}` : ''}`, null]; },

  // ---- 集会所の画面 ----
  rank() {
    const L = [{ n: Card.mine().n, w: this.s.best, o: this.s.solo, me: 1, c: Card.mine() }], k = new Set(); for (const f of Pals.s.fr) { const c = Pals.card(f); k.add(c.n); L.push({ n: c.n, w: c.w || 0, o: c.o || 0, c }); } for (const m of Coop.L) if (!k.has(m.card.n)) L.push({ n: m.card.n, w: m.card.w || 0, o: m.card.o || 0, c: m.card }); return L.sort((a, b) => b.w - a.w || b.o - a.o).slice(0, 12);
  },
  page() {
    const s = this.s, S = this.starts(), sel = S.includes(this.sel) ? this.sel : S.at(-1), p = Hall.pick, on = p?.kind === 'tower' && p.f0 === sel, nx = [...Array(10)].map((_, i) => (i + 1) * 10).find(n => !s.won[n]), F = nx && this.floor(nx), L = this.rank(); this.sel = sel; let q = 0, w0 = -1;
    return `<section class="twtop"><div class="twbest"><small>自己最高</small><b class="num">${s.best}<i>階</i></b><span>ひとりで ${s.solo}階</span></div><div><p>1階ごとに敵が強くなる塔です。1人から3人まで登れます。</p><div class="twst"><span>はじめる階</span>${S.slice(-5).map(n => `<button data-tw="${n}" aria-pressed="${n === sel}">${n}階</button>`).join('')}<button data-twgo="${sel}" class="go" ${on ? 'disabled' : ''}>${on ? '選択中' : 'これにする'}</button></div>${nx ? `<p class="twnx">次の目標　<b>${nx}階</b>　${F.name}　初めて倒すと ${yen(TOWERK.prize(nx / 10))} と称号</p>` : ''}</div></section>
      <h4 class="rdh">到達階の順位<span>自分とフレンド</span></h4><ol class="twrk">${L.map((c, i) => { if (c.w !== w0) { q = i + 1; w0 = c.w; } return `<li class="${c.me ? 'me' : ''}"><i class="num">${c.w ? q : '–'}</i>${Card.icon(c.c)}<b>${c.n}</b><span>ひとりで ${c.o}階</span><em class="num">${c.w}<small>階</small></em></li>`; }).join('')}</ol>${L.length < 2 ? '<p class="rdn">フレンドを登録すると、ここに並びます。</p>' : ''}
      <ul class="twrl"><li>階を登るたびに賞金が入ります。受けとった分は、倒れても減りません。仲間と登るときは、倒れるたびに次の階からの賞金が15%ずつ減ります。</li><li>2階ごとに、3つの加護から1つを選べます。加護は塔の中だけで効きます。</li><li>5階、15階、25階には番人、10階ごとに大型が出ます。11階からは、階に異変が付くことがあります。</li><li>10階ごとに、次から途中の階で始められます。全員がそこまで登っている必要があります。</li><li>ひとりなら、倒れたら終わりです。仲間がいれば2回まで復帰できます。扉からいつでも降りられます。</li></ul>`;
  },
};
Quest.tower = (j, dt, D, mine) => Tower.run(j, dt, mine); Quest.tower.own = 1;
FEATS.push({ id: 'tw10', g: 'skill', r: 1, name: '十階の眺め', text: '無限の塔で10階を突破する', f: () => Tower.s.best, n: 10 }, { id: 'tw20', g: 'skill', r: 2, name: '雲に届く者', text: '無限の塔で20階を突破する', f: () => Tower.s.best, n: 20 }, { id: 'tw30', g: 'skill', r: 3, name: '雲上の賞金稼ぎ', text: '無限の塔で30階を突破する', f: () => Tower.s.best, n: 30 }, { id: 'tw50', g: 'skill', r: 4, name: '天井知らず', text: '無限の塔で50階を突破する', f: () => Tower.s.best, n: 50 }, { id: 'tws20', g: 'skill', r: 3, name: '独りの高み', text: '無限の塔で、ひとりで20階を突破する', f: () => Tower.s.solo, n: 20 });
MSGS.push({ id: 'a40', from: 'minato', if: () => Life.n('jobs') > 2, t: ['街の外れに、だれも最上階を見たことのない塔があります。', '集会所の掲示板から入れます。ひとりでも、三人でも。何階まで行けたか、名札に書いておきますね。'], g: ['map', 'central', '中央繁華街を見る'] });
Roam.DO.twout = () => Tower.out(); Roam.ACT.twout = Roam.ACT.quit;

// ---- ほかの仕組みへの差しこみ ----
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; }, W = j => j?.kind === 'tower';
  wrap(Pair, 'is', (g, j) => g(j) || j?.J?.tab === 'tower'); wrap(Pair, 'need', (g, j) => j.J.tab === 'tower' ? 1 : g(j)); wrap(Pair, 'ring', (g, j) => W(j) ? (Tower.ring(), true) : g(j)); wrap(Pair, 'alone', g => W(Roam.job) && !Roam.job.mir ? undefined : g()); wrap(Pair, 'asked', (g, j, k, m) => W(j) ? void (k === 'twok' && Tower.ok?.add(m.no)) : g(j, k, m));
  Trio.tower = 1; wrap(Trio, 'pack', (g, j) => W(j) ? Tower.pack(j) : g(j)); wrap(Trio, 'read', (g, j, e, w) => W(j) ? Tower.read(j, e) : g(j, e, w)); wrap(Trio, 'tick', (g, j, on, dt) => W(j) ? Tower.tick(j, on, dt) : g(j, on, dt)); wrap(Trio, 'role', (g, j, L) => W(j) ? Tower.role(j) : g(j, L)); wrap(Trio, 'tidy', g => { g(); Tower.end(); });
  wrap(Duo, 'job', (g, o) => W(o) ? Tower.make(coNum(o.left, 1, TOWERK.top) | 0) : g(o)); wrap(Roam, 'build', (g, o) => W(o) ? null : g(o)); wrap(Again, 'keep', (g, j) => W(j) ? undefined : g(j)); wrap(Again, 'lost', (g, j) => W(j) ? undefined : g(j));
  // 集会所の画面を開いたままの子も、出発で街へ戻す
  wrap(Duo, 'read', (g, o) => { const n = Roam.job; g(o); if (W(Roam.job) && Roam.job !== n && G.state === 'hall') { Home.street = false; Link.closing = true; Roam.back(); Link.closing = false; } });
  wrap(Hall, 'depart', function (g) { const j = this.pick; if (!W(j)) return g(); if (G.fading) return; this.ready.clear(); this.cd = 0; if (G.state !== 'play') { Home.street = false; Link.closing = true; Roam.back(); Link.closing = false; } Tower.build(); Sound.play('gate', { vol: .5 }); G.fade(() => { if (Roam.job) return; const f = Tower.make(j.f0); this.quit(); Muster.take(f); if (Roam.job !== f) return; Muster.others(Coop.L.filter(m => [1, 3].includes(m.info.place)), Hall.DOOR, { ...Hall.DOOR, title: f.title }); Roam.arrive(Tower.spawnAt()); Offer.hide(); Tower.sign(f.f0); Tower.begin(f); G.banner('無限の塔', `${f.f0}階から登る`); }); });
  wrap(Hall, 'click', function (g, e) { const d = e.target.closest('button')?.dataset; if (d?.tw) { Tower.sel = +d.tw; Sound.ui('uiTap'); return this.draw(); } if (d?.twgo) return this.choose(Tower.make(+d.twgo)); g(e); });
  wrap(Hall, 'pack', function (g) { const o = g(); if (o && W(this.pick)) o[0][8] = this.pick.f0; return o; }); wrap(Hall, 'read', function (g, d) { g(d); if (W(this.pick)) this.pick.f0 = coNum(d[0][8], 1, TOWERK.top) | 0; });
  wrap(Roam, 'tick', (g, dt) => { Tower.watch(dt); g(dt); }); wrap(Roam, 'place', (g, q) => { g(q); Tower.veil(!!Tower.g && Tower.inside(q)); });
  wrap(Roam, 'fail', function (g, t) { if (!W(this.job)) return g(t); Duo.over('fail', t); Duo.cast = 0; this.drop(); Hunter.save(); G.banner(t, '記録は名札に残る'); this.evT = rand(60, 90); });
  wrap(Roam, 'faint', g => { const t = Tower.on; g(); if (t) Tower.end(); });
  wrap(Roam, 'show', (g, s) => g(Tower.in ? Tower.spot() : s));
  wrap(World, 'cull', (g, ...a) => Tower.in ? undefined : g(...a)); wrap(Arena, 'near', g => Arena.c?.key === 'tower' ? false : g()); wrap(Arena, 'tick', (g, dt) => { g(dt); if (Arena.c?.key === 'tower' || Tower.in) Arena.m.visible = false; });
  wrap(Saga, 'phase', (g, e, n) => { if (!W(Roam.job)) return g(e, n); G.gun.supply(.2); G.banner('大型の動きが変わった', '気をつけろ'); });
  wrap(Hunter, 'mods', g => { const m = g(); return Tower.on ? Tower.mods(m) : m; });
  wrap(G, 'damage', (g, e, n, dir, part, kind) => g(e, Tower.on && !Duo.by && kind !== 'ally' && !e.mark ? n * Tower.power(e) : n, dir, part, kind));
  wrap(G, 'credit', (g, e, hd, ally) => { g(e, hd, ally); const n = Tower.on && !ally && Tower.got.leech, P = G.player; if (n && P.hp > 0) P.hp = Math.min(G.maxHp, P.hp + 6 * n); });
  wrap(G, 'press', (g, b, on, el) => /^tw\d$/.test(b) ? void (on && Tower.choose(+b[2])) : g(b, on, el));
  addEventListener('keydown', e => { const n = /^Digit([123])$/.exec(e.code); if (n && Tower.opt && G.state === 'play') { e.stopImmediatePropagation(); if (!e.repeat) Tower.choose(n[1] - 1); } }, true);
  // 名札：w が最高の階、o がひとりでの最高
  const f = v => Number.isFinite(v) ? clamp(v | 0, 0, TOWERK.top) : 0; wrap(Card, 'read', (g, o) => ({ ...g(o), w: f(o?.w), o: f(o?.o) })); wrap(Card, 'mine', g => ({ ...g(), w: Tower.s.best, o: Tower.s.solo })); wrap(Card, 'view', (g, c) => c.w ? g(c).replace('<i class="num">', `<em class="twb">塔<b class="num">${c.w}</b>階</em><i class="num">`) : g(c));
  wrap(Hunter, 'fresh', g => ({ ...g(), tower: Tower.fresh() })); wrap(Hunter, 'read', function (g, o) { g(o); this.s.tower = Tower.load(o.tower); });
}

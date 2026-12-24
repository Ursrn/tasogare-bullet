// 自由探索：街を歩き、賞金首や緊急の仕事に出会う
const ROAM = { id: 'roam', type: 'roam', name: '自由探索', lv: 2, reward: 0, face: 0 };
const WANTED = [
  { name: '早耳のサブ', geo: 0, hp: 420, burst: 2, dmg: 1 }, { name: '赤髪のミオ', geo: 1, hp: 480, burst: 3, dmg: 1 }, { name: '白服のドク', geo: 2, hp: 520, burst: 2, dmg: 1.05 },
  { name: '夜回りのギン', geo: 0, hp: 560, burst: 4, dmg: 1.05 }, { name: '火薬屋テツ', geo: 1, hp: 620, burst: 5, dmg: 1.05 }, { name: '静かなるハク', geo: 2, hp: 660, burst: 3, dmg: 1.1 },
];
const DREAD = [{ name: '椿組の用心棒', geo: 3, hp: 1700, burst: 6, dmg: 1.2 }, { name: '鉄仮面の二番手', geo: 4, hp: 2300, burst: 8, dmg: 1.2 }, { name: '宵闇のシグレ', geo: 5, hp: 2100, burst: 7, dmg: 1.3 }];
// pay: 報酬の基準。地区の危なさ1段ごとに増える。既存の依頼（400〜6000 G）より少し控えめにする
const JOBS = {
  bounty: { name: '賞金首の討伐', cls: 'boss', pay: 380, up: 90, n: 3, max: 4, text: d => `${d}に潜む賞金首と、その手下を倒す。`, goal: '賞金首を倒す' },
  sweep: { name: '武装集団の掃討', cls: 'kill', pay: 260, up: 90, n: 6, max: 5, text: d => `${d}で暴れる一団を全員倒す。`, goal: '全員倒す' },
  hold: { name: '敵拠点の制圧', cls: 'survive', pay: 380, up: 100, n: 8, max: 5, text: d => `${d}の溜まり場に踏み込み、25秒おさえる。`, goal: '光の輪の中で25秒おさえる' },
  chase: { name: 'ターゲットの追跡', cls: 'rush', pay: 360, up: 80, n: 1, max: 1, text: d => `${d}で目撃された運び屋を、逃げ切られる前に倒す。`, goal: '逃げる運び屋を倒す' },
  rush: { name: '緊急依頼', cls: 'rush', pay: 450, up: 110, n: 5, max: 5, limit: 100, text: d => `${d}で襲撃。時間内に駆けつけて全員倒す。`, goal: '時間内に全員倒す' },
  dread: { name: '高危険度の特殊依頼', cls: 'boss', pay: 1700, up: 200, n: 7, max: 5, text: d => `${d}の大物。体力も手下も、並の賞金首とは違う。`, goal: '大物を倒す' },
};
const Roam = {
  on: false, job: null, list: [], pin: null, at: { x: -39.4, z: -2.5, yaw: -Math.PI / 2 },
  get city() { return Hunter.s.city ||= {}; },
  start() { // 前にいた場所から続ける
    this.on = true; this.job = null; this.got = { jobs: 0, pay: 0 }; this.evT = 45; this.grT = 6; this.dist = null; this.dT = 0; this.fight = 0; this.caches = {}; this.full = 0; this.act = null; this.board(true); G.sortie(ROAM); this.place(this.at); Env.auto = true; Env.left = 210; Env.wleft = 90 + rand(60); Env.set(this.city.time in TIMES ? this.city.time : 'dusk', 'clear', true); Music.play('home');
  },
  place(q) { const P = G.player; P.p.set(q.x, q.y || 0, q.z); P.yaw = q.yaw; P.pitch = 0; P.eye.set(q.x, (q.y || 0) + 1.65, q.z); G.body.reset(q.yaw + Math.PI); },
  stop() { this.keep(); this.on = false; this.job = null; Env.auto = false; $('act').hidden = $('mark').hidden = $('dist').hidden = true; $('prog').hidden = true; World.siteM.visible = false; G.bossE.home = null; },
  keep() { const P = G.player.p; if (!City.here && P.y > -.2 && P.y < .3) this.at = { x: P.x, z: P.z, yaw: G.player.yaw }; this.city.time = Env.time; Hunter.save(); },
  // ---- 毎フレーム ----
  tick(dt) {
    const P = G.player.p, d = districtAt(P.x, P.z); if (d !== this.dist) { if ((this.dT += dt) > .8 || !this.dist) { this.dist = d; this.dT = 0; const e = $('dist'); e.hidden = false; e.innerHTML = `<b>${d.name}</b><i>${d.en}</i>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); } } else this.dT = 0;
    if (Env.said) { Env.said = 0; G.feed({ clear: `${TIMES[Env.time].name}になった`, rain: '雨が降りはじめた', fog: '霧が出てきた' }[Env.weather]); }
    const hot = G.enemies.some(e => e.alive && !e.calm && (e.see || e.flee)); this.fight = hot ? 7 : Math.max(0, this.fight - dt); Music.play(this.fight ? (this.job?.kind === 'dread' && this.job.stage === 'on' ? 'boss' : 'battle') : 'home'); if (this.full > 0 && (this.full -= dt) <= 0) { G.maxHp -= 25; G.player.hp = Math.min(G.player.hp, G.maxHp); G.feed('ラーメンの元気が切れた'); }
    this.seek(); if (this.job) this.work(dt); else { G.wave = d.danger * 2; if ((this.evT -= dt) < 0 && !this.fight && !City.here) this.event(); }
    if ((this.grT -= dt) < 0) { this.grT = 4; this.street(d); } this.mark();
    for (const e of G.enemies) if (e.alive && e.calm && !e.seen0) { e.seen0 = 1; }
  },
  // 街角にたむろする一団。近づくか撃つまでは襲ってこない
  street(d) {
    const P = G.player.p, D = e => Math.hypot(e.p.x - P.x, e.p.z - P.z); for (const e of G.enemies) if (e.alive && !e.job && D(e) > 95) { e.alive = false; e.root.visible = false; }
    if (this.job?.stage === 'on' || this.fight || City.here || P.y < -1 || G.enemies.some(e => e.alive && !e.job)) return; if (Math.random() > .3) return;
    const a = this.spot(P.x, P.z, 48, 80); if (!a) return; const n = Math.max(2, d.foes - (Math.random() * 2 | 0)); G.wave = d.danger * 2; for (let i = 0; i < n; i++) this.foe(a, 5, true);
  },
  // 見通しのよい、プレイヤーから離れた場所
  spot(x, z, a, b, dist) {
    let best = null, bs = -1; for (let i = 0; i < 40; i++) { const q = dist ? World.pos(World.around(lerp(dist.x0 + 14, dist.x1 - 14, Math.random()), lerp(dist.z0 + 14, dist.z1 - 14, Math.random()), 9)) : World.pos(World.around(x + 0, z, b)), l = Math.hypot(q.x - x, q.z - z); if (l < a || (!dist && l > b)) continue; let s = 0; for (let k = 0; k < 12; k++) { const t = k / 12 * 6.283; for (const r of [3, 6]) if (!World.grid[World.cell(q.x + Math.cos(t) * r, q.z + Math.sin(t) * r)]) s++; } if (PLACES.some(p => q.x > p.x0 - 2 && q.x < p.x1 + 2 && q.z > p.z0 - 2 && q.z < p.z1 + 2)) s -= 12; s += Math.random() * 3; if (s > bs) { bs = s; best = q; } } return best;
  },
  foe(at, r, calm, boss) {
    let e = boss ? G.bossE : G.enemies.find(e => !e.isBoss && !e.root.visible) || G.enemies.find(e => !e.isBoss && !e.alive) || G.enemies.find(e => !e.isBoss && e.alive && !e.job && !e.see); if (!e) return null; if (boss) e.boss = boss;
    const P = G.player.p; let q; for (let i = 0; i < 12; i++) { q = World.pos(World.around(at.x, at.z, r)); if (Math.hypot(q.x - P.x, q.z - P.z) > 15 && !(Math.hypot(q.x - P.x, q.z - P.z) < 50 && World.los(new V3(q.x, 1.5, q.z), G.player.eye))) break; }
    e.spawn(q.x, q.z, G.wave); e.home = { x: at.x, z: at.z, r: Math.max(9, r) }; if (calm) { e.calm = true; e.state = 'calm'; e.yaw = rand(6.28); e.path = []; e.idle = rand(1, 5); } return e;
  },
  alert(p, r) { for (const e of G.enemies) if (e.alive && e.calm && Math.hypot(e.p.x - p.x, e.p.z - p.z) < r) { e.calm = false; if (!e.flee) e.goto(); } },
  // ---- 仕事 ----
  make(kind, d, near) {
    const J = JOBS[kind], P = G.player.p, danger = d.danger, q = near ? this.spot(P.x, P.z, 55, 110) || this.spot(P.x, P.z, 40, 130) : this.spot(P.x, P.z, 60, 0, d); if (!q) return null; if (near) d = districtAt(q.x, q.z); const b = kind === 'dread' ? pick(DREAD) : kind === 'bounty' || kind === 'chase' ? pick(WANTED) : null;
    return { kind, J, d, x: q.x, z: q.z, lv: kind === 'dread' ? 8 : 1 + danger * 2, boss: b, title: b && kind !== 'chase' ? b.name : J.name, reward: Math.round((J.pay + J.up * (danger - 1) + rand(50)) / 10) * 10, stage: 'go', face: b ? b.geo : (Math.random() * 3) | 0, t: 0, left: J.n, limit: J.limit || 0 };
  },
  board(fresh) { if (!fresh && this.list.length > 2) return; const ds = DISTRICTS.slice().sort(() => Math.random() - .5), ks = ['bounty', 'sweep', 'hold', 'chase', 'bounty', 'dread']; this.list = ks.map((k, i) => this.make(k, k === 'dread' ? pick(DISTRICTS.filter(d => d.danger > 2)) : ds[i])).filter(Boolean); },
  take(j) { if (this.job) this.drop(); this.job = j; this.pin = null; this.list = this.list.filter(q => q !== j); G.banner(j.title, `${j.d.name}　${yen(j.reward)}`); Sound.play('swap', { vol: .6 }); },
  event() { // 歩いているときに、ふいに起こる仕事
    this.evT = rand(70, 130); const k = pick(['rush', 'bounty', 'rush', 'chase', 'sweep']), j = this.make(k, this.dist, true); if (!j) return; j.sudden = true; j.life = 170; this.job = j; G.banner(k === 'rush' ? '緊急依頼!!' : k === 'bounty' ? '賞金首を発見!!' : j.J.name, `${j.title === j.J.name ? j.J.goal : j.title}　${yen(j.reward)}`); Sound.play('coin', { vol: .7 }); Post.burst(.5);
  },
  drop() { for (const e of G.enemies) if (e.job) { e.job = false; if (e.isBoss || e.flee) { e.alive = false; e.root.visible = false; } e.flee = null; } this.job = null; $('bossbar').hidden = true; $('prog').hidden = true; World.siteM.visible = false; },
  work(dt) {
    const j = this.job, J = j.J, P = G.player.p, D = Math.hypot(P.x - j.x, P.z - j.z), mine = G.enemies.filter(e => e.alive && e.job); G.wave = j.lv; if (j.limit && (j.limit -= dt) <= 0) return this.fail('間に合わなかった'); if (j.sudden && j.stage === 'go' && !j.limit && (j.life -= dt) < 0) return this.fail('相手は去っていった');
    if (j.stage === 'go') { if (D < 74) { j.stage = 'on'; for (const e of G.enemies) if (e.alive && !e.see && !e.isBoss) { e.alive = false; e.root.visible = false; } const c = j.kind !== 'rush'; for (let i = 0; i < Math.min(J.max, j.left); i++) if (j.kind !== 'chase' && this.tag(this.foe(j, 9, c))) j.left--; if (j.boss) { const b = this.tag(this.foe(j, 3, true, j.kind === 'chase' ? { ...j.boss, hp: 420 + j.lv * 20, burst: 1 } : j.boss)); if (b && j.kind === 'chase') { b.flee = { i: 0, far: 0 }; j.left = 0; } } if (j.kind === 'hold') { j.gauge = 0; const m = World.siteM; m.position.set(j.x, .06, j.z); m.visible = true; } } return; }
    const b = G.bossE; if (j.boss && b.alive && b.job) { if (!b.calm && $('bossbar').hidden) { $('bossbar').hidden = false; $('bossname').textContent = j.kind === 'chase' ? '運び屋' : j.boss.name; } $('bossfill').style.transform = `scaleX(${clamp(b.hp / b.maxHp, 0, 1)})`; }
    if (j.kind === 'chase') { if (!b.alive) return this.done(); j.x = b.p.x; j.z = b.p.z; if (D > 78 && !b.see) { if ((j.t += dt) > 9) return this.fail('逃げられた'); } else j.t = Math.max(0, j.t - dt); return; }
    // 手下の補充。見えないところから来る
    const hot = !mine.length || mine.some(e => !e.calm); if (j.left > 0 && mine.length < J.max && hot && (this.spT = (this.spT || 0) - dt) < 0) { this.spT = rand(1.5, 3.5); const e = this.tag(this.foe(j, 26)); if (e) j.left--; }
    if (j.kind === 'hold') { const inn = D < 7.5 && Math.abs(P.y) < 1.5; if (inn) { this.alert(P, 40); j.gauge += dt; } else j.gauge = Math.max(0, j.gauge - dt * .4); $('prog').hidden = false; $('prog').firstElementChild.style.transform = `scaleX(${j.gauge / 25})`; World.siteM.material.color.setRGB(...(inn ? [.6, 2.4, 1.8] : [2.2, 1.3, .3])); if (!mine.length && !j.left) j.left = 2; if (j.gauge >= 25) this.done(); return; }
    if (j.boss ? !b.alive : !mine.length && j.left <= 0) return this.done(); if (D > 130 && (j.t += dt) > 12) this.fail('現場を離れた');
  },
  tag(e) { if (e) e.job = true; return e; },
  done() { const j = this.job, n = Math.round(j.reward * (1 + G.mods.gold)); Hunter.earn(n); this.got.jobs++; this.got.pay += n; this.city[j.kind] = (this.city[j.kind] || 0) + 1; Hunter.save(); this.alert(j, 60); this.drop(); G.slow = Math.max(G.slow, .7); G.banner('仕事完了!!', `報酬 +${yen(n)}`); Sound.play('rare', { vol: .6 }); G.gun.supply(.5); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 2); G.feed('弾薬を補給'); this.evT = rand(50, 90); },
  fail(t) { this.drop(); G.banner(t, '街ではまた次の仕事が見つかる'); this.evT = rand(40, 70); },
  faint() { // 倒れたらセーフハウスで目を覚ます。手に入れた賞金は減らない
    if (this.job) this.drop(); for (const e of G.enemies) { e.alive = false; e.root.visible = false; } this.place({ x: -39.4, z: -10.5, yaw: Math.PI }); G.player.hp = G.maxHp; G.player.v.set(0, 0, 0); G.player.crT = 0; G.gun.ads = 0; G.deadT = 0; G.gun.supply(1); G.state = 'play'; document.body.dataset.s = 'play'; G.crBtn(); if (!G.touch) G.lock(); this.dist = null; this.fight = 0; this.evT = 40; G.banner('セーフハウス', '誰かが運んでくれたらしい');
  },
  goal() { const j = this.job, w = `${TIMES[Env.time].name}・${WEATHERS[Env.weather].name}`; if (!j) return this.pin ? `${this.pin.name}へ　${this.far(this.pin)}m` : w; const t = j.limit ? `　${mmss(j.limit)}` : ''; if (j.stage === 'go') return `現場へ ${this.far(j)}m${t}`; if (j.kind === 'chase') return G.bossE.calm ? '運び屋に近づく' : '逃げる運び屋を倒す'; if (j.boss) return j.J.goal; if (j.kind === 'hold') return `輪の中でおさえる　あと${Math.ceil(25 - j.gauge)}秒`; return `残り ${G.enemies.filter(e => e.alive && e.job).length + j.left}人${t}`; },
  far(q) { return Math.round(Math.hypot(q.x - G.player.p.x, q.z - G.player.p.z)); },
  // 目的地の方向を画面に示す
  mark() {
    const q = this.job && (this.job.stage === 'go' || this.job.kind === 'chase' || this.job.kind === 'hold') ? this.job : !this.job && this.pin, el = $('mark'); if (this.pin && !this.job && this.far(this.pin) < 5) { this.pin = null; el.hidden = true; return; } if (!q) { el.hidden = true; return; } const v = new V3(q.x, 2.6, q.z).applyMatrix4(G.camera.matrixWorldInverse), back = v.z > 0; v.applyMatrix4(G.camera.projectionMatrix); let x = v.x, y = v.y; if (back) { x = -x; y = -1; } const m = Math.max(Math.abs(x) / .8, Math.abs(y) / .62, back ? 1 : 0); if (m > 1 || back) { x = clamp(x / (m || 1), -.8, .8); y = clamp(y / (m || 1), -.62, .62); if (back) x = x < 0 ? -.8 : .8; }
    el.hidden = false; el.style.transform = `translate(${((x + 1) / 2 * G.W).toFixed(1)}px,${((1 - y) / 2 * G.H).toFixed(1)}px)`; G.set('markD', `${this.far(q)}m`); el.classList.toggle('pin', !this.job);
  },
  // ---- 調べる ----
  seek() { const P = G.player.p, s = this.fight > 5 ? null : SPOTS.find(s => Math.hypot(s.x - P.x, s.z - P.z) < s.r + .4 && Math.abs(s.y - P.y) < 1.4); if (s !== this.act) { this.act = s; const b = $('act'); b.hidden = !s; if (s) b.innerHTML = `<b>${G.touch ? '調べる' : 'E'}</b>${s.label}`; } },
  pay(n) { if (Hunter.s.money < n) { G.feed(`あと ${yen(n - Hunter.s.money)} 足りない`); Sound.play('dry', { vol: .6 }); return false; } Hunter.s.money -= n; Hunter.save(); Sound.play('coin', { vol: .6 }); return true; },
  use() {
    const s = this.act; if (!s || G.state !== 'play') return; const P = G.player, full = () => { for (const k in G.gun.w) { const w = G.gun.w[k]; if (w.left < w.res || w.ammo < w.mag) return false; } return G.nadeN >= 3 + G.mods.nade; };
    ({ shop: () => Home.gacha(), gear: () => { this.was = JSON.stringify(Hunter.s.equip); Home.gear(); }, rest: () => Home.bed(), board: () => { this.board(); Home.board(); },
      supply: () => { if (full() && P.hp >= G.maxHp) return G.feed('弾も体力も足りている'); if (!this.pay(80)) return; G.gun.supply(1); G.nadeN = Math.max(G.nadeN, 3 + G.mods.nade); P.hp = G.maxHp; G.feed('弾薬と体力を補給'); },
      eat: () => { if (this.full > 0) return G.feed('もうお腹いっぱいだ'); if (!this.pay(50)) return; this.full = 240; G.maxHp += 25; P.hp = G.maxHp; G.feed('体力の上限 +25（4分間）'); },
      rumor: () => { if (this.job) return G.feed('いまの仕事を片づけてから聞こう'); const j = this.make('bounty', pick(DISTRICTS.filter(d => d !== this.dist))); if (j && this.pay(100)) { j.reward = Math.round(j.reward * 1.5 / 10) * 10; this.take(j); } },
      cache: () => { if (this.caches[s.id] > G.time) return G.feed('いまは空だ'); this.caches[s.id] = G.time + 150; G.gun.supply(.5); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 1); Sound.play('magin', { vol: .8 }); G.feed('弾薬を補給'); } })[s.act]?.();
  },
  back() { // メニューから街へ戻る
    if (this.was && this.was !== JSON.stringify(Hunter.s.equip)) { G.mods = Hunter.mods(); G.maxHp = 100 + G.mods.hp + (this.full > 0 ? 25 : 0); G.player.hp = G.maxHp; G.gun.load(G.mods); G.gun.reset(); } this.was = null; G.play();
  },
  sleep(t) { Env.set(t, 'clear', true); Env.left = 210; Env.wleft = 100; G.player.hp = G.maxHp; G.gun.supply(1); G.nadeN = Math.max(G.nadeN, 3 + G.mods.nade); this.keep(); this.back(); G.banner(TIMES[t].name, 'よく休んだ。体力と弾薬は満タン'); },
  // ---- 地図 ----
  drawMap(c, k) {
    if (!this.base) { const b = this.base = document.createElement('canvas'), K = 4; b.width = (CITY.x1 - CITY.x0) * K; b.height = (CITY.z1 - CITY.z0) * K; const g = b.getContext('2d'); g.scale(K, K); g.translate(-CITY.x0, -CITY.z0); g.fillStyle = '#2c1f44'; g.fillRect(CITY.x0, CITY.z0, 500, 400); const col = { central: '#5a2f5c', station: '#3a3a72', old: '#5e3a3c', home: '#3a4a5e', works: '#4c4440', bay: '#24505e' }; for (const d of DISTRICTS) { g.fillStyle = col[d.id]; g.fillRect(d.x0, d.z0, d.x1 - d.x0, d.z1 - d.z0); } g.fillStyle = '#8d7fa8'; for (const r of ROADS.v) g.fillRect(r.c - r.w / 2, r.a, r.w, r.b - r.a); for (const r of ROADS.h) g.fillRect(r.a, r.c - r.w / 2, r.b - r.a, r.w); for (const q of World.boxes) { if (q.y1 < 2.2 || q.y0 > 9) continue; g.fillStyle = q.y1 > 12 ? '#150f1c' : '#231733'; g.fillRect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0); } }
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.base, 0, 0, c.width, c.height); const s = c.width / (CITY.x1 - CITY.x0), X = x => (x - CITY.x0) * s, Z = z => (z - CITY.z0) * s; g.textAlign = 'center'; g.lineJoin = 'round'; const T = (t, x, y, f, col) => { g.font = `${f}px "Zen Kaku Gothic New",sans-serif`; g.lineWidth = 5; g.strokeStyle = 'rgba(16,8,24,.85)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
    const lab = { central: [4, -22], station: [40, -150], old: [-168, 6], home: [-150, -140], works: [146, -60], bay: [70, 116] }; for (const d of DISTRICTS) T(d.name, X(lab[d.id][0]), Z(lab[d.id][1]), '900 40', '#fff'); PLACES.forEach((p, i) => { g.fillStyle = '#38ffd0'; g.strokeStyle = '#0a1c22'; g.lineWidth = 3; g.beginPath(); g.arc(X(p.x), Z(p.z), 19, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#0a1c22'; g.font = '700 28px "Barlow Condensed",sans-serif'; g.fillText(i + 1, X(p.x), Z(p.z) + 10); });
    const dot = (q, col) => { g.fillStyle = col; g.strokeStyle = '#1a0a14'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(q.x), Z(q.z)); g.lineTo(X(q.x) - 18, Z(q.z) - 28); g.arc(X(q.x), Z(q.z) - 34, 19, 2.8, 6.62); g.closePath(); g.fill(); g.stroke(); }; if (this.pin) dot(this.pin, '#fff'); if (this.job) { dot(this.job, '#ffb020'); T(this.job.title, clamp(X(this.job.x), 160, c.width - 160), Z(this.job.z) - 64 < 30 ? Z(this.job.z) + 40 : Z(this.job.z) - 64, '900 36', '#ffd060'); }
    const P = G.player; g.save(); g.translate(X(P.p.x), Z(P.p.z)); g.rotate(-P.yaw); g.fillStyle = '#ff3f68'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -26); g.lineTo(19, 20); g.lineTo(0, 10); g.lineTo(-19, 20); g.closePath(); g.fill(); g.stroke(); g.restore();
  },
};
// 街で使う画面：地図、事務所の掲示板、休む
Object.assign(Home, {
  town() {
    $('toCity').onclick = () => { const go = () => Roam.start(); Hunter.s.how ? go() : this.how(go); }; $('act').onpointerdown = e => { e.stopPropagation(); Sound.init(); Roam.use(); }; $('jobs').onclick = e => { const b = e.target.closest('[data-j]'); if (b) { Roam.take(Roam.list[b.dataset.j]); Roam.back(); } };
    $('beds').onclick = e => { const b = e.target.closest('[data-t]'); if (b) Roam.sleep(b.dataset.t); }; $('mapc').onclick = e => { if (!Roam.on || Roam.job) return; const c = $('mapc'), r = c.getBoundingClientRect(); const px = G.rot ? e.clientY - r.top : e.clientX - r.left, py = G.rot ? r.right - e.clientX : e.clientY - r.top, w = G.rot ? r.height : r.width, h = G.rot ? r.width : r.height, k = Math.min(w / c.width, h / c.height), u = clamp((px - (w - c.width * k) / 2) / (c.width * k), 0, 1), v = clamp((py - (h - c.height * k) / 2) / (c.height * k), 0, 1); const x = lerp(CITY.x0, CITY.x1, u), z = lerp(CITY.z0, CITY.z1, v), p = PLACES.find(p => Math.hypot(p.x - x, p.z - z) < 14); Roam.pin = p ? { x: p.x, z: p.z, name: p.name } : { x, z, name: '目印' }; this.map(); }; $('maplist').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { const p = PLACES[b.dataset.p]; Roam.pin = { x: p.x, z: p.z, name: p.name }; this.map(); } }; $('mapx').onclick = () => { if (Roam.job) Roam.drop(); else Roam.pin = null; this.map(); };
  },
  map() { const j = Roam.job; G.go('map'); Roam.drawMap($('mapc')); $('maptext').textContent = j ? `${j.title}　${j.J.goal}　${yen(j.reward)}` : Roam.pin ? `目印：${Roam.pin.name}` : '地図をタップすると目印をつけられます。数字は中に入れる建物です。'; $('mapx').hidden = !j && !Roam.pin; $('mapx').textContent = j ? '仕事をやめる' : '目印を消す'; $('maplist').innerHTML = PLACES.map((p, i) => `<button data-p="${i}" ${j ? 'disabled' : ''}><b class="num">${i + 1}</b>${p.name}</button>`).join(''); },
  bed() { this.purse(); $('beds').innerHTML = Object.keys(TIMES).map(k => `<button data-t="${k}" class="t-${k}" ${k === Env.time ? 'aria-current="true"' : ''}><b>${TIMES[k].name}</b><span>${k === Env.time ? 'いまの時間' : 'まで休む'}</span></button>`).join(''); G.go('bed'); },
  board() {
    this.purse(); $('jobs').innerHTML = Roam.list.map((j, i) => `<article class="poster ${j.J.cls}"><div class="pic"><img src="${Thumb.face(j.face)}" alt=""></div><h3>${j.title}</h3><p>${j.J.text(j.d.name)}</p><p class="goal">${j.J.name}<span aria-label="難しさ 5段階の${j.kind === 'dread' ? 5 : j.d.danger + 1}">${'●'.repeat(j.kind === 'dread' ? 5 : j.d.danger + 1)}${'○'.repeat(j.kind === 'dread' ? 0 : 4 - j.d.danger)}</span></p><div class="pay num">${yen(j.reward)}</div><button data-j="${i}" class="go">引き受ける</button></article>`).join(''); G.go('board'); $('jobs').scrollLeft = 0;
  },
});

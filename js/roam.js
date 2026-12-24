// 自由探索：街を歩き、賞金首や緊急の仕事に出会う
const ROAM = { id: 'roam', type: 'roam', name: '自由探索', lv: 2, reward: 0, face: 0 };
const WANTED = [
  { name: '早耳のサブ', geo: 0, hp: 420, burst: 2, dmg: 1 }, { name: '赤髪のミオ', geo: 1, hp: 480, burst: 3, dmg: 1 }, { name: '白服のドク', geo: 2, hp: 520, burst: 2, dmg: 1.05 },
  { name: '夜回りのギン', geo: 0, hp: 560, burst: 4, dmg: 1.05 }, { name: '火薬屋テツ', geo: 1, hp: 620, burst: 5, dmg: 1.05 }, { name: '静かなるハク', geo: 2, hp: 660, burst: 3, dmg: 1.1 },
];
const DREAD = [{ name: '椿組の用心棒', geo: 3, hp: 1700, burst: 6, dmg: 1.2 }, { name: '鉄仮面の二番手', geo: 4, hp: 2300, burst: 8, dmg: 1.2 }, { name: '宵闇のシグレ', geo: 5, hp: 2100, burst: 7, dmg: 1.3 }];
// pay: 報酬の基準。地区の危なさ1段ごとに増える。既存の依頼（400〜6000 G）より少し控えめにする
const JOBS = {
  bounty: { name: '賞金首の討伐', tab: 'wanted', cls: 'boss', pay: 380, up: 90, n: 3, max: 4, text: d => `${d}に潜む賞金首と、その手下を倒す。`, goal: '賞金首を倒す' },
  sweep: { name: '武装集団の掃討', tab: 'normal', cls: 'kill', pay: 260, up: 90, n: 6, max: 5, text: d => `${d}で暴れる一団を全員倒す。`, goal: '全員倒す' },
  hold: { name: '敵拠点の制圧', tab: 'normal', cls: 'survive', pay: 380, up: 100, n: 8, max: 5, text: d => `${d}の溜まり場に踏み込み、25秒おさえる。`, goal: '光の輪の中で25秒おさえる' },
  chase: { name: 'ターゲットの追跡', tab: 'wanted', cls: 'rush', pay: 360, up: 80, n: 1, max: 1, text: d => `${d}で目撃された運び屋を、逃げ切られる前に倒す。`, goal: '逃げる運び屋を倒す' },
  escort: { name: '護衛', tab: 'normal', cls: 'head', pay: 460, up: 90, n: 0, max: 4, text: d => `${d}で待つ依頼人と合流し、目的地まで守って歩く。`, goal: '依頼人を守って送り届ける' },
  probe: { name: '調査', tab: 'normal', cls: 'survive', pay: 340, up: 80, n: 0, max: 4, text: d => `${d}で起きた事件の手がかりを3つ集める。`, goal: '手がかりを3つ集める' },
  rescue: { name: '救助', tab: 'normal', cls: 'head', pay: 440, up: 100, n: 4, max: 4, text: d => `${d}で捕まっている人を、見張りから助け出す。`, goal: '見張りを倒して助け出す' },
  rush: { name: '緊急依頼', tab: 'special', cls: 'rush', pay: 450, up: 110, n: 5, max: 5, limit: 100, text: d => `${d}で襲撃。時間内に駆けつけて全員倒す。`, goal: '時間内に全員倒す' },
  dread: { name: '高危険度の特殊依頼', tab: 'special', cls: 'boss', pay: 1700, up: 200, n: 7, max: 5, text: d => `${d}の大物。体力も手下も、並の賞金首とは違う。`, goal: '大物を倒す' },
};
// 組織の縄張り。ここと仕事の現場だけが戦闘区域になる
const TURF = [{ name: 'コンテナヤード', x: 182, z: -14, r: 26 }, { name: '倉庫裏', x: 172, z: 112, r: 24 }, { name: '旧市街の裏路地', x: -182, z: -36, r: 22 }];
const Roam = {
  on: false, job: null, list: [], pin: null, at: { x: -39.4, z: -2.5, yaw: -Math.PI / 2 },
  get city() { return Hunter.s.city ||= {}; },
  start(quiet) { // 前にいた場所から続ける
    this.on = true; this.job = null; this.evT = 60; this.grT = 2; this.dist = this.area = null; this.dT = 0; this.fight = 0; this.caches = {}; this.tonic = this.full = this.plate = this.fast = this.saver = 0; this.act = null; this.armed = null; this.keepT = 20; for (const t of TURF) { t.live = false; t.clear = 0; } this.board(); G.sortie(ROAM); this.place(this.at); Env.auto = true; Env.wleft = 90 + rand(60); Env.gloom = inYami(this.at.x); Env.set(Life.look(), 'clear', true); Folk.shift(true); this.crowd(); this.zone(0); Radio.clear(); if (!quiet) Radio.say('start'); Music.play(Env.gloom ? 'yami' : 'home');
  },
  crowd() { for (const p of Folk.crowd) if (!p.busy) { p.off = true; p.root.visible = false; Folk.enter(p, true); } },
  place(q) { const P = G.player; P.p.set(q.x, q.y || 0, q.z); P.yaw = q.yaw; P.pitch = 0; P.eye.set(q.x, (q.y || 0) + 1.65, q.z); G.body.reset(q.yaw + Math.PI); },
  stop() { this.drop(); Env.gloom = false; this.keep(); this.on = false; Env.auto = false; Folk.hide(); Offer.hide(); Radio.clear(); G.safe = false; document.body.classList.remove('safe'); this.clues([]); $('act').hidden = $('mark').hidden = $('dist').hidden = true; $('prog').hidden = true; World.siteM.visible = false; G.bossE.home = null; },
  keep() { const P = G.player.p; if (!City.here && P.y > -.2 && P.y < .3) this.at = { x: P.x, z: P.z, yaw: G.player.yaw }; Hunter.save(); },
  // 地区を移る、または倒れて運ばれる
  arrive(q) { Arena.clear(); for (const e of G.enemies) { e.alive = false; e.root.visible = false; } this.place(q); G.player.v.set(0, 0, 0); this.dist = this.area = null; Env.shade(inYami(q.x), true); this.fight = 0; this.zT = 0; this.evT = Math.max(this.evT, 25); for (const t of TURF) t.live = false; Folk.shift(true); this.crowd(); World.last = null; this.keep(); },
  locked() { return this.on && (Arena.shut || this.fight > 0 || ['on', 'meet'].includes(this.job?.stage)); },
  // ---- 毎フレーム ----
  tick(dt) {
    const P = G.player.p, d = districtAt(P.x, P.z), ar = areaAt(P.x, P.z), y = d.id === 'yami'; if (ar !== this.area) { if ((this.dT += dt) > .8 || !this.dist) { if (y && this.dist !== d) Radio.say('yami'); this.dist = d; this.area = ar; this.dT = 0; for (const q of new Set([d, ar])) if (!Life.n('v_' + q.id)) Life.stat('v_' + q.id); const e = $('dist'); e.hidden = false; e.innerHTML = `<b>${ar.name}</b><i>${y ? '夕闇市　' : ''}${ar.en}</i>`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); } } else this.dT = 0; Env.shade(y); if (!this.dist) return;
    if (Env.said) { Env.said = 0; G.feed({ clear: '雨と霧が晴れた', rain: '雨が降りはじめた', fog: '霧が出てきた' }[Env.weather]); if (Env.weather === 'rain') Radio.say('rain'); } Life.pass(dt * .5); if ((this.keepT -= dt) < 0) { this.keepT = 20; this.keep(); }
    const hot = G.enemies.some(e => e.alive && !e.calm && (e.see || e.flee)); this.fight = hot ? 7 : Math.max(0, this.fight - dt); Music.play(this.fight ? (this.job?.kind === 'dread' && this.job.stage === 'on' ? 'boss' : 'battle') : y ? 'yami' : 'home'); for (const [k, n, t] of [['full', 25, 'ラーメンの元気が切れた'], ['plate', 40, '防弾プレートが割れた'], ['fast', 0, '足の軽さが元に戻った'], ['tonic', 0, '気つけ薬が切れた']]) if (this[k] > 0 && (this[k] -= dt) <= 0) { this[k] = 0; G.maxHp -= n; G.player.hp = Math.min(G.player.hp, G.maxHp); G.feed(t); }
    this.zone(dt); this.ring(); this.seek(); Radio.watch(dt); Offer.tick(dt); if (this.job) this.work(dt); else { G.wave = d.danger * 2; if (!Offer.cur && (this.evT -= dt * (y ? 1.7 : 1)) < 0 && !this.fight && !City.here && G.safe) this.event(); }
    if ((this.grT -= dt) < 0) { this.grT = 1.5; this.turf(d); this.lore(); } this.mark(); for (const m of this.gem || []) if (m.visible) { m.rotation.y += dt * 1.8; m.children[0].position.y = 1.15 + Math.sin(G.time * 2.4) * .07; }
  },
  // 市民の街では銃をしまう。仕事の現場と縄張り、撃たれているときだけ抜ける
  zone(dt) {
    const P = G.player.p, j = this.job, t = TURF.find(t => Math.hypot(t.x - P.x, t.z - P.z) < t.r + 12), on = !!(t || (Arena.shut) || G.enemies.some(e => e.alive && !e.calm && Math.hypot(e.p.x - P.x, e.p.z - P.z) < 70) || (j && (j.stage === 'on' && (j.kind !== 'probe' || j.trap) && this.far(j) < 82))); if (on) this.zT = 5; else this.zT = Math.max(0, (this.zT || 0) - dt); const armed = on || this.zT > 0; if (armed === this.armed) return;
    const first = this.armed === null; this.armed = armed; G.safe = !armed; document.body.classList.toggle('safe', !armed); const z = $('zone'); z.textContent = armed ? '戦闘区域' : '安全区域'; z.classList.toggle('hot', armed); if (first) return; Sound.play(armed ? 'bolt' : 'swap', { vol: .5 }); if (armed) { G.input.fire = G.input.pressed = false; Radio.say('zone'); } else { G.input.ads = G.input.fire = false; $('ba').classList.remove('on'); Radio.say('safe'); }
  },
  // 赤い壁を出す場所。仕事の現場、縄張り、護衛中の襲撃
  ring() {
    const j = this.job, P = G.player.p; if (j && j.stage === 'on') {
      const foe = G.enemies.some(e => e.alive && e.job); if (j.kind === 'escort') { if (!foe) Arena.clear(); else if (Arena.c?.key !== 'amb' + j.amb) Arena.set(j.p.p.x, j.p.p.z, 45, 'amb' + j.amb); return; }
      if ((j.kind === 'probe' && !j.trap) || (j.kind === 'rescue' && j.p && !j.p.mute)) return Arena.clear(); j.at ||= { x: j.x, z: j.z }; j.no ||= this.jobNo = (this.jobNo || 0) + 1; return Arena.set(j.at.x, j.at.z, j.kind === 'chase' ? 66 : 48, 'job' + j.no);
    }
    const t = TURF.find(t => t.live && Math.hypot(t.x - P.x, t.z - P.z) < t.r + 40); t ? Arena.set(t.x, t.z, t.r + 15, 'turf') : Arena.clear();
  },
  // 縄張りの一団。近づくか撃つまでは襲ってこない
  turf(d) {
    const P = G.player.p, D = e => Math.hypot(e.p.x - P.x, e.p.z - P.z), free = () => G.enemies.filter(e => e.alive && !e.job); for (const e of free()) if (D(e) > 100) { e.alive = false; e.root.visible = false; }
    for (const t of TURF) { const l = Math.hypot(t.x - P.x, t.z - P.z); if (t.live && !free().length) { t.live = false; if (l < 80) { t.clear = G.time + 300; const n = Math.round(130 * d.danger * (1 + G.mods.gold)); Hunter.earn(n); Life.stat('turf'); Life.gain(12); Hunter.save(); G.banner('縄張りを一掃!!', `賞金 +${yen(n)}`); Radio.say('turf'); } } if (t.live || l > 78 || l < 24 || t.clear > G.time || this.job?.stage === 'on' || this.fight || free().length) continue; t.live = true; const n = clamp(d.foes + { dawn: -1, noon: -1, dusk: 0, night: 1 }[Life.phase()], 3, 6); G.wave = d.danger * 2; for (let i = 0; i < n; i++) this.foe(t, 8, true); }
  },
  // 見通しのよい、プレイヤーから離れた場所
  spot(x, z, a, b, dist) {
    let best = null, bs = -1; for (let i = 0; i < 40; i++) { const q = dist ? World.pos(World.around(lerp(dist.x0 + 14, dist.x1 - 14, Math.random()), lerp(dist.z0 + 14, dist.z1 - 14, Math.random()), 9)) : World.pos(World.around(x + 0, z, b)), l = Math.hypot(q.x - x, q.z - z); if (l < a || (!dist && l > b)) continue; let s = 0; for (let k = 0; k < 12; k++) { const t = k / 12 * 6.283; for (const r of [3, 6]) if (!World.grid[World.cell(q.x + Math.cos(t) * r, q.z + Math.sin(t) * r)]) s++; } if (PLACES.some(p => q.x > p.x0 - 2 && q.x < p.x1 + 2 && q.z > p.z0 - 2 && q.z < p.z1 + 2)) s -= 12; const w = wardAt(q.x, q.z); if (w && !w.hot) s -= 10; // 休戦の区画では仕事を起こさない
      s += Math.random() * 3; if (s > bs) { bs = s; best = q; } } return best;
  },
  foe(at, r, calm, boss) {
    let e = boss ? G.bossE : G.enemies.find(e => !e.isBoss && !e.root.visible) || G.enemies.find(e => !e.isBoss && !e.alive) || G.enemies.find(e => !e.isBoss && e.alive && !e.job && !e.see); if (!e) return null; if (boss) e.boss = boss;
    const P = G.player.p; let q; for (let i = 0; i < 12; i++) { q = World.pos(World.around(at.x, at.z, r)); if (Arena.has(q, 2) && Math.hypot(q.x - P.x, q.z - P.z) > 15 && !(Math.hypot(q.x - P.x, q.z - P.z) < 50 && World.los(new V3(q.x, 1.5, q.z), G.player.eye))) break; }
    e.spawn(q.x, q.z, G.wave); e.home = { x: at.x, z: at.z, r: Math.max(9, r) }; if (calm) { e.calm = true; e.state = 'calm'; e.yaw = rand(6.28); e.path = []; e.idle = rand(1, 5); } return e;
  },
  alert(p, r) { for (const e of G.enemies) if (e.alive && e.calm && Math.hypot(e.p.x - p.x, e.p.z - p.z) < r) { e.calm = false; e.goto(); } },
  // ---- 仕事 ----
  make(kind, d, near, o = {}) {
    const J = JOBS[kind], P = G.player.p, danger = d.danger; let q = near ? this.spot(P.x, P.z, 55, 110) || this.spot(P.x, P.z, 40, 130) : this.spot(P.x, P.z, this.on ? 60 : 0, 0, d) || this.spot(P.x, P.z, 20, 0, d); if (!q) return null; if (near) d = districtAt(q.x, q.z); const b = kind === 'dread' ? DREAD[o.boss ?? (Math.random() * 2 | 0)] : kind === 'bounty' || kind === 'chase' ? pick(WANTED) : null; let to = null; if (kind === 'escort') { to = o.to || this.spot(q.x, q.z, 58, 105) || this.spot(q.x, q.z, 40, 120); if (!to) return null; }
    return { kind, J, d, x: q.x, z: q.z, to, lv: kind === 'dread' ? 8 : Math.min(8, 1 + danger * 2), hard: kind === 'dread' ? 5 : danger + 1, boss: b, title: o.title || (b && kind !== 'chase' ? b.name : J.name), text: o.text, who: o.who, story: o.story, info: o.info, reward: o.pay || Math.round((J.pay + J.up * (danger - 1) + rand(50)) * (o.k || 1) / 10) * 10, stage: 'go', face: b ? b.geo : (Math.random() * 3) | 0, t: 0, left: J.n, limit: J.limit || 0 };
  },
  // 会話から受ける仕事
  order(kind, d, o = {}) { let j; for (let i = 0; i < 6 && !j; i++) j = this.make(kind, DISTRICTS.find(q => q.id === d), o.near, o); if (j) this.take(j); return j; },
  board() { // 掲示板。足りない種類を足す。古い依頼はときどき入れ替わる
    if (this.list.length > 5 && Life.s.day * 1440 + Life.s.min > (this.bT || 0)) this.list = this.list.filter(() => Math.random() < .6); this.bT = Life.s.day * 1440 + Life.s.min + 200; const ds = DISTRICTS.slice().sort(() => Math.random() - .5); ['bounty', 'sweep', 'escort', 'probe', 'rescue', 'hold', 'chase', 'bounty', 'dread'].forEach((k, i) => { if (this.list.filter(j => j.kind === k).length < (k === 'bounty' ? 2 : 1)) { const j = this.make(k, k === 'dread' ? pick(DISTRICTS.filter(d => d.danger > 2)) : ds[i % ds.length]); if (j) this.list.push(j); } }); this.list.sort((a, b) => a.reward - b.reward);
  },
  take(j) { if (this.job) this.drop(); this.job = j; this.pin = null; this.list = this.list.filter(q => q !== j); G.banner(j.title, `${j.d.name}　${yen(j.reward)}`); Sound.play('swap', { vol: .6 }); if (j.boss) Thumb.face(j.boss.geo); Radio.say(j.title.includes('ジン') ? 'jin' : 'go'); },
  event() { // 歩いているときに、ふいに舞いこむ仕事。受けるかどうかは選べる
    this.evT = rand(110, 190); const k = pick(['rush', 'bounty', 'rush', 'chase', 'sweep', 'rescue']), j = this.make(k, this.dist, true); if (j) { j.sudden = true; j.life = 170; Offer.show(j); }
  },
  drop() { Arena.clear(); this.vip = null; this.clues([]); for (const p of Folk.guest.slice()) Folk.free(p); for (const e of G.enemies) if (e.job) { e.job = false; if (e.isBoss || e.flee) { e.alive = false; e.root.visible = false; } e.flee = null; } this.job = null; $('bossbar').hidden = true; $('bossbar').classList.remove('ally'); $('prog').hidden = true; World.siteM.visible = false; },
  work(dt) {
    const j = this.job, J = j.J, P = G.player.p, D = Math.hypot(P.x - j.x, P.z - j.z), mine = G.enemies.filter(e => e.alive && e.job); G.wave = j.lv; if (j.limit && (j.limit -= dt) <= 0) return this.fail('間に合わなかった'); if (j.sudden && j.stage === 'go' && !j.limit && (j.life -= dt) < 0) return this.fail('相手は去っていった'); if (j.limit && j.limit < 30) Radio.say('time'); if (['escort', 'probe', 'rescue'].includes(j.kind)) return this[j.kind](j, dt, D, mine);
    if (j.stage === 'go') { if (D < 74) { j.stage = 'on'; for (const e of G.enemies) if (e.alive && !e.see && !e.isBoss) { e.alive = false; e.root.visible = false; } const c = j.kind !== 'rush'; Radio.say(j.kind === 'hold' ? 'hold' : 'near'); for (let i = 0; i < Math.min(J.max, j.left); i++) if (j.kind !== 'chase' && this.tag(this.foe(j, 9, c))) j.left--; if (j.boss) { const b = this.tag(this.foe(j, 3, true, j.kind === 'chase' ? { ...j.boss, hp: 420 + j.lv * 20, burst: 1 } : j.boss)); if (b && j.kind === 'chase') { b.flee = { i: 0, far: 0 }; j.left = 0; } } if (j.kind === 'hold') { j.gauge = 0; const m = World.siteM; m.position.set(j.x, .06, j.z); m.visible = true; } } return; }
    const b = G.bossE; if (j.boss && b.alive && b.job) { if (!b.calm && $('bossbar').hidden) { $('bossbar').hidden = false; $('bossname').textContent = j.kind === 'chase' ? '運び屋' : j.boss.name; if (j.kind === 'chase') Radio.say('flee'); else { Radio.say(j.story ? 'sig1' : 'boss'); Radio.cutin(j.boss.name, Thumb.face(j.boss.geo), j.story ? '灯りに群がる虫のひとつ、か' : yen(j.reward) + ' の賞金首'); } } $('bossfill').style.transform = `scaleX(${clamp(b.hp / b.maxHp, 0, 1)})`; }
    if (j.kind === 'chase') { if (!b.alive) return this.done(); j.x = b.p.x; j.z = b.p.z; if (D > 78 && !b.see) { if ((j.t += dt) > 9) return this.fail('逃げられた'); } else j.t = Math.max(0, j.t - dt); return; }
    // 手下の補充。見えないところから来る
    const hot = !mine.length || mine.some(e => !e.calm); if (j.left > 0 && mine.length < J.max && hot && (this.spT = (this.spT || 0) - dt) < 0) { this.spT = rand(1.5, 3.5); const e = this.tag(this.foe(j, 26)); if (e) { j.left--; Radio.say('more'); } }
    if (j.kind === 'hold') { const inn = D < 7.5 && Math.abs(P.y) < 1.5; if (inn) { this.alert(P, 40); j.gauge += dt; } else j.gauge = Math.max(0, j.gauge - dt * .4); $('prog').hidden = false; $('prog').firstElementChild.style.transform = `scaleX(${j.gauge / 25})`; World.siteM.material.color.setRGB(...(inn ? [.6, 2.4, 1.8] : [2.2, 1.3, .3])); if (!mine.length && !j.left) j.left = 2; if (j.gauge >= 25) this.done(); return; }
    if (j.boss ? !b.alive : !mine.length && j.left <= 0) return this.done(); if (D > 130 && (j.t += dt) > 12) this.fail('現場を離れた');
  },
  // 護衛：合流し、襲撃をしのぎながら歩いて送り届ける
  escort(j, dt, D, mine) {
    const P = G.player.p; if (j.stage === 'go') { if (D > 60) return; const cast = j.who && CAST[j.who] && ['yuzu', 'sakaki'].includes(j.who) ? j.who : null, p = j.p = Folk.hire(cast, j.x, j.z); if (!p) return this.fail('依頼人が来なかった'); if (!cast) { p.name = '依頼人'; } p.mute = true; p.busy = (dt, d) => { p.gaze(P, dt); p.face2(Math.atan2(P.x - p.p.x, P.z - p.p.z), dt); }; j.key = cast || 'any'; j.stage = 'meet'; return; }
    const p = j.p; if (j.stage === 'meet') { if (Math.hypot(P.x - p.p.x, P.z - p.p.z) < 3.4 && !this.fight && !G.player.air) { const s = (t, c) => ({ start: [[null, 'a']], nodes: { a: { t, ch: c } } }); j.say = s; Talk.open(p, s(FIELD.go[j.key] || FIELD.go.any, [['行こう', null]]), { quick: 1, end: () => { j.stage = 'on'; j.hp = 100; this.vip = p; p.route = 0; p.to(j.to.x, j.to.z); p.len = p.path.length; p.busy = (dt, d) => this.walkVip(j, p, dt, d); } }); } return; }
    j.x = p.p.x; j.z = p.p.z; const k = p.len ? p.pi / p.len : 0; $('bossbar').hidden = false; $('bossbar').classList.add('ally'); $('bossname').textContent = `護衛　${CAST[p.id]?.name || '依頼人'}`; $('bossfill').style.transform = `scaleX(${clamp(j.hp / 100, 0, 1)})`; if (j.hp <= 0) return this.fail('依頼人が負傷した'); if (!mine.length) j.hp = Math.min(100, j.hp + dt * 3);
    for (const [n, at] of [[0, .22], [1, .66]]) if ((j.amb || 0) === n && k > at) { j.amb = n + 1; const m = Math.min(4, 2 + (j.d.danger > 1) + n); let c = 0; for (let i = 0; i < m; i++) { const e = this.tag(this.foe({ x: p.p.x, z: p.p.z }, 30)); if (e) { e.home = { x: p.p.x, z: p.p.z, r: 16 }; c++; } } if (c) Radio.say('more'); }
    if (!j.more && k > .46 && !mine.length && !this.fight && Math.hypot(P.x - p.p.x, P.z - p.p.z) < 5) { j.more = 1; const q = this.spot(p.p.x, p.p.z, 16, 34); if (q) Talk.open(p, { start: [[null, 'a']], nodes: { a: { t: [FIELD.more[j.key] || FIELD.more.any], ch: [[`寄っていこう　報酬 +${yen(Math.round(j.reward * .3 / 10) * 10)}`, 'y', { do: () => { j.reward += Math.round(j.reward * .3 / 10) * 10; const a = World.path(p.p.x, p.p.z, q.x, q.z), b = World.path(q.x, q.z, j.to.x, j.to.z); p.via = a.length; p.len = a.length + b.length; p.path = [...a, ...b]; p.pi = 0; j.amb = 1; } }], ['危険だ。先へ進む', 'n']] }, y: { t: ['smile|ありがとうございます！'], ch: [['離れるなよ', null]] }, n: { t: ['n|……わかりました。急ぎましょう。'], ch: [['ああ', null]] } } }, { quick: 1, end: () => { if (p.via) G.feed('目的地が増えた'); } }); }
    if (!p.path[p.pi] && !mine.length && !this.fight) { j.stage = 'end'; Talk.open(p, j.say(FIELD.end[j.key] ? [].concat(FIELD.end[j.key]) : [FIELD.end.any], [['気をつけてな', null]]), { quick: 1, end: () => this.done() }); }
  },
  walkVip(j, p, dt, d) { const danger = G.enemies.some(e => e.alive && e.job && !e.calm && Math.hypot(e.p.x - p.p.x, e.p.z - p.p.z) < 34), P = G.player.p; p.crouch = damp(p.crouch, danger ? .9 : 0, 7, dt); p.post = danger ? 'fear' : 'idle'; p.mood = danger ? 'sad' : 'n'; if (danger || d > 15) { p.walk = damp(p.walk, 0, 9, dt); if (!danger) { p.gaze(P, dt); p.face2(Math.atan2(P.x - p.p.x, P.z - p.p.z), dt); } } else { p.gaze(null, dt); p.go(dt, d > 9 ? 1.7 : 2.9); } },
  hitVip(n) { const j = this.job; if (!j?.hp) return; j.hp -= n; Radio.say('guard'); },
  // 調査：手がかりを探し、目撃者に話を聞く
  probe(j, dt, D, mine) {
    if (j.stage === 'go') { if (D > 46) return; j.stage = 'on'; j.got = 0; const L = []; for (let i = 0; i < 40 && L.length < 3; i++) { const q = World.pos(World.around(j.x, j.z, 24)); if (L.every(p => Math.hypot(p.x - q.x, p.z - q.z) > 9) && World.path(j.x, j.z, q.x, q.z).length) L.push(q); } j.pts = L; this.clues(L); const w = World.pos(World.around(j.x, j.z, 7)), p = j.p = Folk.hire(null, w.x, w.z); if (p) { p.name = '目撃者'; p.mute = false; p.busy = (dt, d) => { p.gaze(d < 9 ? G.player.p : null, dt); if (d < 9) p.face2(Math.atan2(G.player.p.x - p.p.x, G.player.p.z - p.p.z), dt); p.post = j.trap ? 'fear' : 'cross'; p.crouch = damp(p.crouch, j.trap ? .9 : 0, 6, dt); }; p.talk = () => Talk.open(p, { start: [[null, 'a']], nodes: { a: { t: pick(FIELD.wit), ch: [['助かった', null]] } } }, { quick: 1, end: () => { p.mute = true; this.found('目撃者の証言'); } }); } Radio.say('near'); G.feed('手がかりを探そう'); return; }
    if (j.trap) { if (!mine.length) this.done(); return; } if (D > 120 && (j.t += dt) > 12) this.fail('現場を離れた');
  },
  found(t) { const j = this.job; if (!j) return; j.got++; G.banner(`手がかり ${Math.min(3, j.got)}/3`, t); Sound.play('coin', { vol: .5 }); if (j.got < 3) return Radio.say('clue'); this.clues([]); Radio.say('clue3'); j.trap = true; if (j.p) j.p.mute = true; const P = G.player.p; for (let i = 0; i < Math.min(4, 2 + j.d.danger); i++) { const e = this.tag(this.foe({ x: P.x, z: P.z }, 32)); if (e) e.home = { x: P.x, z: P.z, r: 18 }; } },
  // 救助：見張りを倒し、捕まっている人に声をかける
  rescue(j, dt, D, mine) {
    if (j.stage === 'go') { if (D > 72) return; j.stage = 'on'; for (const e of G.enemies) if (e.alive && !e.see && !e.isBoss) { e.alive = false; e.root.visible = false; } for (let i = 0; i < 4; i++) this.tag(this.foe(j, 7, true)); j.left = j.d.danger; const p = j.p = Folk.hire(j.who === 'yuzu' ? 'yuzu' : null, j.x, j.z); if (p) { if (!p.id) p.name = '捕まっていた人'; p.mute = true; p.busy = (dt, d) => { p.crouch = damp(p.crouch, j.ok ? 0 : 1, 4, dt); p.post = j.ok ? 'idle' : 'fear'; if (!j.ok) p.mood = 'sad'; p.gaze(d < 8 ? G.player.p : null, dt); if (j.ok) p.face2(Math.atan2(G.player.p.x - p.p.x, G.player.p.z - p.p.z), dt); }; p.talk = () => { j.ok = 1; Talk.open(p, { start: [[null, 'a']], nodes: { a: { t: p.id === 'yuzu' ? FIELD.saveY : FIELD.save, ch: [['もう大丈夫だ', null]] } } }, { quick: 1, end: () => this.done() }); }; } Radio.say('hostage'); return; }
    const hot = mine.some(e => !e.calm); if (j.left > 0 && hot && mine.length < 4 && (this.spT = (this.spT || 0) - dt) < 0) { this.spT = rand(2, 4); if (this.tag(this.foe(j, 26))) { j.left--; Radio.say('more'); } } if (!mine.length && (j.left <= 0 || !this.fight)) { j.left = 0; if (!j.p) return this.done(); if (j.p.mute) { j.p.mute = false; G.feed('助けに行こう'); } } if (D > 130 && (j.t += dt) > 12) this.fail('現場を離れた');
  },
  // 光る印。手がかりと、街の情報
  clues(L) { if (!this.gem) { this.gem = Array.from({ length: 5 }, (_, i) => { const g = new THREE.Group(), c = i < 3 ? [2.4, 1.6, .4] : [.5, 2.1, 2.3], m = new THREE.Mesh(new THREE.OctahedronGeometry(.13), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) })), r = new THREE.Mesh(new THREE.RingGeometry(.34, .42, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: .8, depthWrite: false })); r.position.y = .07; g.add(m, r); g.visible = false; G.scene.add(g); return g; }); } this.clue = L.map((q, i) => ({ ...q, m: this.gem[i], text: pick(FIELD.clue) })); for (let i = 0; i < 3; i++) { this.gem[i].visible = !!L[i]; if (L[i]) this.gem[i].position.set(L[i].x, 0, L[i].z); } },
  lore() { const P = G.player.p; this.lores ||= LORE.map(l => ({ ...l, ...World.pos(World.near(World.cell(l.x, l.z))) })); if (!this.gem) this.clues([]); const n = this.lores.filter(l => !Life.s.info[l.id] && Math.hypot(l.x - P.x, l.z - P.z) < 60); for (let i = 0; i < 2; i++) { const g = this.gem[3 + i], l = n[i]; g.visible = !!l; if (l) g.position.set(l.x, 0, l.z); } },
  tag(e) { if (e) e.job = true; return e; },
  done() {
    const j = this.job, n = Math.round(j.reward * (1 + G.mods.gold)); Hunter.earn(n); this.city[j.kind] = (this.city[j.kind] || 0) + 1; Life.log(j.title, n); Life.stat('jobs'); Life.stat('j_' + j.kind); if (j.boss) Life.stat('b_' + j.boss.name); Life.gain(30 + j.reward / 40 | 0); if (j.story) { Life.set(j.story); if (j.story === 'st2') Life.s.heard.met_yuzu = 1; Life.check(); } if (j.info) Life.learn(j.info);
    this.alert(j, 60); this.drop(); Life.pass(60); G.slow = Math.max(G.slow, .7); G.banner('仕事完了!!', `報酬 +${yen(n)}`); Sound.play('rare', { vol: .6 }); G.gun.supply(.5); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 2); G.feed('弾薬を補給'); this.evT = rand(80, 140); Radio.say(j.story || 'win'); Hunter.save();
  },
  fail(t) { const s = this.job?.story; this.drop(); Radio.say(/逃げ|離れ|去/.test(t) ? 'lost' : 'lose'); G.banner(t, s ? '同じ人に話しかければ、もう一度挑める' : '街ではまた次の仕事が見つかる'); this.evT = rand(40, 70); },
  faint() { // 倒れたらセーフハウスで目を覚ます。手に入れた賞金は減らない
    if (this.job) this.drop(); Life.pass(180, true); this.arrive({ x: -39.4, z: -7.3, yaw: 0 }); G.player.hp = G.maxHp; G.player.crT = 0; G.gun.ads = 0; G.deadT = 0; G.gun.supply(1); G.state = 'play'; document.body.dataset.s = 'play'; G.crBtn(); if (!G.touch) G.lock(); this.evT = 60; G.banner('セーフハウス', '誰かが運んでくれたらしい'); Radio.say('faint');
  },
  goal() { const j = this.job, w = `${Life.clock()}　${TIMES[Env.time].name}・${WEATHERS[Env.weather].name}`; if (!j) return this.pin ? `${this.pin.name}へ　${this.far(this.pin)}m` : w; const t = j.limit ? `　${mmss(j.limit)}` : ''; if (j.stage === 'go') return `現場へ ${this.far(j)}m${t}`; if (j.kind === 'escort') return j.stage === 'meet' ? '依頼人と話す' : this.far(j.p.p) > 15 ? '依頼人が待っている' : `目的地まで ${Math.round(Math.hypot(j.to.x - j.x, j.to.z - j.z))}m`; if (j.kind === 'probe') return j.trap ? '襲ってきた敵を倒す' : `手がかり ${j.got}/3`; if (j.kind === 'rescue') { const n = G.enemies.filter(e => e.alive && e.job).length; return n || j.left > 0 ? `見張り 残り${n}人` : '捕まっている人に声をかける'; } if (j.kind === 'chase') return G.bossE.calm ? '運び屋に近づく' : '逃げる運び屋を倒す'; if (j.boss) return j.J.goal; if (j.kind === 'hold') return `輪の中でおさえる　あと${Math.ceil(25 - j.gauge)}秒`; return `残り ${G.enemies.filter(e => e.alive && e.job).length + j.left}人${t}`; },
  far(q) { return Math.round(Math.hypot(q.x - G.player.p.x, q.z - G.player.p.z)); },
  // 目的地の方向を画面に示す
  mark() {
    const jb = this.job, q = jb?.kind === 'escort' && jb.stage === 'on' ? (this.far(jb.p.p) > 15 ? jb.p.p : jb.to) : jb?.kind === 'rescue' && jb.p && !jb.p.mute ? jb.p.p : jb && (['go', 'meet'].includes(jb.stage) || jb.kind === 'chase' || jb.kind === 'hold') ? jb : !this.job && this.pin, el = $('mark'); if (this.pin && !this.job && this.far(this.pin) < 5) { this.pin = null; el.hidden = true; return; } if (!q) { el.hidden = true; return; } const v = new V3(q.x, 2.6, q.z).applyMatrix4(G.camera.matrixWorldInverse), back = v.z > 0; v.applyMatrix4(G.camera.projectionMatrix); let x = v.x, y = v.y; if (back) { x = -x; y = -1; } const m = Math.max(Math.abs(x) / .8, Math.abs(y) / .62, back ? 1 : 0); if (m > 1 || back) { x = clamp(x / (m || 1), -.8, .8); y = clamp(y / (m || 1), -.62, .62); if (back) x = x < 0 ? -.8 : .8; }
    el.hidden = false; el.style.transform = `translate(${((x + 1) / 2 * G.W).toFixed(1)}px,${((1 - y) / 2 * G.H).toFixed(1)}px)`; G.set('markD', `${this.far(q)}m`); el.classList.toggle('pin', !this.job);
  },
  // ---- 話す、調べる ----
  seek() {
    const w = Arena.act(); if (w) return this.show(w); const P = G.player.p, hot = this.fight > 5, at = (q, r) => Math.hypot(q.x - P.x, q.z - P.z) < r && Math.abs((q.y || 0) - P.y) < 1.4; let s = null; const c = this.clue?.find(q => q.m.visible && at(q, 1.9)); if (c) s = { id: 'c' + c.x, act: 'clue', c, label: '手がかりを調べる' };
    if (!s && !hot) { const p = Folk.near(P); if (p) s = p.talk ? { id: 'p' + p.key, act: 'talk', p, label: p.name } : { id: 'p' + p.key + (p.ask ? 1 : 0), act: 'talk', p, label: p.id ? CAST[p.id].name : p.ask ? '困っている人' : p.role }; } if (!s && !hot) { const l = this.lores?.find(l => !Life.s.info[l.id] && at(l, 2)); if (l) s = { id: l.id, act: 'lore', l, label: '気になるものを調べる' }; }
    if (!s && !hot) { const q = SPOTS.find(s => at(s, s.r + .4)); if (q) s = HOURS[q.id] && !Folk.open(q.id) ? { id: q.id + 'x', act: 'closed', label: Folk.hours(q.id) } : q.act === 'shop' && !Folk.atShop(q.id) ? { id: q.id + 'y', act: 'closed', label: CAST[HOURS[q.id].who].name + 'は席を外している' } : q; }
    this.show(s);
  },
  // 右側の大きなボタンに出す
  show(s) { if (s?.id !== this.act?.id) { const b = $('act'); b.hidden = !s; if (s) { b.className = s.act === 'talk' ? 'me' : s.act === 'quit' ? 'quit' : s.act === 'closed' ? 'off' : ''; b.innerHTML = `<b>${G.touch ? { talk: '話す', closed: '―', quit: '中断', shop: '買う', rest: '休む', bath: '入る', deco: '開く' }[s.act] || '調べる' : 'E'}</b><span>${s.label}</span>`; } } this.act = s; },
  pay(n) { if (Hunter.s.money < n) { G.feed(`あと ${yen(n - Hunter.s.money)} 足りない`); Sound.play('dry', { vol: .6 }); return false; } Hunter.s.money -= n; Hunter.save(); Sound.play('coin', { vol: .6 }); return true; },
  eat() { if (this.full > 0) { this.full = 240; return; } this.full = 240; G.maxHp += 25; G.player.hp = G.maxHp; Life.pass(20); if (Talk.on) Talk.note('体力の上限 +25（4分間）'); },
  bath() { G.player.hp = G.maxHp; this.tonic = Math.max(this.tonic, 180); Life.pass(30, true); Sound.play('swap', { vol: .3 }); G.banner('いい湯だった', '体力満タン。3分間、傷の治りが早い'); this.keep(); },
  guard() { this.plate = 300; G.maxHp += 40; G.player.hp = Math.min(G.maxHp, G.player.hp + 40); },
  rumor() { this.order('bounty', pick(DISTRICTS.filter(d => d !== this.dist)).id, { k: 1.5 }); },
  buyInfo() { const l = LORE.filter(l => !Life.s.info[l.id]); if (!l.length) return; Life.last = pick(l).id; Life.learn(Life.last); },
  use() {
    const s = this.act; if (!s || G.state !== 'play') return; const menu = f => { Home.street = true; f(); };
    ({ quit: () => Arena.use(), shop: () => menu(() => Shop.open(s.shop || s.id)), talk: () => s.p.talk ? s.p.talk() : Talk.open(s.p), clue: () => { s.c.m.visible = false; this.found(s.c.text); }, lore: () => { Life.learn(s.l.id); this.lore(); G.banner(INFO[s.l.id].name, 'データベースに記録した'); }, closed: () => G.feed(s.label), gear: () => menu(() => Home.gear()), deco: () => Deco.open(), bath: () => this.bath(), rest: () => menu(() => Home.bed()), board: () => menu(() => Home.missions('normal')),
      cache: () => { if (this.caches[s.id] > G.time) return G.feed('いまは空だ'); this.caches[s.id] = G.time + 150; G.gun.supply(.5); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 1); Sound.play('magin', { vol: .8 }); G.feed('弾薬を補給'); } })[s.act]?.();
  },
  back() { // メニューから街へ戻る。装備を替えていたら持ちなおす
    const e = JSON.stringify([Hunter.s.equip, Life.s.tune]); if (G.loaded !== e) { const k = G.player.hp / G.maxHp; G.mods = Hunter.mods(); G.maxHp = 100 + G.mods.hp + (this.full > 0 ? 25 : 0) + (this.plate > 0 ? 40 : 0); G.player.hp = G.maxHp * k; G.gun.load(G.mods); G.gun.reset(); } G.play();
  },
  sleep(t) { Life.until(t); Env.set(Life.look(), 'clear', true); Env.wleft = 100; G.player.hp = G.maxHp; G.gun.supply(1); G.nadeN = Math.max(G.nadeN, 3 + G.mods.nade); this.board(); Folk.shift(true); this.keep(); Home.street = false; this.back(); G.banner(TIMES[t].name, 'よく休んだ。体力と弾薬は満タン'); },
  // ---- 地図 ----
  drawMap(c, sel, V) { // V: 映す範囲
    if (!this.base) { const b = this.base = document.createElement('canvas'), K = 3; b.width = (CITY.x1 - CITY.x0) * K; b.height = (CITY.z1 - CITY.z0) * K; const g = b.getContext('2d'); g.scale(K, K); g.translate(-CITY.x0, -CITY.z0); g.fillStyle = '#17141b'; g.fillRect(CITY.x0, CITY.z0, 700, 400); g.fillStyle = '#1c1116'; g.fillRect(CITY.x0, CITY.z0, YAMI_X - CITY.x0, 400); g.fillStyle = '#123038'; g.fillRect(YAMI_X, 136, 500, 40); g.fillStyle = '#4a4552'; for (const r of ROADS.v) g.fillRect(r.c - Math.max(r.w, 3) / 2, r.a, Math.max(r.w, 3), r.b - r.a); for (const r of ROADS.h) g.fillRect(r.a, r.c - Math.max(r.w, 3) / 2, r.b - r.a, Math.max(r.w, 3)); g.fillStyle = '#6a6474'; for (const r of ROADS.v) if (!r.y) g.fillRect(r.c - .3, r.a, .6, r.b - r.a); for (const r of ROADS.h) if (!r.y) g.fillRect(r.a, r.c - .3, r.b - r.a, .6); for (const q of World.boxes) { if (q.y1 < 2.2 || q.y0 > 9) continue; const y = q.x1 < YAMI_X; g.fillStyle = q.y1 > 12 ? (y ? '#3c2830' : '#322c3a') : y ? '#33222a' : '#28232f'; g.fillRect(q.x0, q.z0, q.x1 - q.x0, q.z1 - q.z0); } }
    const g = c.getContext('2d'), K = this.base.width / (CITY.x1 - CITY.x0), s = c.width / (V.x1 - V.x0), X = x => (x - V.x0) * s, Z = z => (z - V.z0) * s; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(this.base, (V.x0 - CITY.x0) * K, (V.z0 - CITY.z0) * K, (V.x1 - V.x0) * K, (V.z1 - V.z0) * K, 0, 0, c.width, c.height); g.lineJoin = 'round'; g.textAlign = 'center';
    // 選んだ区分けを明るく、ほかを沈める
    const A = V.areas; g.save(); g.beginPath(); g.rect(0, 0, c.width, c.height); const D = d => { g.rect(X(d.x0), Z(d.z0), (d.x1 - d.x0) * s, (d.z1 - d.z0) * s); }; const zone = d => { if (d.id !== 'bay') return D(d); g.rect(X(-208), Z(86), 416 * s, 60 * s); g.rect(X(80), Z(25), 128 * s, 61 * s); }; g.fillStyle = 'rgba(11,9,14,.42)'; g.beginPath(); for (const d of A) if (d !== sel) zone(d); g.fill(); g.fillStyle = 'rgba(255,63,104,.2)'; g.beginPath(); zone(sel); g.fill(); g.restore(); g.strokeStyle = 'rgba(244,241,234,.5)'; g.lineWidth = 3; g.setLineDash([12, 9]); for (const d of A) if (d.id !== 'bay') g.strokeRect(X(d.x0), Z(d.z0), (d.x1 - d.x0) * s, (d.z1 - d.z0) * s); g.setLineDash([]);
    for (const t of TURF) { g.fillStyle = 'rgba(255,63,104,.3)'; g.strokeStyle = '#ff3f68'; g.lineWidth = 4; g.beginPath(); g.arc(X(t.x), Z(t.z), t.r * s, 0, 7); g.fill(); g.stroke(); }
    for (const l of LORE) if (Life.s.info[l.id]) { g.fillStyle = '#35d0dc'; g.save(); g.translate(X(l.x), Z(l.z)); g.rotate(Math.PI / 4); g.fillRect(-9, -9, 18, 18); g.restore(); }
    Home.sites().forEach((p, i) => { if (p.x < V.x0) return; const o = Folk.open(p.id); g.fillStyle = o ? '#f4f1ea' : '#8a8494'; g.strokeStyle = '#0b090e'; g.lineWidth = 3; g.beginPath(); g.arc(X(p.x), Z(p.z), 20, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#0b090e'; g.font = '700 29px "Barlow Condensed",sans-serif'; g.fillText(i + 1, X(p.x), Z(p.z) + 10); });
    const dot = (q, col) => { g.fillStyle = col; g.strokeStyle = '#0b090e'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(q.x), Z(q.z)); g.lineTo(X(q.x) - 20, Z(q.z) - 30); g.arc(X(q.x), Z(q.z) - 37, 21, 2.8, 6.62); g.closePath(); g.fill(); g.stroke(); }; if (this.pin) dot(this.pin, '#fff'); if (this.job) { if (this.job.to) dot(this.job.to, '#35d0dc'); dot(this.job, '#ffb020'); }
    if (!this.on) return; const P = G.player; g.save(); g.translate(X(P.p.x), Z(P.p.z)); g.rotate(-P.yaw); g.fillStyle = '#ff3f68'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -28); g.lineTo(20, 21); g.lineTo(0, 10); g.lineTo(-20, 21); g.closePath(); g.fill(); g.stroke(); g.restore();
  },
};

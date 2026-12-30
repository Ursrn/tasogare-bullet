// 限定装備と日替わりのガチャ：何が、いつ出るかの表と、限定装備だけの撃ち方、形、絵
// どちらも日本時間の日付だけで決まるので、同じ版で遊ぶ人には、同じ物が同じ期間に出る
const JST = 9 * 36e5, DAY = 864e5;
// 端末の時計がずれていても期間がそろうように、公開元のサーバーの時刻に合わせる。取れないときは端末の時計を使う
const Clock = {
  off: 0, at: -1e9, busy: false, EVERY: 6e5,
  now() { return Date.now() + this.off; },
  day() { return Math.floor((this.now() + JST) / DAY); },
  async sync() {
    if (this.busy || performance.now() - this.at < this.EVERY || !/^https?:$/.test(location.protocol)) return; this.busy = true;
    try { const a = Date.now(), r = await fetch('./', { method: 'HEAD', cache: 'no-store' }), b = Date.now(), t = Date.parse(r.headers.get('date') || ''); if (r.ok && t && b - a < 8000) { const o = t + 500 - (a + b) / 2; this.off = Math.abs(o) < 3000 ? 0 : Math.round(o); this.at = performance.now(); } } catch (e) {} this.busy = false;
  },
  init() { this.sync(); document.addEventListener('visibilitychange', () => { if (!document.hidden) { this.at = -1e9; this.sync(); } }); },
};

// ---- 限定装備。lim の付いた品は、限定装備のガチャにだけ出る（常設、週替わり、日替わり、欠片の交換には出ない） ----
// toll: n回当てるごとに、まわり r m へ dmg の衝撃　sip: 倒すと回復する体力　frost: 何秒当てていない敵なら、最初の1発が2倍になるか　encore: 頭で倒すと弾倉が満タン
const LIMGEAR = [
  { id: 'x_r', slot: 'rifle', star: 5, name: '零時', note: '日付が変わる音を、聞いたことがあるか。', trait: ['時報', '12回当てるたびに鐘が鳴り、当てた敵のまわり5mへ衝撃が走る。'], d: { cal: '時報つきフルオート', dmg: 39, rpm: 800, mag: 40, res: 240, hip: .02, kick: .009, side: .0036, toll: { n: 12, dmg: 170, r: 5 }, arm: { ...ARMS.rifle, c: [3.4, 1.6, 6], c2: [1.4, 4.6, 6] } }, pal: { tan: 0x7a48f0, blk: 0x17142e, gm: 0x3a3660 }, opt: { long: 1, glow: 0x9a7cff }, orn: 'clock' },
  { id: 'x_ra', slot: 'armor', star: 5, name: '終電の外套', note: '駅員が落とし物の棚から出してきた。誰も取りに来ない。', fx: { hp: 45, dr: .1, speed: .05 }, col: '#5a3ac8', art: 'lcoat' },
  { id: 'x_rg', slot: 'gadget', star: 5, name: '始発の切符', note: '行き先の欄だけ、まだ白い。', fx: { reload: .18, speed: .05 }, col: '#8a6cff', art: 'ticket' },
  { id: 'x_r4', slot: 'smg', star: 4, name: '改札', note: '通っていいのは、切符のある人だけ。', d: { dmg: 26, rpm: 980, mag: 40, res: 280, hip: .016, kick: .0072 }, pal: { tan: 0x30c0d8, blk: 0x20243c, gm: 0x3c4464 } },
  { id: 'x_rb', slot: 'boots', star: 4, name: '駆け込み', note: 'おやめください、と何度も言われた靴。', fx: { speed: .08, jump: .05 }, col: '#30c0d8' },

  { id: 'x_s', slot: 'smg', star: 5, name: '雨音', note: '屋根を打つ音にまぎれて、もう終わっている。', trait: ['雨宿り', '撃って倒すたびに、体力が12回復する。'], d: { cal: '雨音フルオート', dmg: 29, rpm: 1080, mag: 48, res: 336, hip: .016, kick: .007, sip: 12, arm: { ...ARMS.smg, c: [.8, 3.2, 6], c2: [3, 5.4, 6] } }, pal: { tan: 0x2090e0, blk: 0x14202e, gm: 0x34485e }, opt: { glow: 0x60d0ff }, orn: 'rain' },
  { id: 'x_sa', slot: 'armor', star: 5, name: '夜間作業の反射コート', note: '目立つのに、近づいた人はいない。', fx: { hp: 40, dr: .16 }, col: '#ff8a1e', art: 'rcoat' },
  { id: 'x_sb', slot: 'boots', star: 5, name: '水切り', note: '水たまりを三つ、続けて跳ねる。', fx: { speed: .12, dr: .05 }, col: '#2090e0', art: 'splash' },
  { id: 'x_s4', slot: 'shotgun', star: 4, name: '路肩', note: '停まるなら、ここまで。', d: { dmg: 19, pellets: 9, rpm: 82, mag: 8, res: 40, hip: .036 }, pal: { wd: 0x28323e, gm: 0x4a5866, shell: 0xff8a1e }, opt: { shroud: 0xff8a1e } },
  { id: 'x_sg', slot: 'gadget', star: 4, name: '発煙筒', note: '事故でなくても、赤い光は人を止める。', fx: { nade: 2, dr: .04 }, col: '#ff4030', art: 'flare' },

  { id: 'x_c', slot: 'shotgun', star: 5, name: '薄氷', note: '乗ったのは、そっちだ。', trait: ['ひび割れ', '8秒以上当てていない敵への最初の1発は、ダメージが2倍になる。'], d: { cal: '初撃強化ポンプ式', dmg: 19, pellets: 10, rpm: 84, mag: 8, res: 48, hip: .034, ads: .025, flash: .5, frost: 8, arm: { ...ARMS.shotgun, c: [2, 4.6, 6], c2: [4, 6, 7] } }, pal: { wd: 0xd8eef8, gm: 0x5a7890, shell: 0x60e0ff }, opt: { shroud: 0xa8e8ff, glow: 0x80f0ff }, orn: 'ice' },
  { id: 'x_ca', slot: 'armor', star: 5, name: '冷凍庫番の防寒着', note: 'マイナス四十度と、だいたいの弾に耐える。', fx: { hp: 90, dr: .05 }, col: '#4aa8d0', art: 'pcoat' },
  { id: 'x_cg', slot: 'gadget', star: 5, name: '溶けない氷', note: '中に何か見える。何かは、誰も言わない。', fx: { hp: 30, dr: .07 }, col: '#90e8ff', art: 'ice' },
  { id: 'x_c4', slot: 'sniper', star: 4, name: '氷柱', note: '軒下で、ひと晩かけて尖らせた。', d: { dmg: 210, rpm: 45, mag: 6, res: 36 }, pal: { tan: 0xb8e4f4, blk: 0x2a4052, gm: 0x4c687c } },
  { id: 'x_cb', slot: 'boots', star: 4, name: '滑り止め', note: '凍った床でも、踏んばりが利く。', fx: { dr: .06, jump: .06 }, col: '#4a7890' },

  { id: 'x_p', slot: 'pistol', star: 5, name: '幕切れ', note: '拍手は、撃ち終わってからでいい。', trait: ['アンコール', 'ヘッドショットで倒すと、その場で弾倉が満タンになる。'], d: { cal: '大口径セミオート', dmg: 64, head: 4, rpm: 380, mag: 9, res: 81, kick: .022, back: 1.8, up: 2.6, flash: .36, encore: 1, arm: { ...ARMS.pistol, c: [6, 1, 1.6], c2: [6.4, 4, 1.4] } }, pal: { slide: 0xb81830, blk: 0x1c0c12, gm: 0x4a2028 }, opt: { glow: 0xffc850 }, orn: 'curtain' },
  { id: 'x_pa', slot: 'armor', star: 5, name: '看板役者の一張羅', note: '裏地に、これまでの演目が縫いこんである。', fx: { hp: 40, dr: .08, gold: .12 }, col: '#c01838', art: 'tux' },
  { id: 'x_pg', slot: 'gadget', star: 5, name: '奈落の鍵', note: '舞台の下には、もうひとつ舞台がある。', fx: { head: .2, reload: .12 }, col: '#ffb830', art: 'key' },
  { id: 'x_p4', slot: 'lmg', star: 4, name: '喝采', note: '鳴りやまない。鳴りやませない。', d: { dmg: 34, rpm: 820, mag: 120, res: 360, hip: .034 }, pal: { tan: 0xd8a030, blk: 0x2c1018, gm: 0x5a3038 } },
  { id: 'x_pb', slot: 'boots', star: 4, name: '楽屋口', note: '出待ちに見つからず帰れる。', fx: { speed: .05, gold: .06 }, col: '#c01838' },
];
for (const i of LIMGEAR) { i.lim = 1; ITEMS.push(i); ITEM[i.id] = i; }
// 並んだ順に1週間ずつ出て、最後まで行くと最初に戻る。five: ★5（この3つだけ）、four: ★4の半分
const SERIES = [
  { t: '終電のあと', s: '誰もいないホームに、忘れ物がひとそろい', five: ['x_r', 'x_ra', 'x_rg'], four: ['x_r4', 'x_rb'], c: ['#120c34', '#6a3ae0', '#80e8ff'] },
  { t: '雨の高速道路', s: '赤い光の先は、通行止め', five: ['x_s', 'x_sa', 'x_sb'], four: ['x_s4', 'x_sg'], c: ['#081c34', '#1c78c8', '#ffb060'] },
  { t: '凍った積み荷', s: '宛名のない冷凍便が、港に着いた', five: ['x_c', 'x_ca', 'x_cg'], four: ['x_c4', 'x_cb'], c: ['#0a2a40', '#2c90b8', '#d8f8ff'] },
  { t: '地下劇場の千秋楽', s: '客は全員、賞金首', five: ['x_p', 'x_pa', 'x_pg'], four: ['x_p4', 'x_pb'], c: ['#2a0410', '#b81430', '#ffd070'] },
];
for (const u of SERIES) for (const id of [...u.five, ...u.four]) ITEM[id].from = u;

// 日替わりの★5の順番。19日でひと回り。★5を足したら、ここにも足す
const DAILY = ['g5', 'p5', 'l4', 'r4', 'b3', 'n4', 's3', 'm4', 'a7', 'k2', 'p6', 'p3', 'g8', 'r7', 'l3', 'r6', 'n3', 'a4', 's5', 'm3', 'k3'];

const Lim = {
  FIRST: Math.floor((Date.UTC(2026, 11, 28) - 4 * DAY) / (7 * DAY)), // 最初の回の週。始まる前に公開された分は、最初の回に足す
  // 何番目の回か。k: 今から何回あと
  at(k = 0) { const w = Math.max(this.FIRST, Market.week()) + k; return { ...SERIES[(w - this.FIRST) % SERIES.length], key: 'l' + w, from: Market.monday(w), end: Market.monday(w + 1) }; },
  // 次にその品が出る回
  when(it) { for (let k = 0; k < SERIES.length; k++) { const u = this.at(k); if (u.five.includes(it.id) || u.four.includes(it.id)) return { ...u, on: !k }; } },
  day(k = 0) {
    const d = Clock.day() + k, n = DAILY.length, m = (a, b) => ((a % b) + b) % b, w = Market.now().five; let five = DAILY[m(d, n)]; if (five === w) five = DAILY[m(d + 9, n)]; // 週替わりと同じ物になる日は、別の物に替える
    const L = ITEMS.filter(i => i.star === 4 && !i.lim), A = L.filter(isGun), B = L.filter(i => !isGun(i)), c = ITEM[five].col; return { key: 'd' + d, five: [five], four: [A[m(d * 3, A.length)].id, B[m(d * 3, B.length)].id], c: CUTS[five]?.c || ['#1c1030', c, '#ffe0a8'], end: (d + 1) * DAY - JST };
  },
  // ---- 撃ち方 ----
  n: 0, last: new WeakMap(),
  hit(w, e) {
    if (Range.course) return;
    if (w.frost) { const o = this.last.get(e), now = G.time, first = !o || o.g !== e.gen || now - o.t > w.frost || now < o.t || o.s === now, s = !o || o.g !== e.gen || now - o.t > w.frost || now < o.t ? now : o.s; this.last.set(e, { g: e.gen, t: now, s }); if (first && e.alive) { G.damage(e, w.dmg, G.camera.getWorldDirection(new V3()), 'body', w.kind); if (s === now && this.fx !== now) { this.fx = now; const c = e.chestP.clone(); FX.pops.add(c, POP.star2, 1.6, .16, [1.6, 4, 5]); Sound.play('lamp', { vol: .6, rate: 1.9 }); for (let i = 0; i < 12; i++) FX.streak.spark(c, new V3(rand(-6, 6), rand(-1, 5), rand(-6, 6)), rand(.2, .4), [2, 5, 6]); } } }
    if (w.toll && ++this.n >= w.toll.n) { this.n = 0; this.bell(w, e); }
  },
  bell(w, e) {
    const c = e.chestP.clone(), R = w.toll.r; Sound.play('lamp', { vol: .9, rate: .5, pos: c, ref: 16 }); Sound.play('down', { vol: .5 }); Post.shock(c, R, .7, .4); FX.flashLight(c, 60, .2, w.toll.c || [3, 2, 6]); for (const [s, l] of [[3, .24], [7, .38]]) FX.pops.add(c, POP.ring, s, l, w.toll.c || [1.8, 1.4, 3], { ring: 1 });
    for (const q of G.enemies.slice()) { if (!q.alive || q.pal) continue; const l = q.chestP.distanceTo(c); if (q !== e && (l > R || !World.los(c, q.chestP))) continue; const D = q.p.clone().sub(G.player.p).setY(0).normalize(), n = w.toll.dmg * (1 - Math.min(l, R) / R * .5); if (q.shp > 0) Foes.chip(q, n); G.damage(q, n, D, 'body', w.kind); }
  },
  kill(e, head) {
    const g = G.gun, w = g.cur, P = G.player; if (!w || g.since > .6) return;
    if (w.sip && P.hp > 0 && P.hp < G.maxHp) { P.hp = Math.min(G.maxHp, P.hp + w.sip); for (let i = 0; i < 8; i++) FX.streak.spark(new V3(P.p.x + rand(-.5, .5), P.p.y + rand(1.2, 2), P.p.z + rand(-.5, .5)), new V3(0, -2.5, 0), .4, [1, 3.4, 5]); }
    if (w.encore && head && w.ammo < w.mag) { w.ammo = w.mag; g.reloading = 0; Sound.play('magin', { vol: .7 }); Sound.play('bolt', { vol: .5, delay: .08 }); }
  },
  // ---- 上着、靴、道具の絵 ----
  ART: {
    lcoat: (c, w, K) => `<path d="M36 12L16 24l-6 34 12 3-6 35h68l-6-35 12-3-6-34-20-12-14 8z" fill="${c}"/><path d="M36 12l14 22 14-22-14 8z" fill="${w}"/><path d="M50 34v62M22 61l5-24M78 61l-5-24"/><circle cx="43" cy="48" r="2.500" fill="${K}"/><circle cx="57" cy="48" r="2.500" fill="${K}"/><circle cx="43" cy="62" r="2.500" fill="${K}"/><circle cx="57" cy="62" r="2.500" fill="${K}"/><path d="M12 44l13 3M88 44l-13 3" stroke="#ffd84a" stroke-width="4"/>`,
    rcoat: (c, w) => `<path d="M34 14L14 26l6 30 10-3v42h40V53l10 3 6-30-20-12-16 8z" fill="${c}"/><path d="M30 58h40v9H30zM30 78h40v9H30zM17 40l12-4 2 8-12 4zM83 40l-12-4-2 8 12 4z" fill="#e8ffb0"/><path d="M40 20v36M60 20v36" stroke="#e8ffb0" stroke-width="6"/><path d="M34 14l16 18 16-18-16 8z" fill="${w}"/><path d="M50 32v63"/>`,
    pcoat: (c, w) => `<path d="M32 20q-20 4-22 22l2 26 16 2v24h44V70l16-2 2-26q-2-18-22-22z" fill="${c}"/><path d="M28 44h44M28 57h44M28 70h44M28 83h44M11 52l16 2M89 52l-16 2"/><path d="M28 26q-2-18 22-18t22 18q-8 10-22 10t-22-10z" fill="${w}"/><path d="M36 24q2-9 14-9t14 9q-6 5-14 5t-14-5z" fill="#1a1024"/><path d="M50 36v58"/>`,
    tux: (c, w, K) => `<path d="M34 12L14 24l5 34 11-3 4 13-10 28 26-20 26 20-10-28 4-13 11 3 5-34-20-12-16 8z" fill="${c}"/><path d="M38 14l12 44 12-44-12 6z" fill="${w}"/><path d="M34 12l-4 22 20 26 20-26-4-22" fill="none" stroke="#ffb830" stroke-width="4"/><path d="M42 24l8 5 8-5v11l-8-4-8 4z" fill="${K}"/><circle cx="50" cy="66" r="2.500" fill="#ffd84a"/>`,
    ticket: (c, w) => `<path d="M10 34l70-16 5 16q-7 4-3 12l5 16-70 18-5-16q7-4 3-13z" fill="${c}"/><path d="M24 42l42-10 5 22-42 11z" fill="${w}"/><path d="M32 47l22-5M34 56l14-4M74 26l10 32" stroke-dasharray="5 4"/>`,
    splash: (c, w) => `<path d="M28 10h24v34l26 12q8 4 8 13v7H28z" fill="${c}"/><path d="M24 70h64v10H24z" fill="${w}"/><path d="M42 28h12M42 37h12M52 48l9-7"/><path d="M8 92q12-12 22 0 12-12 22 0 12-12 22 0 8-9 18-3" stroke="#80e0ff" stroke-width="6" fill="none"/><path d="M12 74l-6-10M18 62l-4-12" stroke="#80e0ff" stroke-width="5"/>`,
    flare: (c, w) => `<path d="M22 90l34-50 12 8-34 50z" fill="${c}"/><path d="M28 81l12 8M46 55l12 8" stroke="${w}" stroke-width="6"/><path d="M62 40Q54 24 68 6q0 10 8 14 8-2 10-10 8 18-4 30-10 8-20 0z" fill="#ffb020"/><path d="M68 34q-2-8 5-13 6 7 2 13z" fill="${w}"/>`,
    ice: (c, w) => `<path d="M50 6l34 18v44L50 92 16 68V24z" fill="${c}"/><path d="M50 6l34 18-34 18-34-18z" fill="${w}"/><path d="M50 42v50"/><path d="M28 44l10 24M38 44l-6 14M66 72l10-22" stroke="${w}" stroke-width="4"/><circle cx="62" cy="60" r="6" fill="#1a1024"/>`,
    key: (c, w, K) => `<path d="M30 8q22 0 22 22 0 9-6 15l36 36-6 6 6 6-7 7-6-6-7 7-8-8 6-6-26-28q-26 0-26-28 0-23 22-23z" fill="${c}"/><circle cx="29" cy="30" r="10" fill="${K}"/><path d="M44 50l26 27" stroke="${w}" stroke-width="4"/>`,
  },
};

Object.assign(Star.ORN, {
  // 零時：機関部の左右に、十二時を指す文字盤。銃身に時計の輪
  clock(b, g) {
    for (const s of [-1, 1]) { b.add('metal', CylZ(.0275, .0275, .004, 32), xf(s * .0195, -.012, .03, 0, Math.PI / 2, 0), 0xe8e4f8); b.add('metal', new THREE.TorusGeometry(.0275, .0032, 8, 36), xf(s * .0215, -.012, .03, 0, Math.PI / 2, 0), 0xc8a050); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = .022; b.add('poly', Box(.0016, i % 3 ? .003 : .0056, .0018), xf(s * .0222, -.012 + Math.cos(a) * r, .03 + Math.sin(a) * r, a, 0, 0), 0x17142e); } b.add('glow', Box(.0016, .019, .0024), xf(s * .023, -.003, .0312), g); b.add('glow', Box(.0016, .013, .0032), xf(s * .023, -.006, .0286), g); b.add('metal', new THREE.SphereGeometry(.0032, 10, 8), xf(s * .0225, -.012, .03), 0xc8a050); }
    for (let i = 0; i < 3; i++) b.add(i === 1 ? 'glow' : 'metal', new THREE.TorusGeometry(.03 - Math.abs(i - 1) * .003, i === 1 ? .0022 : .003, 8, 36), xf(0, .001, -.43 - i * .02), i === 1 ? g : 0xc8a050); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; b.add('metal', limb([Math.sin(a) * .029, .001 + Math.cos(a) * .029, -.45], [Math.sin(a) * .036, .001 + Math.cos(a) * .036, -.45], i % 3 ? .0014 : .0026, .001, 6), null, 0xc8a050); }
  },
  // 雨音：銃口で開いた小さな傘と、横を流れる雨だれ
  rain(b, g) {
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.PI / 4 + a, p = (q, r, z) => [Math.sin(q) * r, .002 + Math.cos(q) * r, z]; b.add('metal', limb(p(a, .014, -.31), p(a, .052, -.268), .0022, .0016, 6), null, 0xe0f0fa); b.add('glow', limb(p(a, .052, -.268), p(c, .052, -.268), .0014, .0014, 5), null, g); b.add('metal', limb(p(a, .034, -.29), p(c, .034, -.29), .0013, .0013, 5), null, 0xe0f0fa); b.add('metal', new THREE.SphereGeometry(.0034, 8, 6), xf(...p(a, .053, -.267)), 0xe0f0fa); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = .15 - i * .031, y = .012 - (i * 7 % 5) * .0055; b.add('glow', limb([s * .0212, y + .008, z - .004], [s * .0212, y - .006, z + .004], .0009, .0019, 6), null, i % 2 ? g : 0xf0fcff); }
  },
  // 薄氷：銃身をおおう氷の結晶
  ice(b, g) {
    const r = seeded(31); for (let i = 0; i < 26; i++) { const a = -2.1 + r() * 4.2, z = -.16 - r() * .36, l = .016 + r() * .03, x = Math.sin(a), y = Math.cos(a), k = i % 4 === 0; b.add(k ? 'glow' : 'metal', limb([x * .012, .008 + y * .012, z], [x * (.016 + l), .01 + y * (.012 + l), z - .012 - r() * .024], .0062 - r() * .002, .0006, 5), null, k ? g : i % 2 ? 0xeafaff : 0xa8dcf4); }
    for (const s of [-1, 1]) chain(b, 'glow', [[s * .02, .016, .07], [s * .02, -.004, .045], [s * .02, .01, .022], [s * .02, -.018, -.01], [s * .02, .002, -.04], [s * .02, -.02, -.075]], .0015, g, 5); for (let i = 0; i < 5; i++) b.add('metal', limb([0, -.03, -.24 - i * .055], [0, -.05 - r() * .022, -.24 - i * .055], .0048, .0006, 6), null, 0xd0f0ff);
  },
  // 幕切れ：銃身の下に下がる緞帳と、金の房
  curtain(b, g) {
    for (let i = 0; i < 9; i++) { const z = -.03 - i * .0135; for (const s of [-1, 1]) b.add('cloth', limb([s * .0125, -.014, z], [s * .011, -.05 - Math.abs(i - 4) * .0032, z], .0066, .0076, 8), null, i % 2 ? 0xc01830 : 0x8a0c20); }
    b.add('metal', rbox(.034, .007, .13, .002), xf(0, -.0165, -.084), 0xd8a030); for (const s of [-1, 1]) { chain(b, 'metal', [0, 1, 2, 3, 4, 5, 6].map(i => [s * .0195, -.027 - Math.sin(i * Math.PI / 3 % Math.PI) * .009, -.028 - i * .0185]), .0016, 0xffc850, 5); b.add('glow', Box(.0015, .003, .11), xf(s * .0176, -.0165, -.084), g); for (const z of [-.028, -.139]) b.add('metal', limb([s * .0195, -.027, z], [s * .0195, -.055, z], .0018, .0042, 8), null, 0xffc850); }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.add('glow', new THREE.SphereGeometry(.0026, 8, 6), xf(s * .0138, .004, -.03 - i * .022), g);
  },
});
Object.assign(CUTS, {
  x_r: { c: ['#120c34', '#6a3ae0', '#80e8ff'], en: 'MIDNIGHT', mo: 'M50 6a44 44 0 1 0 .1 0M50 14v8M50 78v8M14 50h8M78 50h8M47 50V22M53 50V30', to: [-1.2, .1], spin: -6.28, tip: 0, roll: 0, from: [.2, .8, 0] },
  x_s: { c: ['#081c34', '#1c78c8', '#a0e8ff'], en: 'RAINFALL', mo: 'M10 48a40 40 0 0 1 80 0q-10-8-20 0-10-8-20 0-10-8-20 0-10-8-20 0zM50 8v72q0 12-12 12M20 62l-5 14M36 64l-5 14M70 62l-5 14M86 64l-5 14', to: [-1.18, .14], spin: 3.8, tip: -.9, roll: .5, from: [0, 1.1, 0] },
  x_c: { c: ['#0a2a40', '#2c90b8', '#e0faff'], en: 'THIN ICE', mo: 'M50 4v92M10 27l80 46M10 73l80-46M38 14l12 12 12-12M38 86l12-12 12 12M10 42l16-5-4-17M90 58l-16 5 4 17M10 58l16 5-4 17M90 42l-16-5 4-17', to: [-1.2, .1], spin: 1.4, tip: .6, roll: -.3, from: [.5, .5, -.3] },
  x_p: { c: ['#2a0410', '#b81430', '#ffd070'], en: 'CURTAIN CALL', mo: 'M4 8h92M8 8q26 30 4 84M26 8q14 40-8 84M92 8Q66 38 88 92M74 8Q60 48 82 92M50 34l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z', to: [-1.1, .16], spin: 9.42, tip: .3, roll: 0, from: [-.7, .1, 0] },
});

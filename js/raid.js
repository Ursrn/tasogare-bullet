// 3人レイド：週替わりの超巨大ボス（giants.js）に3人で挑み、討伐印を集めて専用の装備と交換する
// 仕組みは3人用の依頼（trio.js）と同じで、街を貸している人の端末が進め、ほかの人はそれを写す。報酬は各自の端末で受けとる
// 始めるには3人いる。始まったあとは2人でも続けられ、仕掛けは残った人数に合わせる
Object.assign(JOBS, { raid: { name: '3人レイド', tab: 'raid', cls: 'boss', pay: 30000, up: 0, n: 0, max: 4, text: d => `${d}に現れた超巨大ボスを、3人で倒す。相手は毎週月曜に替わる。`, goal: '仕掛けを解き、超巨大ボスを倒す' } });
TABS.splice(TABS.findIndex(t => t[0] === 'trio') + 1, 0, ['raid', 'レイド']); HALLTAB.unshift(['raid', 'レイド']);
MINATO.kind.raid = ['……大きすぎて、計測器の画面に入りきりません。三人で、お願いします。', '光る輪や色のついた核が出たら、手を分けてください。ひとりでは、どれも解けません。', 'smile|帰ったら、三人ぶんのお茶をいれて待ってます。'];

// 1周3週のボスと、1周4週の異変。組み合わせは12週で一周する。at: 現れる場所、gims: 体力の節目ごとの仕掛け（1 輪、2 核、3 囮）
const RAIDS = [
  { id: 'train', d: 'yami', at: [-266, -98], gims: [1, 2], say: '廃電車がつながった大ムカデ。もぐって足もとから飛び出す。', gear: 'rd_a', gun: 'rd_l' },
  { id: 'lantern', d: 'kyoku', at: [350, 72], gims: [2, 3], say: '百の夜を照らした大提灯。両手で叩き、口から火の粉を吐く。', gear: 'rd_b', gun: 'rd_m' },
  { id: 'whale', d: 'bay', at: [-165, 110], gims: [3, 1], say: '背中に灯台をのせた空飛ぶ鯨。体ごと落ちてきたあとが狙いどき。', gear: 'rd_g', gun: 'rd_n' },
];
const RAIDMOD = [
  { id: 'pack', name: '追っ手つき', text: 'スーツの一団が、戦いの途中に何度も割りこむ。' },
  { id: 'storm', name: '落雷', text: '全員の足もとへ、ときどき雷が落ちる。' },
  { id: 'rage', name: '短気', text: '攻撃の間隔が短い。そのかわり、体力は少し低い。' },
  { id: 'bare', name: 'むき出し', text: '弱点が1.35倍よく効く。受けるダメージも1.15倍。' },
];
const RAIDT = { all: 720, ring: 45, color: 45, lure: 70, hold: 4, aim: 3.2, shot: 1.15, reach: 2.8, rest: 12, bust: 48 }; // 秒と、輪の広さ、しくじったときの痛み
const RAIDGOLD = { first: 200000, again: 80000, best: 30000 }, RAIDBIKE = 'v_yowatari'; // 賞金：週の初討伐、2回目から、自己ベスト更新のおまけ（ボスごとに週1回）
const RAIDPERK = { off: .1, rate: 2 }; // 討伐者（倒した週だけ）：店の割引の上乗せと、利息の倍率
const RAIDPAY = { first: 3, each: 3, after: 1, gun: 12, gear: 6 }; // 週の最初の3回は討伐印3つ、そのあとは1つ。交換に要る数
const GIMS = [null, { t: '三つの輪', s: '1人1つ、同時に立ち続ける' }, { t: '三色の核', s: '自分の色の核を撃つ' }, { t: '光の囮', s: '狙われた人が、光を柱へ引く' }];

// ---- 専用の装備。ガチャにも欠片の交換にも出ない（lim）。raid: 手に入るボス ----
// bond: 30m以内にいる仲間1人ごとに上がる威力
const RAIDGEAR = [
  { id: 'rd_l', raid: 'train', slot: 'lmg', star: 5, name: '終着', note: '三人で降りた駅は、ひとりのときより少し明るい。', trait: ['相乗り', '30m以内に仲間が1人いるごとに、威力が10%上がる。'], d: { cal: '相乗り軽機関銃', dmg: 43, rpm: 780, mag: 130, res: 390, kick: .0105, speed: .92, bond: .1, arm: { ...ARMS.lmg, c: [6, 2.6, 1], c2: [2, 6, 3] } }, pal: { tan: 0xe9dcc2, blk: 0x2a2028, gm: 0x6a3a38 }, opt: { glow: 0x70ffb0 }, orn: 'train' },
  { id: 'rd_m', raid: 'lantern', slot: 'smg', star: 5, name: '送り火', note: '見送る火は、小さくていい。', trait: ['灯しつぎ', '20発撃ち続けると弾が燃えだす。撃って倒すたびに、体力が8回復する。'], d: { cal: '灯しつぎフルオート', dmg: 27, rpm: 1020, mag: 50, res: 350, hip: .016, kick: .007, hot: 20, sip: 8, arm: { ...ARMS.smg, c: [6, 3, 1], c2: [6, 5, 2] } }, pal: { tan: 0xe06838, blk: 0x1c1420, gm: 0x5a3a30 }, opt: { glow: 0xffb840 }, orn: 'lantern' },
  { id: 'rd_n', raid: 'whale', slot: 'sniper', star: 5, name: '鯨歌', note: '返事がなくても、歌うのをやめない。', trait: ['こだま', '3回当てるたびに歌が響き、当てた敵のまわり7mへ衝撃が走る。'], d: { cal: 'こだまボルトアクション', dmg: 235, head: 3.3, rpm: 56, mag: 7, res: 42, flash: .5, toll: { n: 3, dmg: 260, r: 7 }, arm: { ...ARMS.sniper, c: [1.2, 3, 6], c2: [3, 5, 7] } }, pal: { tan: 0x33427c, blk: 0x141830, gm: 0x9aa2c0 }, opt: { heavy: 1, glow: 0x9ae8ff }, orn: 'whale' },
  { id: 'rd_a', raid: 'train', slot: 'armor', star: 5, name: '車掌の外套', note: '終点まで乗った人にだけ、渡される。', fx: { hp: 60, dr: .1, ammo: .1 }, col: '#c8402c', art: 'rdcoat' },
  { id: 'rd_b', raid: 'lantern', slot: 'boots', star: 5, name: '宵宮の下駄', note: '鳴らして歩けば、だれかが振り返る。', fx: { speed: .09, hp: 30 }, col: '#e06838', art: 'geta' },
  { id: 'rd_g', raid: 'whale', slot: 'gadget', star: 5, name: '鯨の耳骨', note: '耳に当てると、遠くの仲間の声がする。', fx: { head: .16, reload: .16 }, col: '#6aa0e0', art: 'earbone' },
];
for (const i of RAIDGEAR) { i.lim = 1; ITEMS.push(i); ITEM[i.id] = i; }
Object.assign(Lim.ART, {
  rdcoat: (c, w, K) => `<path d="M34 14L14 26l6 30 10-3-4 41h48l-4-41 10 3 6-30-20-12-16 8z" fill="${c}"/><path d="M50 32v62"/><path d="M34 14l16 22 16-22-16 8z" fill="${w}"/><path d="M29 60h42v8H29z" fill="${K}"/><path d="M46 59h8v10h-8z" fill="#ffc850"/><circle cx="42" cy="46" r="2.500" fill="#ffc850"/><circle cx="42" cy="78" r="2.500" fill="#ffc850"/><circle cx="58" cy="46" r="2.500" fill="#ffc850"/><circle cx="58" cy="78" r="2.500" fill="#ffc850"/><path d="M15 42l12-3M85 42l-12-3" stroke="#ffc850" stroke-width="4"/>`,
  geta: (c, w, K) => `<path d="M10 58h80v13H10z" fill="#d8a060"/><path d="M22 71h13v20H22zM62 71h13v20H62z" fill="#a87040"/><path d="M22 57q10-28 38-30M80 57Q76 34 60 27" fill="none" stroke="${c}" stroke-width="9"/><path d="M60 27v-8" stroke="${K}"/><path d="M52 8h16v13H52z" fill="#ffc850"/><path d="M60 21v5"/><path d="M14 62h30" stroke="${w}" stroke-width="2.500"/>`,
  earbone: (c, w, K) => `<path d="M20 60Q10 28 38 14q34-12 46 18 8 28-16 34-14 4-12 18-4 12-16 8Q24 84 20 60z" fill="${w}"/><path d="M34 58Q28 36 46 28q20-6 26 10 4 16-12 20-14 4-14 16" fill="none" stroke="${c}" stroke-width="7"/><circle cx="54" cy="44" r="6" fill="${K}"/><path d="M6 40q-4 12 0 24M94 60q6 10 0 24" stroke="${c}" stroke-width="4" fill="none"/>`,
});
Object.assign(Star.ORN, {
  // 終着：機関部の行き先札と、銃身を巻く赤い帯
  train(b, g) { for (const s of [-1, 1]) { b.add('metal', rbox(.004, .03, .1, .001), xf(s * .029, .018, -.02), 0x1a1620); b.add('glow', Box(.002, .012, .078), xf(s * .032, .02, -.02), g); b.add('metal', rbox(.003, .01, .2, .001), xf(s * .0285, -.012, -.1), 0xc8402c); for (let i = 0; i < 4; i++) b.add('glow', Box(.002, .012, .014), xf(s * .029, .002, -.16 - i * .026), 0xffc870); } for (let i = 0; i < 3; i++) b.add('metal', new THREE.TorusGeometry(.021, .004, 8, 24), xf(0, .004, -.44 - i * .07), i === 1 ? 0xe9dcc2 : 0xc8402c); for (const s of [-1, 1]) b.add('metal', limb([s * .012, -.012, -.62], [s * .03, -.03, -.7], .004, .001, 6), null, 0xe8b040); },
  // 送り火：銃身の下で揺れる小さな提灯
  lantern(b, g) { for (const [z, k] of [[-.2, 1], [-.265, .72]]) { b.add('metal', limb([0, -.004, z], [0, -.028, z], .0012, .0012, 5), null, 0x1c1420); b.add('cloth', new THREE.SphereGeometry(.018 * k, 14, 10), xf(0, -.028 - .02 * k, z, 0, 0, 0, 1, 1.15, 1), 0xe06838); for (const y of [-.5, 0, .5]) b.add('glow', new THREE.TorusGeometry(.018 * k * Math.cos(y) + .0004, .0013, 6, 24).rotateX(Math.PI / 2), xf(0, -.028 - .02 * k + y * .022 * k, z), g); for (const y of [.021, -.021]) b.add('metal', Cyl(.008 * k, .008 * k, .004, 12), xf(0, -.028 - .02 * k + y * k, z), 0x1c1420); b.add('cloth', limb([0, -.05 * k - .026, z], [0, -.074 * k - .024, z], .0014, .003, 6), null, 0xc02838); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.add('glow', new THREE.SphereGeometry(.0028, 8, 6), xf(s * .021, .012, .04 - i * .03), g); },
  // 鯨歌：銃口の下の尾びれと、機関部に散る星
  whale(b, g) { const r = seeded(7); for (const s of [-1, 1]) { b.add('metal', prof([[0, 0], [.05, .004], [.1, .032], [.075, .008], [.03, -.012]], .005, .001), xf(s * .008, .002, -.66, 0, s * -.5, s * 1.2), 0x9aa2c0); b.add('metal', prof([[0, 0], [.07, -.004], [.1, -.026], [.04, -.02]], .004, .001), xf(s * .024, -.004, -.16, 0, s * .35, s * .5), 0x33427c); for (let i = 0; i < 9; i++) b.add('glow', new THREE.OctahedronGeometry(.0018 + r() * .002), xf(s * .0225, -.012 + r() * .03, .07 - i * .022), i % 3 ? g : 0xffe8a0); } b.add('glow', new THREE.TorusGeometry(.022, .0022, 8, 30), xf(0, .003, -.54), g); },
});
Object.assign(CUTS, { rd_l: { ...CUTS.x_r, c: ['#2a0c10', '#c8402c', '#ffe0a0'], en: 'TERMINUS' }, rd_m: { ...CUTS.x_s, c: ['#2a0a18', '#d85a28', '#ffd880'], en: 'FAREWELL FIRE' }, rd_n: { ...CUTS.x_c, c: ['#0a1030', '#33427c', '#b0ecff'], en: 'WHALE SONG' } });
{ const f = Star.round; Star.round = function (w, s) { const q = f.call(this, w, s); if (!w.bond) return q; const P = Duo.me.p, n = Coop.here.filter(m => m.info.hp > 0 && Math.hypot(m.P.p.x - P.x, m.P.p.z - P.z) < 30).length; return n ? { ...q, dmg: q.dmg * (1 + w.bond * n) } : q; }; }

// ---- 節目の知らせ ----
Object.assign(PHASE, {
  train: [['minato', 'surprise|車体が光に包まれました、弾が通りません！　3つの輪に、同時に立ってください！', '終電喰い、速度を上げる', '三つの輪　1人1つ、同時に立ち続ける'], ['minato', 'surprise|核が3つ、色が違います！　自分の色だけを撃ってください！', '終電喰い、脱線', '三色の核　自分の色を撃つ']],
  lantern: [['minato', 'surprise|手と頭に、色の違う灯りが！　自分の色だけを撃ってください！', '百夜提灯、灯りを分ける', '三色の核　自分の色を撃つ'], ['minato', 'surprise|誰かひとりを、ずっと見ています！　狙われた人は、光を柱のほうへ！', '百夜提灯、見つめる', '光の囮　狙われた人が、光を柱へ引く']],
  whale: [['minato', 'surprise|灯台の光が、ひとりを追っています！　狙われた人は、光を柱のほうへ！', '夜鯨、灯台を回す', '光の囮　狙われた人が、光を柱へ引く'], ['minato', 'surprise|海の音で、弾がそれます！　3つの輪に、同時に立ってください！', '夜鯨、海を呼ぶ', '三つの輪　1人1つ、同時に立ち続ける']],
});

const Raid = {
  rings: [], cores: [], marks: [], poles: [], M: null, sure: '',
  // m: 討伐印、w と n: 最後に倒した週とその週の回数、won: 倒した回数、g: 週の初討伐の賞金をもらった週、best: 最速の秒、r: 更新のおまけをもらった週
  fresh() { return { m: 0, w: 0, n: 0, won: {}, told: 0, g: 0, best: {}, r: {} }; },
  load(o) { const s = this.fresh(), n = v => Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0; if (o && typeof o === 'object') { s.m = Math.min(9999, n(o.m)); s.w = n(o.w); s.n = n(o.n); s.told = n(o.told); for (const r of RAIDS) { if (n(o.won?.[r.id])) s.won[r.id] = n(o.won[r.id]); const b = +o.best?.[r.id]; if (b > 0 && b <= RAIDT.all) s.best[r.id] = b; if (n(o.r?.[r.id])) s.r[r.id] = n(o.r[r.id]); } s.g = n(o.g); } return s; },
  get s() { return Hunter.s.raid ||= this.fresh(); },
  // ---- 週の決まり。日本時間の月曜0時に替わる ----
  mod3(a, b) { return ((a % b) + b) % b; },
  week(k = 0) { const w = Market.week() + k, i = this.mod3(w, RAIDS.length); return { w, i, r: RAIDS[i], T: TITANS[RAIDS[i].id], k: this.mod3(w, RAIDMOD.length), m: RAIDMOD[this.mod3(w, RAIDMOD.length)], from: Market.monday(w), end: Market.monday(w + 1) }; },
  // 討伐者か。倒した週の終わり（月曜0時）まで
  get hunter() { const s = this.s; return s.w === Market.week() && s.n > 0; },
  // 次に倒したときの賞金
  gold() { return this.s.g === Market.week() ? RAIDGOLD.again : RAIDGOLD.first; },
  time: t => `${Math.floor(t / 60)}分${String(Math.floor(t % 60)).padStart(2, '0')}秒${Math.floor(t * 10 % 10)}`,
  get all() { return RAIDS.every(r => this.s.won[r.id]); },
  // 3体とも倒した人へ、記念の一台を届ける
  gift() { if (!this.all || Bike.has(RAIDBIKE)) return false; Life.s.bikes[RAIDBIKE] = 1; Hunter.save(); const k = ITEM[RAIDBIKE]; Link.note('request', `「${k.name}」が届きました`, '3体の超巨大ボスを倒した人だけのバイク。ガレージで選べます', { go: 'raid' }); this.quiet(() => G.banner(`「${k.name}」を手に入れた`, '三つの夜を越えた、レイド専用のバイク')); Sound.play('grand', { vol: .7 }); return true; },
  // 今週あと何回、討伐印を多くもらえるか
  rest() { const s = this.s; return Math.max(0, RAIDPAY.first - (s.w === Market.week() ? s.n : 0)); },
  make(u = this.week()) { const d = DISTRICTS.find(d => d.id === u.r.d), j = Roam.make('raid', d, false, { at: { x: u.r.at[0], z: u.r.at[1] }, title: u.T.name, text: u.r.say, pay: this.gold(), hard: 10, lv: 9 }); return j && Object.assign(j, { reward: this.gold(), rb: u.i, rm: u.k, face: u.r.id }); },
  board() { const L = Roam.list, i = L.findIndex(j => j.kind === 'raid'), u = this.week(); if (i >= 0 && L[i].rb === u.i && L[i].rm === u.k) { L[i].reward = this.gold(); return; } if (i >= 0) L.splice(i, 1); if (Roam.job?.kind === 'raid') return; const j = this.make(u); if (j) L.push(j); },

  // ---- いまの戦い ----
  get job() { const j = Roam.job; return j?.kind === 'raid' && j.stage === 'on' ? j : null; },
  get gim() { return this.job?.g || 0; },
  get boss() { const j = this.job, e = Titan.now; return j?.up && e?.titan === RAIDS[j.rb].id ? e : null; },
  is(k) { const j = this.job; return !!j && RAIDMOD[j.rm].id === k; },
  get dm() { return this.is('bare') ? 1.15 : 1; }, get hurry() { return this.is('rage') ? .62 : 1; }, get bare() { return this.is('bare') ? 1.35 : 1; },
  alive() { return Pair.men().length; },
  // 依頼に残っていて、戦いの場所にいる人の番号
  team(j) { const near = p => Math.hypot(p.x - j.x, p.z - j.z) < 70, L = Coop.L.filter(m => !j.outs?.includes(m.key) && near(m.P.p)).map(m => m.no); if (!j.outs?.includes(Coop.key) && near(G.player.p)) L.push(Coop.no); return L.sort(); },
  // 自分の色。仕掛けが始まったときの並びで決める
  slot(no) { return this.job?.sl?.indexOf(no) ?? -1; },
  core(e, i, out) { const [b, x, y, z] = e.D.cores[i]; return out.set(x, y, z).applyMatrix4(e.bones[b].matrixWorld); },

  // ---- 親が進める ----
  raid(j, dt, D, mine) {
    const R = Roam, U = RAIDS[j.rb]; if (j.stage === 'go') {
      if (!j.pre9) { j.pre9 = 1; Titan.get(U.id); Haz.init(); } if (D > 62) return; Object.assign(j, { g: 0, k: 0, m: [0, 0, 0], cp: [0, 0, 0], sl: [], who: 0, lk: 0, gt: 0, gT: 1, gr: 0, pts: [], time: RAIDT.all, left: 0, gap: 3.2, up: 0, stT: 6, adT: 12 }); for (const t of TURF) t.live = false; Pair.begin(j, 0, 0); G.banner(TITANS[U.id].name, '来る。散らばれ'); return Pair.now();
    }
    if (!j.up) { if ((j.gap -= dt) > 0) return; j.up = 1; const e = Titan.get(U.id), w = Titan.power(); e.spawn(j.x, j.z, j.lv, { k: (1 + (w - 1) * .5) * (this.is('rage') ? .88 : 1), pow: Math.sqrt(w) }); j.pw = w; return Pair.now(); }
    const e = Titan.now; if (!e.alive) { if (!j.end) { j.end = 4.4; j.g = 0; Pair.now(); } if ((j.end -= dt) <= 0) R.done(); return; }
    if ((j.time -= dt) <= 0) return R.fail('夜が明けて、逃げられた'); if (e.state === 'enter') return;
    if (this.is('storm') && (j.stT -= dt) < 0) { j.stT = rand(4.5, 6.5); e.all(P => { const q = e.near(P, .6, .8); Haz.circle(q.x, q.z, 2.9, 1.3, e.dm(20), o => { Haz.beam(new V3(o.x, 26, o.z), new V3(o.x, 0, o.z), .6, .26); e.quake(o, .4); }); }); }
    if (this.is('pack') && (j.adT -= dt) < 0) { j.adT = 20; j.left = Math.min(4, j.left + 3); } Quest.fill(R, j, mine, 4, 30);
    if (j.g) { const sl = this.team(j); j.gt -= dt; [0, this.ring, this.color, this.lure][j.g].call(this, j, dt, e, sl); if (j.g && j.gt <= 0) this.over(j, e, 0); } Pair.lost(j, dt, D);
  },
  // 体力の節目。仕掛けを始める（ボスの側から呼ばれる）
  trial(n) {
    const j = this.job; if (!j || Duo.guest) return; const g = RAIDS[j.rb].gims[n - 1], e = Titan.now, sl = this.team(j); Object.assign(j, { g, k: 0, m: [0, 0, 0], cp: [0, 0, 0], gr: 0, sl, lk: 0, pts: [] }); j.gt = j.gT = [0, RAIDT.ring, RAIDT.color, RAIDT.lure][g]; Haz.clear();
    if (g === 1) j.pts = this.three(j, e); if (g === 2) { j.ch = 2400 * j.pw * e.maxHp / e.D.hp / Math.max(1, sl.length); sl.slice(0, 3).forEach((_, i) => { j.cp[i] = 1; }); } if (g === 3) { j.pts = this.pylons(j, e); j.who = this.next(j, -1); j.lk = RAIDT.aim + 2.5; j.shot = 0; } if (g !== 2) j.left = Math.min(4, j.left + 2); Pair.now();
  },
  three(j, e) { return Trio.three(j, 16, 40, 34, [e.p]) || [0, 1, 2].map(i => World.pos(World.near(World.cell(j.x + Math.sin(i * 2.094) * 15, j.z + Math.cos(i * 2.094) * 15)))); },
  // 囮の柱3本と、そのそばに立つ輪3つ。輪は光の通り道から外す
  pylons(j, e) {
    const P = [], H = [], o = rand(6.283); for (let i = 0; i < 3; i++) for (let n = 0; n < 40; n++) { const a = o + i * 2.094 + rand(-.5, .5) * (1 + n * .03), l = rand(15, 21), q = { x: e.p.x + Math.sin(a) * l, z: e.p.z + Math.cos(a) * l }, s = n % 2 ? 1 : -1, h = { x: q.x + Math.cos(a) * 6 * s, z: q.z - Math.sin(a) * 6 * s }, b = { x: q.x + Math.sin(a) * 6, z: q.z + Math.cos(a) * 6 }; if (n < 39 && ![q, h, b].every(p => e.fits(p.x, p.z, .9))) continue; P[i] = q; H[i] = n < 39 ? h : World.pos(World.near(World.cell(h.x, h.z))); break; } return [...P, ...H];
  },
  // 次に狙われる人
  next(j, no) { const L = Pair.men().map(m => m.no).sort(), k = L.find(n => n > no); return k ?? L[0] ?? 0; },
  ring(j, dt, e, sl) {
    const n = Math.max(1, Math.min(3, sl.length)), M = Pair.men(), m = j.pts.slice(0, 3).map((q, i) => i < n ? +M.some(o => Math.abs(o.p.y) < 1.2 && Math.hypot(o.p.x - q.x, o.p.z - q.z) < RAIDT.reach) : 0), all = m.slice(0, n).every(Boolean); if (m.join() !== j.m.join() || n !== j.n3) { j.m = m; j.n3 = n; Pair.now(); }
    j.k = clamp(j.k + (all ? dt / RAIDT.hold : -dt * .12), 0, 1); if (j.k < 1) return; j.k = 0; if (++j.gr >= 2) return this.over(j, e, 1); j.pts = this.three(j, e); j.m = [0, 0, 0]; j.gt = Math.min(j.gT, j.gt + 12); Sound.play('coin', { vol: .6 }); G.banner('輪がひらいた 1/2', '次の3つへ'); Pair.now();
  },
  color(j, dt, e, sl) { j.sl.forEach((no, i) => { if (j.cp[i] > 0 && !sl.includes(no)) { j.cp[i] = 0; Pair.now(); } }); if (!j.cp.some(v => v > 0)) this.over(j, e, 1); },
  // 核に当たった
  chip(i, n) { const j = this.job, e = this.boss; if (!j || !e || !(j.cp[i] > 0)) return; j.cp[i] = Math.max(0, j.cp[i] - n / j.ch); if (j.cp[i] > 0) return; const p = this.core(e, i, new V3()); Pair.now(); Sound.play('stone', { vol: 1 }); G.banner(`${TRIOC[i]}の核が割れた`, j.cp.some(v => v > 0) ? `残り${j.cp.filter(v => v > 0).length}つ` : ''); FX.explode(p, true); },
  lure(j, dt, e) {
    const M = Pair.men(), T = M.find(m => m.no === j.who); if (!T) { j.who = this.next(j, j.who); j.lk = Math.max(j.lk, 2); return Pair.now(); } const h = j.pts[3 + j.gr], on = +M.some(m => m.no !== j.who && Math.hypot(m.p.x - h.x, m.p.z - h.z) < RAIDT.reach); if (on !== j.m[0]) { j.m = [on, 0, 0]; Pair.now(); }
    if (j.shot > 0) { j.shot -= dt; return; } if ((j.lk -= dt) > 0) return;
    // 向きが決まる。少しあとに撃つ
    const a = Math.atan2(T.p.x - e.p.x, T.p.z - e.p.z), x = e.p.x, z = e.p.z, S = RAIDT.shot, gr = j.gr; j.lk = 0; j.shot = S + .9; Pair.now(); Sound.play('rise', { vol: .6 });
    Haz.lane(x, z, a, 46, 4.4, S, e.dm(32), () => {
      const s = e.headP.clone(), q = j.pts[gr], dx = q.x - x, dz = q.z - z, along = dx * Math.sin(a) + dz * Math.cos(a), off = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)), ok = along > 0 && off < 3; Haz.beam(s, new V3(x + Math.sin(a) * 46, .3, z + Math.cos(a) * 46), 1.8, .4); G.shake(.4); Sound.play('boom', { vol: .7, rate: .8 }); if (j.g !== 3 || this.job !== j) return; j.lk = RAIDT.aim;
      if (ok && j.m[0]) { j.gr++; e.quake(q, 1.2); FX.explode(new V3(q.x, 2.4, q.z), true); if (j.gr >= 3) return this.over(j, e, 1); j.who = this.next(j, j.who); j.m = [0, 0, 0]; j.lk += 1.6; G.banner(`柱が光を跳ね返した ${j.gr}/3`, `次は${Coop.name(j.who)}が囮`); } else G.feed(ok ? '柱が立っていない。だれかが輪に立つ' : '光が柱から外れた'); Pair.now();
    });
  },
  // 仕掛けが終わった。解けたら長く倒れ、しくじると全員が痛手を負って、ボスは少し回復する
  over(j, e, ok) {
    const c = Duo.cast; Duo.cast = 1; j.g = 0; j.pts = []; j.left = 0; if (ok) { e.inv = 0; e.topple(RAIDT.rest); G.banner('仕掛けを解いた!!', `${RAIDT.rest}秒のうちに弱点を撃て`); Sound.play('rare', { vol: .6 }); } else { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * .05); e.inv = 0; e.cool = 2.5; Duo.each((P, hurt) => hurt(RAIDT.bust, e.p)); e.quake(e.p, 1.6); G.banner('仕掛けをしくじった', '全員が痛手。ボスが少し回復した'); } Duo.cast = c; Pair.now();
  },

  // ---- 当たった弾。仕掛けの間は、ふだんどおりには効かない。true なら、ここで済ませた ----
  block(e, n, dir, part, kind) {
    const j = this.job; if (!j || !e.alive) return false; const by = Duo.by, core = part?.[0] === 'c' ? +part[1] : -1; if (!j.g) return core >= 0; e.shown = 2;
    if (j.g !== 2) { if (!by) { Dmg.hit(e, n, { guard: true }); if (!(this.sayT > G.time)) { this.sayT = G.time + 12; this.quiet(() => G.feed(`弾が通らない。先に仕掛けを解く`)); } } return true; }
    const i = this.slot(by || Coop.no), live = i >= 0 && j.cp[i] > 0, k = !live ? 0 : core === i ? 1 : core < 0 ? .15 : 0; if (by) { if (k) this.chip(i, n * k); return true; } // 体に当てても、自分の色に少しだけ効く
    Dmg.hit(e, k ? n * k : n, k ? { head: core === i, kind } : { guard: true }); if (k) { const m = $('hitm'); m.className = ''; void m.offsetWidth; m.className = 'on'; if (G.time !== G.hitS) { G.hitS = G.time; Sound.play('mark', { vol: .55 }); if (core === i) Sound.play('skull', { vol: .8 }); } this.hot = G.time; if (Duo.guest) { if (Duo.hits.length < 60) Duo.hits.push([e.titan, e.gen, coRnd(n), Math.max(0, DUOPART.indexOf(part)), kind || '', 0, 0]); } else this.chip(i, n * k); }
    else if (!(this.sayT > G.time)) { this.sayT = G.time + 15; this.quiet(() => G.feed(live ? `${TRIOC[i]}の核だけに効く` : '自分の核はもう割れた。仲間を守る')); } return true;
  },
  quiet(f) { const c = Duo.cast; Duo.cast = 0; try { f(); } finally { Duo.cast = c; } },

  // ---- 集まれ、散れ。印は全員の画面に出し、痛みは各自が計算する ----
  call(k, T) { const L = Pair.men(), no = k === 'share' ? pick(L)?.no ?? 0 : 0; Duo.fx('rm', k === 'share' ? 1 : 0, no, T); this.mark(k, no, T); },
  mark(k, no, T) { this.M = { k, no, t: 0, T }; const me = no === Coop.no; this.quiet(() => k === 'share' ? G.banner('集まれ!!', me ? '自分に印。仲間を待って痛みを分ける' : `${Coop.name(no)}の輪へ`) : G.banner('散れ!!', '仲間と離れる')); Sound.play('mark2', { vol: .7 }); Sound.play('rise', { vol: .4, rate: 1.4 }); },
  marked(dt) {
    const M = this.M, L = M ? Pair.men() : []; for (const m of this.marks) m.visible = false; if (!M) return; const S = M.k === 'share', R = S ? 4.6 : 2.7, Q = S ? L.filter(m => m.no === M.no) : L; M.t += dt; if (!Q.length) { this.M = null; return; } const k = Math.min(1, M.t / M.T);
    Q.forEach((m, i) => { const g = this.marks[i] ||= this.disc(); g.visible = true; g.position.set(m.p.x, m.p.y + .1, m.p.z); g.scale.setScalar(R); g.fill.scale.setScalar(Math.max(.01, k)); g.children.forEach(c => c.material.color.set(S ? 0x40f0c0 : 0xff5ab0).multiplyScalar(1.5)); }); if (k < 1) return;
    this.M = null; const P = G.player, e = this.boss, from = e?.p || P.p, inn = q => L.filter(m => Math.hypot(m.p.x - q.x, m.p.z - q.z) < (S ? R : 5.2)); for (const m of Q) { FX.pops.add(new V3(m.p.x, 1, m.p.z), POP.puffring, S ? 8 : 6, .4, S ? [1, 3, 2.4] : [3, 1, 2], { ring: 1, flat: 1 }); } Sound.play('boom', { vol: .6 }); G.shake(.3); if (!(P.hp > 0) || !L.some(m => m.no === Coop.no)) return;
    if (S) { const I = inn(Q[0].p); if (I.some(m => m.no === Coop.no)) G.hurt(84 / I.length * this.dm, from); } else { const n = inn(P.p).length - 1; if (n > 0) G.hurt(28 * n * this.dm, from); }
  },

  // ---- 勝ったあと。報酬の賞金と経験値は、ほかの依頼と同じ道（Roam.done）で入る ----
  // 賞金を決める。Roam.done が払う前に呼ぶ。減額や賞金アップの道具は、ほかの依頼と同じに効く
  bill(j) {
    const s = this.s, w = Market.week(), id = RAIDS[j.rb].id, t = Math.max(1, Math.round((RAIDT.all - j.time) * 10) / 10), old = s.best[id], up = !!old && t < old, extra = up && s.r[id] !== w; j.tm = { t, old, up, first: s.g !== w, extra }; j.reward = this.gold() + (extra ? RAIDGOLD.best : 0); s.g = w; if (!old || up) s.best[id] = t; if (extra) s.r[id] = w;
  },
  won(j) {
    const s = this.s, w = Market.week(), r = RAIDS[j.rb], q = j.tm; if (s.w !== w) { s.w = w; s.n = 0; } const hun = !s.n, n = s.n < RAIDPAY.first ? RAIDPAY.each : RAIDPAY.after, first = !s.won[r.id], it = ITEM[r.gear]; s.n++; s.m = Math.min(9999, s.m + n); s.won[r.id] = (s.won[r.id] || 0) + 1; Life.stat('raid'); const got = first && !Hunter.s.owned[it.id]; if (got) Hunter.s.owned[it.id] = 1; const tm = this.time(q.t);
    const say = (t, a, b) => G.later(t, () => { this.quiet(() => G.banner(a, b)); Sound.play('rare', { vol: .6 }); }); say(3.4, q.up ? `最速記録 ${tm}` : `討伐タイム ${tm}`, q.up ? `前の記録は ${this.time(q.old)}${q.extra ? `　おまけ ${yen(RAIDGOLD.best)}` : ''}` : q.old ? `自己ベストは ${this.time(q.old)}` : 'はじめての記録'); say(6.8, `討伐印 +${n}`, got ? `初めての討伐　「${it.name}」を手に入れた` : `いま${s.m}個　集会所で装備と交換できる`); if (hun) say(10.2, '討伐者になった', '月曜0時まで、店がさらに10%引き、利息が2倍'); G.later(hun ? 13.6 : 10.2, () => this.gift());
    Link.note('request', `${TITANS[r.id].name}を討伐　${tm}`, `討伐印 +${n}（いま${s.m}個）${got ? `　「${it.name}」を入手` : ''}${hun ? '　今週は討伐者：店がさらに10%引き、利息2倍' : ''}`, { go: 'raid' }); Hunter.save();
  },
  cost(it) { return isGun(it) ? RAIDPAY.gun : RAIDPAY.gear; },
  // 討伐印と交換する。1回目の押しは確認
  buy(id) {
    const it = RAIDGEAR.find(i => i.id === id), S = Hunter.s, c = it && this.cost(it), own = it && S.owned[id] || 0; if (!it || own >= PULL.maxLv) return; if (this.s.m < c) { Hall.note = `討伐印があと${c - this.s.m}個足りません。`; Sound.play('dry', { vol: .5 }); return Hall.draw(); } if (this.sure !== id) { this.sure = id; Sound.ui('uiTap'); return Hall.draw(); }
    this.sure = ''; this.s.m -= c; S.owned[id] = own + 1; Hunter.save(); G.gun?.refresh?.(); Sound.play('rare', { vol: .7 }); Hall.note = own ? `「${it.name}」が Lv.${own + 1} になりました。` : `「${it.name}」を手に入れました。装備で持てます。`; Hall.draw();
  },

  // ---- 子へ写す ----
  pack(j) { if (j.stage !== 'on') return [j.rb, j.rm]; const n = v => coRnd(v || 0); return [j.rb, j.rm, j.g || 0, n(j.gt), n(j.gT), n(j.k), j.gr || 0, j.who || 0, n(j.lk), n(j.time), ...[0, 1, 2].map(i => (j.sl[i] ?? -1) + 1), ...j.m, ...j.cp.map(n), ...j.pts.flatMap(p => [n(p.x), n(p.z)])]; },
  read(j, e, was) {
    j.reward = this.gold(); if (!Array.isArray(e)) { j.stage = 'go'; return; } const n = (i, b = 1) => coNum(e[i], 0, b), g0 = j.g || 0; j.rb = n(0, RAIDS.length - 1) | 0; j.rm = n(1, RAIDMOD.length - 1) | 0; j.face = RAIDS[j.rb].id; if (!j.pre9) { j.pre9 = 1; Titan.get(j.face); Haz.init(); } if (j.stage !== 'on') return;
    const L = Math.min(6, Math.max(0, (e.length - 19) >> 1)), P = Array.from({ length: L }, (_, i) => ({ x: coNum(e[19 + i * 2], CITY.x0, CITY.x1), z: coNum(e[20 + i * 2], CITY.z0, CITY.z1) })); let g = n(2, 3) | 0; if ((g === 1 && L < 3) || (g === 3 && L < 6)) g = 0; Object.assign(j, { g, gt: n(3, 99), gT: Math.max(1, n(4, 99)), k: n(5), gr: n(6, 2) | 0, who: n(7, 9) | 0, lk: n(8, 9), time: n(9, 999), sl: [10, 11, 12].map(i => (n(i, 10) | 0) - 1), m: [n(13), n(14), n(15)], cp: [n(16), n(17), n(18)], pts: P }); if (g && g !== g0) this.M = null;
    if (was !== 'on') { Arena.clear(); Roam.ring(); }
  },

  // ---- 見た目 ----
  disc() { const g = new THREE.Group(), M = o => new THREE.MeshBasicMaterial({ transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }), r = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 56).rotateX(-Math.PI / 2), M(.95)), f = g.fill = new THREE.Mesh(new THREE.CircleGeometry(.93, 40).rotateX(-Math.PI / 2), M(.3)); r.renderOrder = f.renderOrder = 7; g.add(r, f); G.scene.add(g); return g; },
  gem(i) { return this.cores[i] ||= (() => { const g = new THREE.Group(), c = new THREE.Color(VAULT.C[i]), M = (k, o = 1) => new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(k), transparent: o < 1, opacity: o, depthWrite: false, depthTest: false, fog: false }), s = g.s = new THREE.Mesh(new THREE.IcosahedronGeometry(.92, 1), M(1.9)), h = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 2), M(1.1, .32)); g.r = [0, 1].map(k => { const m = new THREE.Mesh(new THREE.TorusGeometry(1.75 + k * .4, .09, 6, 40), M(1.7)); g.add(m); return m; }); g.add(s, h); g.children.forEach(m => { m.renderOrder = 8; }); G.scene.add(g); return g; })(); },
  pole(i) {
    return this.poles[i] ||= (() => { const b = new Builder(), g = new THREE.Group(), c = VAULT.C[i]; b.add('m', Cyl(1, 1.25, .5, 8), xf(0, .25, 0), 0x3a3648); b.add('m', Cyl(.24, .4, 5, 10), xf(0, 2.9, 0), 0x8c869c); for (let k = 0; k < 4; k++) b.add('m', new THREE.TorusGeometry(.46 - k * .05, .1, 6, 18).rotateX(Math.PI / 2), xf(0, 1.4 + k * .9, 0), c); b.add('m', new THREE.ConeGeometry(.26, 1.2, 8), xf(0, 5.9, 0), 0xe8e4ea); const m = g.up = new THREE.Mesh(b.geometry('m', 1), Toon.mat({}, { key: 'umb' })); m.castShadow = true; const l = g.lamp = new THREE.Mesh(new THREE.OctahedronGeometry(.5), new THREE.MeshBasicMaterial({ color: c })); l.position.y = 6.6; m.add(l); g.add(m); G.scene.add(g); return g; })();
  },
  // 囮を追う光の帯
  sight() { return this.sg ||= (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, .5), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, .5), transparent: true, opacity: .4, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 6; G.scene.add(m); return m; })(); },
  tidy() { this.M = null; for (const p of Pair.panels) p?.scale.setScalar(1); for (const L of [this.cores, this.marks, this.poles]) for (const m of L) if (m) m.visible = false; if (this.sg) this.sg.visible = false; if (this.el) this.el.hidden = true; document.body.classList.remove('rdgim'); $('bossbar').classList.remove('bar3'); const e = Titan.now; if (e?.raid && !(e.dieT > 0)) { e.alive = false; e.root.visible = false; if (e.tip) e.tip.visible = false; Haz.clear(); } },
  // 毎フレーム。全員の端末で動く
  tick(j, on, dt) {
    const b = $('bossbar'); $('prog').hidden = true; if (!on) { b.hidden = true; return; } const e = this.boss, t = G.time, g = j.g || 0; if (Duo.guest) { if (!e || e.alive) j.time = Math.max(0, j.time - dt); if (g) j.gt = Math.max(0, j.gt - dt); if (j.lk > 0) j.lk = Math.max(0, j.lk - dt); } this.marked(dt); this.panel(j, g, e);
    if (!e) { b.hidden = true; } else {
      if (!j.cut) { j.cut = 1; j.sup = 26; $('bossmk').dataset.t = e.titan; $('bossmk').innerHTML = e.D.ph.map(v => `<i style="left:${v * 100}%"></i>`).join(''); Music.play('boss'); Post.burst(1); G.gun.supply(.5); G.nadeN = Math.min(4 + G.mods.nade, G.nadeN + 2); G.later(1.6, () => Radio.cutin(e.D.name, Titan.face(e.titan), CRY[e.titan])); }
      b.hidden = !e.alive && e.dieT > 3; b.classList.remove('ally'); b.classList.add('titan'); b.classList.toggle('bar3', !!g); b.classList.toggle('dn', e.downT > 0); $('bossname').textContent = e.D.name; $('bossfill').style.transform = `scaleX(${clamp(e.hp / e.maxHp, 0, 1)})`; $('bossst').style.transform = `scaleX(${clamp(e.stag / 100, 0, 1)})`;
      if (e.alive && (j.sup -= dt) < 0) { j.sup = 24; const q = G.gun; if (q.order.some(k => q.w[k].left < q.w[k].mag * 3)) { q.supply(.3); this.quiet(() => G.feed('弾薬を補給')); } }
    }
    const n = g === 1 ? Math.max(1, Math.min(3, this.team(j).length)) : 0; for (let i = 0; i < 3; i++) { const r = g === 1 ? i < n : g === 3 && i === j.gr; if (r || Pair.panels[i]?.visible) { const p = Pair.panel(i); p.visible = r; p.scale.setScalar(r ? RAIDT.reach / 2.1 : 1); if (r) { const q = j.pts[g === 3 ? 3 + i : i]; p.position.set(q.x, 0, q.z); Pair.lit(p, g === 3 ? j.m[0] : j.m[i], i, t); } } }
    for (let i = 0; i < 3; i++) { const v = g === 2 && e && j.cp[i] > 0; if (v || this.cores[i]) { const m = this.gem(i); m.visible = !!v; if (v) { this.core(e, i, m.position); const me = this.slot(Coop.no) === i, s = (me ? 1 + Math.sin(t * 6) * .08 : .8) * (this.hot === G.time ? 1.15 : 1); m.scale.setScalar(s); m.s.scale.setScalar(.55 + j.cp[i] * .45); m.r.forEach((r, k) => { r.visible = me; r.rotation.set(t * (1.2 + k * .5), t * .9 + k * 1.5, 0); }); } } }
    for (let i = 0; i < 3; i++) { const v = g === 3 && i >= j.gr; if (v || this.poles[i]) { const m = this.pole(i); m.visible = v; if (v) { const now = i === j.gr, up = now && j.m[0]; m.position.set(j.pts[i].x, 0, j.pts[i].z); m.up.position.y = damp(m.up.position.y, up ? 0 : now ? -3.4 : -4.6, 5, dt); m.lamp.material.color.set(VAULT.C[i]).multiplyScalar(up ? 2.2 + Math.sin(t * 9) * .6 : .8); } } }
    const S = g === 3 && e && j.lk > 0 && Pair.men().find(m => m.no === j.who); if (S || this.sg) { const m = this.sight(); m.visible = !!S; if (S) { const a = Math.atan2(S.p.x - e.p.x, S.p.z - e.p.z); m.position.set(e.p.x, .16, e.p.z); m.rotation.y = a; m.scale.set(4.4 * (1 - .55 * j.lk / RAIDT.aim * .8), 1, 46); m.material.opacity = .22 + (1 - Math.min(1, j.lk / RAIDT.aim)) * .3 + Math.sin(t * 14) * .05; e.yaw += clamp(Math.atan2(Math.sin(a - e.yaw), Math.cos(a - e.yaw)), -1, 1) * Math.min(1, dt * 5); } }
  },
  // 画面の上の、仕掛けの札
  panel(j, g, e) {
    const el = this.el ||= (() => { const d = document.createElement('div'); d.id = 'rdg'; d.hidden = true; d.setAttribute('role', 'status'); $('bossbar').after(d); return d; })(); el.hidden = !g || !e; document.body.classList.toggle('rdgim', !el.hidden); if (el.hidden) return; const me = this.slot(Coop.no), hex = i => '#' + VAULT.C[i].toString(16).padStart(6, '0');
    const w = Math.round(clamp(j.gt / j.gT, 0, 1) * 100), c = g === 1 ? j.pts.slice(0, Math.max(1, Math.min(3, this.team(j).length))).map((_, i) => `<i style="--c:${hex(i)}" class="${j.m[i] ? 'ok' : ''}"><u style="width:${j.m[i] ? 100 : 0}%"></u></i>`) : g === 2 ? j.cp.map((v, i) => j.sl[i] >= 0 ? `<i style="--c:${hex(i)}" class="${v > 0 ? '' : 'ok'} ${i === me ? 'me' : ''}"><u style="width:${Math.round(v * 100)}%"></u></i>` : '') : [0, 1, 2].map(i => `<i style="--c:${hex(i)}" class="${i < j.gr ? 'ok' : ''} ${i === j.gr ? 'me' : ''}"><u style="width:${i < j.gr ? 100 : 0}%"></u></i>`);
    const h = `<b>${this.role(j, Coop.L.filter(m => !j.outs?.includes(m.key)))[0]}</b><span class="num">${Math.ceil(j.gt)}</span><div>${c.join('')}</div>${g === 1 ? `<em style="width:${Math.round(j.k * 100)}%"></em>` : ''}`; if (this.html !== h) { this.html = h; el.innerHTML = h; el.classList.toggle('hurry', j.gt < 12); }
  },

  // ---- 画面の案内。[文, 目印] ----
  role(j, L) {
    const P = G.player.p, A = q => Math.hypot(P.x - q.x, P.z - q.z), e = this.boss, M = this.M, t = `　${mmss(Math.max(0, j.time))}`; if (!e) return ['来る。散らばれ', null]; if (!e.alive) return ['討伐した', null];
    if (j.g === 1) { const q = j.pts.slice(0, Math.max(1, Math.min(3, this.team(j).length))), i = q.findIndex(p => A(p) < RAIDT.reach); if (i >= 0) return [q.every((_, k) => j.m[k]) ? 'そのまま離れない' : '輪の中で仲間を待つ', null]; const k = Pair.share(q, L); return k < 0 ? ['輪に立つ人を守る', q[0]] : [`${TRIOC[k]}の輪に立つ`, q[k]]; }
    if (j.g === 2) { const i = this.slot(Coop.no); if (i < 0 || !(j.cp[i] > 0)) return ['仲間の核が割れるのを待つ', null]; const p = this.core(e, i, this._r ||= new V3()); return [`${TRIOC[i]}の核を撃つ`, { x: p.x, z: p.z, wy: p.y - 2.2 }]; }
    if (j.g === 3) { const q = j.pts[j.gr], h = j.pts[3 + j.gr], c = TRIOC[j.gr]; if (j.who === Coop.no) { const l = Math.hypot(q.x - e.p.x, q.z - e.p.z) || 1; return [`囮　${c}の柱の向こうに立つ`, { x: q.x + (q.x - e.p.x) / l * 5, z: q.z + (q.z - e.p.z) / l * 5 }]; } const H = L.filter(m => m.no !== j.who), near = H.every(m => A(h) <= Math.hypot(m.P.p.x - h.x, m.P.p.z - h.z)); return A(h) < RAIDT.reach ? ['柱を立てている　離れない', null] : near || !j.m[0] && !H.length ? [`${c}の輪に立って柱を立てる`, h] : [`${Coop.name(j.who)}が囮　まわりを守る`, null]; }
    if (M?.k === 'share' && M.no !== Coop.no) { const m = Coop.by(M.no); if (m) return [`${Coop.name(M.no)}の輪に入る`, m.P.p]; } return [(e.downT > 0 ? 'いま弱点を撃て' : '超巨大ボスを倒す') + t, null];
  },

  // ---- 集会所のレイドの画面 ----
  look() { VA.view({ it: ITEM[RAIDBIKE] }, 'garage'); },
  page() {
    const u = this.week(), s = this.s, j = Roam.list.find(j => j.kind === 'raid'), p = Hall.pick, on = p?.kind === 'raid', few = Coop.size < 3, r = this.rest(), dots = Array.from({ length: RAIDPAY.first }, (_, i) => `<i class="${i < RAIDPAY.first - r ? 'on' : ''}"></i>`).join('');
    const shop = RAIDGEAR.map(it => { const own = Hunter.s.owned[it.id] || 0, max = own >= PULL.maxLv, c = this.cost(it), sure = this.sure === it.id; return `<li class="${own ? 'own' : ''}"><div class="pic">${Thumb.lazy(it)}</div><b>${it.name}<small>${slotTag(it)}${own ? `　Lv.${own}` : ''}</small></b><p>${it.trait ? `<strong>${it.trait[0]}</strong>${it.trait[1]}` : Object.entries(it.fx).map(([k, v]) => `${FX_TEXT[k][0]} ${FX_TEXT[k][1](v)}`).join('　')}</p><button data-rd="${it.id}" class="${s.m >= c && !max ? 'go' : ''}" ${max ? 'disabled' : ''}>${max ? '最大' : sure ? 'もう一度押す' : `印 ${c}個`}</button></li>`; }).join('');
    return `<section class="rdtop"><img src="${Titan.face(u.r.id)}" alt="${u.T.name}"><div><small>今週のレイド　<span class="num">${Market.left(u.end)}</span></small><h3>${u.T.name}</h3><p>${u.r.say}</p><p class="md"><b>今週の異変　${u.m.name}</b>${u.m.text}</p><footer><span class="rdg0"><small>${s.g === u.w ? '2回目から' : '週の初討伐'}</small><b class="num">${yen(this.gold())}</b></span><span class="rdw">討伐印 ${r ? `+${RAIDPAY.each}` : `+${RAIDPAY.after}`}<em>${dots}</em></span><button data-h="pick" data-i="${Roam.list.indexOf(j)}" class="${few ? '' : 'go'}" ${on || !j ? 'disabled' : ''}>${on ? '選択中' : few ? '3人で' : 'これにする'}</button></footer></div></section><p class="rdn">${[1, 2].map(k => this.week(k)).map((q, i) => `<span>${i ? '再来週' : '来週'}　<b>${q.T.name}</b>　${q.m.name}</span>`).join('')}</p><div class="rdget"><button data-rb="1" class="bk ${Bike.has(RAIDBIKE) ? 'own' : ''}"><img src="${Car.icon(RAIDBIKE)}" alt=""><span><small>3体を倒した人だけ</small><b>${ITEM[RAIDBIKE].name}</b>${Bike.has(RAIDBIKE) ? '獲得済み' : `あと${RAIDS.filter(q => !s.won[q.id]).length}体`}</span></button><div class="pk ${this.hunter ? 'act' : ''}"><small>倒した週だけの権利</small><b>討伐者</b><span>店がさらに10%引き、銀行の利息が2倍</span><em>${this.hunter ? Market.left(u.end) : '今週はまだ'}</em></div></div><ul class="rdrec">${RAIDS.map(q => `<li class="${s.won[q.id] ? 'act' : ''}"><img src="${Titan.face(q.id)}" alt=""><span><b>${TITANS[q.id].name}</b><small>討伐 ${s.won[q.id] || 0}回</small></span><em class="num">${s.best[q.id] ? this.time(s.best[q.id]) : '記録なし'}</em></li>`).join('')}</ul><h4 class="rdh">討伐印の交換所<span>討伐印 <b class="num">${s.m}</b>個</span></h4><ul class="rdshop">${shop}</ul><p class="rdn">賞金は、週の初討伐が${yen(RAIDGOLD.first)}、2回目からは${yen(RAIDGOLD.again)}。自己ベストを縮めると、ボスごとに週1回、おまけの${yen(RAIDGOLD.best)}が付きます。討伐印は、週の最初の${RAIDPAY.first}回は${RAIDPAY.each}個ずつ、そのあとは${RAIDPAY.after}個ずつもらえます。それぞれのボスを初めて倒すと、${RAIDS.map(q => `${TITANS[q.id].name}は「${ITEM[q.gear].name}」`).join('、')}がもらえます。ここの装備は、ガチャには出ません。</p>`;
  },
  // 週が替わったことを、街にいるときに一度だけ知らせる
  tell(dt) { if (this.all && !Roam.job && !Roam.fight && G.state === 'play' && (this.gT = (this.gT ?? 20) - dt) < 0) { this.gT = 20; this.gift(); } if (this.s.told === Market.week() || Roam.job || Roam.fight || !G.safe || Talk.on || Fz.key || !Hunter.s.how) return; if ((this.nT = (this.nT ?? 40) - dt) > 0) return; const u = this.week(); this.s.told = u.w; Link.note('request', `今週のレイド　${u.T.name}`, `${u.m.name}　集会所から3人で挑める`, { go: 'raid', k: 'raid', one: 1 }); Hunter.save(); },
};
DUOPART.push('c0', 'c1', 'c2');
Quest.raid = (j, dt, D, mine) => Raid.raid(j, dt, D, mine); Quest.raid.own = 1;
for (const [id, name, text] of [['train', '終電を止めた者', '終電喰いを倒す'], ['lantern', '百夜の灯守', '百夜提灯を倒す'], ['whale', '鯨を落とした者', '夜鯨を倒す']]) FEATS.push({ id: 'rd_' + id, g: 'pal', r: 2, name, text: '3人レイドで、' + text, f: () => Math.min(1, Raid.s.won[id] || 0), n: 1 });
FEATS.push({ id: 'raid1', g: 'pal', r: 2, name: '三人の夜', text: '3人レイドで、超巨大ボスを倒す', k: 'raid', n: 1 }, { id: 'raid3', g: 'pal', r: 3, name: '三夜を越えし者', text: '3体の超巨大ボスを、すべて倒す', f: () => Object.keys(Raid.s.won).length, n: 3 });
MSGS.push({ id: 'a31', from: 'minato', if: () => Life.n('jobs') > 2, t: ['とても大きな相手の目撃が、毎週ひとつずつ届いています。', '集会所の掲示板に「レイド」を作りました。三人そろったら、見てみてください。'], g: ['map', 'central', '中央繁華街を見る'] });

// ---- ほかの仕組みへの差しこみ ----
{
  const wrap = (o, k, f) => { const g = o[k]; o[k] = function (...a) { return f.call(this, g.bind(this), ...a); }; }, R = j => j?.kind === 'raid';
  // 3人用の依頼と同じ道を通す。始まったあとは2人でも続ける
  wrap(Pair, 'is', (g, j) => g(j) || j?.J?.tab === 'raid'); wrap(Pair, 'need', (g, j) => j.J.tab === 'raid' ? j.stage === 'on' ? 2 : 3 : g(j)); wrap(Pair, 'board', g => { g(); if (Roam.on) Raid.board(); });
  Trio.raid = 1; wrap(Trio, 'pack', (g, j) => R(j) ? Raid.pack(j) : g(j)); wrap(Trio, 'read', (g, j, e, w) => R(j) ? Raid.read(j, e, w) : g(j, e, w)); wrap(Trio, 'tick', (g, j, on, dt) => R(j) ? Raid.tick(j, on, dt) : g(j, on, dt)); wrap(Trio, 'role', (g, j, L) => R(j) ? Raid.role(j, L) : g(j, L)); wrap(Trio, 'tidy', g => { g(); Raid.tidy(); });
  wrap(Pair, 'tick', (g, dt) => { g(dt); Raid.tell(dt); });
  // 子が選んだときも、中身は親の週の決まりから作る。セーブからは再開しない
  wrap(Duo, 'job', (g, o) => o?.kind === 'raid' ? Coop.size < 3 ? 4 : Object.assign(Raid.make() || {}, { pal: 1 }) : g(o)); wrap(Roam, 'build', (g, o) => o?.kind === 'raid' ? null : g(o)); wrap(Again, 'keep', (g, j) => R(j) ? undefined : g(j));
  wrap(Duo, 'play', (g, d) => d[0] === 'rm' ? Raid.mark(d[1] ? 'share' : 'split', coNum(d[2], 0, 9) | 0, coNum(d[3], .5, 6)) : g(d));
  wrap(Roam, 'done', function (g) { const j = this.job, ok = R(j) && !Duo.out; if (ok) Raid.bill(j); g(); if (ok) Raid.won(j); });
  wrap(G, 'damage', (g, e, n, dir, part, kind) => e.raid && Raid.block(e, n, dir, part, kind) ? undefined : g(e, n, dir, part, kind));
  wrap(Thumb, 'face', (g, n) => own(TITANS, n) ? Titan.face(n) : g(n));
  wrap(Hunter, 'fresh', g => ({ ...g(), raid: Raid.fresh() })); wrap(Hunter, 'read', function (g, o) { g(o); this.s.raid = Raid.load(o.raid); });
  wrap(Hall, 'click', (g, e) => { const b = e.target.closest('[data-rd]'); if (b) return Raid.buy(b.dataset.rd); Raid.sure = ''; if (e.target.closest('[data-rb]')) { Sound.ui('uiTap'); return Raid.look(); } return g(e); });
}
